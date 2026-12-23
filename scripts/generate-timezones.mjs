/**
 * Generates src/allTimezones.ts and src/primaryIanaIds.ts from the pinned sources in data/.
 *
 *   node scripts/generate-timezones.mjs           rewrite the generated files
 *   node scripts/generate-timezones.mjs --check   exit 1 if they are out of date
 *   node scripts/generate-timezones.mjs --fetch   download the pinned sources first
 */
import { readFile, writeFile } from 'node:fs/promises'
import process from 'node:process'

const CLDR_TAG = 'release-49-1'
const TZDB_TAG = '2026f'

// Labels that Windows 11 26H2 shows (registry TzVersion 7ea0006) and CLDR's comments do not match.
const DISPLAY_OVERRIDES = {
  'Alberta Standard Time': 'Mountain Time (Alberta)',
  'British Columbia Standard Time': 'Pacific Time (British Columbia)',
  'Central Asia Standard Time': 'Bishkek',
  'Mountain Standard Time (Mexico)': 'La Paz, Mazatlan',
  'Qyzylorda Standard Time': 'Astana',
}

// Zones whose offset changed in tzdb while CLDR kept the old Windows id. Each replacement matches
// tzdb 2026f and the Windows rules throughout 2025-2027. Remove an entry once CLDR changes its mapping.
const WINDOWS_ID_OVERRIDES = {
  // tzdb 2023d: -01/+00 became -02/-01 on 2024-03-31, like the rest of Greenland
  'America/Scoresbysund': { cldr: 'Azores Standard Time', windowsId: 'Greenland Standard Time' },
  // tzdb 2023d: +08 instead of +11
  'Antarctica/Casey': { cldr: 'Central Pacific Standard Time', windowsId: 'W. Australia Standard Time' },
  // tzdb 2023d: +05 since 2023-12-18
  'Antarctica/Vostok': { cldr: 'Central Asia Standard Time', windowsId: 'West Asia Standard Time' },
}

// Dropped by tzdb, but still a CLDR alias and accepted by Intl.
const RETIRED_IANA_IDS = ['Canada/East-Saskatchewan']

// Uncommon legacy ids the README excludes.
const UNSUPPORTED_IANA_IDS = new Set(['CET', 'EET', 'EST', 'HST', 'MET', 'MST', 'W-SU', 'WET'])

const TZDB_FILES = ['africa', 'antarctica', 'asia', 'australasia', 'backward', 'etcetera', 'europe', 'northamerica', 'southamerica']

const root = new URL('../', import.meta.url)
const read = async path => (await readFile(new URL(path, root), 'utf8')).replaceAll('\r\n', '\n')
const write = (path, text) => writeFile(new URL(path, root), text)

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok)
    throw new Error(`${response.status} ${url}`)
  return response.text()
}

async function fetchSources() {
  const cldr = `https://raw.githubusercontent.com/unicode-org/cldr/refs/tags/${CLDR_TAG}`
  const tzdb = `https://raw.githubusercontent.com/eggert/tz/refs/tags/${TZDB_TAG}`
  const [license, windowsZones, timezone, ...rules] = await Promise.all([
    `${cldr}/LICENSE`,
    `${cldr}/common/supplemental/windowsZones.xml`,
    `${cldr}/common/bcp47/timezone.xml`,
    ...TZDB_FILES.map(file => `${tzdb}/${file}`),
  ].map(download))

  const ids = [...rules.join('\n').matchAll(/^(?:Zone|Link[ \t]+\S+)[ \t]+(\S+)/gm)].map(match => match[1])
  await write('data/LICENSE-unicode.txt', license)
  await write('data/windowsZones.xml', windowsZones)
  await write('data/timezone.xml', timezone)
  await write('data/tzdb-ids.txt', `# Zone and Link names in tzdb ${TZDB_TAG}\n${[...new Set(ids)].sort().join('\n')}\n`)
}

const quote = text => `'${text.replaceAll('\'', '\\\'')}'`

async function generate() {
  const windowsZones = await read('data/windowsZones.xml')
  const timezone = await read('data/timezone.xml')
  const ianaIds = new Set((await read('data/tzdb-ids.txt')).split('\n').filter(line => line && !line.startsWith('#')))
  for (const id of RETIRED_IANA_IDS)
    ianaIds.add(id)

  const aliases = new Map()
  // CLDR never renames its own ids (Asia/Calcutta); `iana` holds the current tzdb name.
  const currentIds = new Map()
  for (const [, list, current] of timezone.matchAll(/<type\s[^>]*?\balias="([^"]+)"(?:[^>]*?\biana="([^"]+)")?/g)) {
    const ids = list.split(' ')
    for (const id of ids) {
      aliases.set(id, ids)
      currentIds.set(id, current ?? id)
    }
  }

  const rows = new Map()
  const displays = new Map()
  const primaries = []
  let label
  for (const [, comment, windowsId, territory, zones] of windowsZones.matchAll(
    /<!-- \(UTC[^)]*\) (.+?) -->|<mapZone other="([^"]+)" territory="([^"]+)" type="([^"]+)"/g,
  )) {
    if (comment) {
      label = comment
      continue
    }
    if (territory === '001' && !label)
      throw new Error(`No display name for ${windowsId}`)
    if (territory === '001')
      primaries.push([windowsId, currentIds.get(zones) ?? zones])
    displays.set(windowsId, DISPLAY_OVERRIDES[windowsId] ?? label)
    for (const zone of zones.split(' ').filter(Boolean)) {
      for (const iana of aliases.get(zone) ?? [zone]) {
        if (!ianaIds.has(iana) || UNSUPPORTED_IANA_IDS.has(iana))
          continue
        const known = rows.get(iana)
        if (known && known !== windowsId)
          throw new Error(`${iana} maps to both ${known} and ${windowsId}`)
        rows.set(iana, windowsId)
      }
    }
  }

  for (const [iana, { cldr, windowsId }] of Object.entries(WINDOWS_ID_OVERRIDES)) {
    if (rows.get(iana) !== cldr)
      throw new Error(`CLDR no longer maps ${iana} to ${cldr}. Review its override.`)
    rows.set(iana, windowsId)
  }

  const entries = [...rows].sort(([a], [b]) => a < b ? -1 : 1).map(([iana, windowsId]) =>
    `  {\n    iana: ${quote(iana)},\n    windowsDisplay: ${quote(displays.get(windowsId))},\n    windowsId: ${quote(windowsId)},\n  },\n`)

  for (const [windowsId, iana] of primaries) {
    if (rows.get(iana) !== windowsId)
      throw new Error(`${iana}, the default for ${windowsId}, is missing from the table`)
  }

  const header = `// Generated by scripts/generate-timezones.mjs from CLDR ${CLDR_TAG} and tzdb ${TZDB_TAG}. Do not edit.`
  return {
    'src/allTimezones.ts': `${header}
import type { TimezonesElement } from '#src/types.js'

export const allTimezones: readonly TimezonesElement[] = [
${entries.join('')}]
`,
    'src/primaryIanaIds.ts': `${header}

/** The IANA id CLDR uses by default (territory 001) for each Windows id. */
export const primaryIanaIds: readonly (readonly [windowsId: string, iana: string])[] = [
${primaries.map(([windowsId, iana]) => `  [${quote(windowsId)}, ${quote(iana)}],\n`).join('')}]
`,
  }
}

if (process.argv.includes('--fetch'))
  await fetchSources()

for (const [path, output] of Object.entries(await generate())) {
  if (!process.argv.includes('--check')) {
    await write(path, output)
  }
  else if (output !== await read(path)) {
    console.error(`${path} is out of date. Run: node scripts/generate-timezones.mjs`)
    process.exitCode = 1
  }
}
