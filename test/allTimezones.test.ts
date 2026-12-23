import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { allTimezones, ianaMap, parseTzAuto, parseTzFromWindowsDisplay, parseTzFromWindowsId } from '#src/index.js'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(new URL(`../data/${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')

const tzdbIds = new Set(read('tzdb-ids.txt').split('\n'))
const mapZones = [...read('windowsZones.xml').matchAll(/<mapZone other="(.+?)" territory="(.+?)" type="(.+?)"/g)]
  .map(([, windowsId, territory, zones]) => ({ windowsId, territory, zones: zones.trim().split(' ') }))

// CLDR keeps the oldest id in each alias group stable and names the current tzdb id separately.
const currentIds = new Map([...read('timezone.xml').matchAll(/alias="([^"]+)" iana="([^"]+)"/g)]
  .flatMap(([, ids, current]) => ids.split(' ').map(id => [id, current])))

// CLDR lags tzdb here. If CLDR changes one of these, remove the override in the generator too.
const overrides: Record<string, { cldr: string, windowsId: string }> = {
  'America/Scoresbysund': { cldr: 'Azores Standard Time', windowsId: 'Greenland Standard Time' },
  'Antarctica/Casey': { cldr: 'Central Pacific Standard Time', windowsId: 'W. Australia Standard Time' },
  'Antarctica/Vostok': { cldr: 'Central Asia Standard Time', windowsId: 'West Asia Standard Time' },
}

describe('windows lookups', () => {
  it('return the CLDR default zone (territory 001)', () => {
    const defaults = mapZones.filter(({ territory }) => territory === '001')
    expect(defaults).toHaveLength(142)
    for (const { windowsId, zones: [zone] } of defaults) {
      const expected = ianaMap[currentIds.get(zone) ?? zone]
      expect(expected).toMatchObject({ windowsId })
      expect(parseTzFromWindowsId(windowsId)).toBe(expected)
      expect(parseTzFromWindowsDisplay(expected.windowsDisplay)).toBe(expected)
    }
  })

  it.each([
    ['Central Standard Time', 'America/Chicago'],
    ['(UTC+09:00) Osaka, Sapporo, Tokyo', 'Asia/Tokyo'],
    ['India Standard Time', 'Asia/Kolkata'],
    ['FLE Standard Time', 'Europe/Kyiv'],
    ['UTC', 'Etc/UTC'],
  ])('resolve %s to %s', (input, iana) => {
    expect((parseTzFromWindowsId(input) ?? parseTzFromWindowsDisplay(input))?.iana).toBe(iana)
  })
})

describe('windows display names', () => {
  it.each([
    ['(UTC+05:00) Astana', 'Qyzylorda Standard Time', 'Astana'],
    ['(UTC+06:00) Bishkek', 'Central Asia Standard Time', 'Bishkek'],
    ['(UTC-07:00) La Paz, Mazatlan', 'Mountain Standard Time (Mexico)', 'La Paz, Mazatlan'],
  ])('knows the current name %s', (input, windowsId, windowsDisplay) => {
    expect(parseTzAuto(input)).toMatchObject({ windowsId, windowsDisplay })
    expect(parseTzAuto(windowsDisplay)).toMatchObject({ windowsId, windowsDisplay })
  })

  it.each([
    ['(UTC+06:00) Astana', 'Central Asia Standard Time'],
    ['(UTC+06:00)\u00A0Astana', 'Central Asia Standard Time'],
    ['(UTC+6:00) Astana', 'Central Asia Standard Time'],
    ['(UTC+6) Astana', 'Central Asia Standard Time'],
    ['(UTC+06) Astana', 'Central Asia Standard Time'],
    ['(UTC+06:00) Nur-Sultan', 'Central Asia Standard Time'],
    ['Nur-Sultan', 'Central Asia Standard Time'],
    ['(UTC+05:00) Qyzylorda', 'Qyzylorda Standard Time'],
    ['(UTC-07:00) Chihuahua, La Paz, Mazatlan', 'Mountain Standard Time (Mexico)'],
  ])('still accepts the earlier name %s', (input, windowsId) => {
    expect(parseTzAuto(input)).toBe(parseTzFromWindowsId(windowsId))
  })
})

describe('allTimezones', () => {
  it('matches the generator output for the pinned sources', () => {
    execFileSync(process.execPath, ['scripts/generate-timezones.mjs', '--check'], { cwd: new URL('..', import.meta.url), timeout: 30_000 })
  })

  it('accepts sources checked out with CRLF line endings', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const copy = mkdtempSync(join(tmpdir(), 'timezone-convert-'))
    try {
      for (const directory of ['data', 'scripts', 'src']) {
        cpSync(join(root, directory), join(copy, directory), { recursive: true })
        for (const file of readdirSync(join(copy, directory))) {
          const path = join(copy, directory, file)
          writeFileSync(path, readFileSync(path, 'utf8').replace(/\r?\n/g, '\r\n'))
        }
      }
      execFileSync(process.execPath, ['scripts/generate-timezones.mjs', '--check'], { cwd: copy, timeout: 30_000 })
    }
    finally {
      rmSync(copy, { recursive: true })
    }
  })

  it.each(Object.entries(overrides))('still needs its override for %s', (iana, { cldr }) => {
    expect(mapZones.filter(({ zones }) => zones.includes(iana)).map(({ windowsId }) => windowsId)).toEqual([cldr])
  })

  it('lists only tzdb ids', () => {
    expect(allTimezones.map(timezone => timezone.iana).filter(iana => !tzdbIds.has(iana)))
      // Retired from tzdb, still accepted by Intl
      .toEqual(['Canada/East-Saskatchewan'])
  })

  it('maps every zone as CLDR does, apart from the overrides', () => {
    expect(mapZones.length).toBeGreaterThan(300)
    const wrong = mapZones.flatMap(({ windowsId, zones }) => zones
      .map(zone => ({ zone, actual: ianaMap[zone]?.windowsId, expected: overrides[zone]?.windowsId ?? windowsId }))
      .filter(({ zone, actual, expected }) => tzdbIds.has(zone) && actual !== expected))
    expect(wrong).toEqual([])
  })

  it.each([
    ['America/Vancouver', 'British Columbia Standard Time'],
    ['Canada/Pacific', 'British Columbia Standard Time'],
    ['America/Edmonton', 'Alberta Standard Time'],
    ['America/Inuvik', 'Alberta Standard Time'],
    ['America/Yellowknife', 'Alberta Standard Time'],
    ['Canada/Mountain', 'Alberta Standard Time'],
    ['America/Winnipeg', 'Manitoba Standard Time'],
    ['America/Rainy_River', 'Manitoba Standard Time'],
    ['Canada/Central', 'Manitoba Standard Time'],
    ['America/Chihuahua', 'Central Standard Time (Mexico)'],
    ['America/Ojinaga', 'Central Standard Time'],
    ['Asia/Almaty', 'West Asia Standard Time'],
    ['Asia/Qostanay', 'West Asia Standard Time'],
  ])('maps %s to %s', (iana, windowsId) => {
    expect(parseTzAuto(iana)).toMatchObject({ iana, windowsId })
  })

  // Names from the Microsoft DST blog and the Windows registry; CLDR's own labels differ.
  it.each([
    ['British Columbia Standard Time', '(UTC-07:00) Pacific Time (British Columbia)', 'America/Vancouver'],
    ['Alberta Standard Time', '(UTC-06:00) Mountain Time (Alberta)', 'America/Edmonton'],
    ['Manitoba Standard Time', '(UTC-05:00) Manitoba', 'America/Winnipeg'],
  ])('knows the 2026 Windows zone %s', (windowsId, display, iana) => {
    expect(ianaMap[iana]).toMatchObject({ windowsId, windowsDisplay: display.slice('(UTC-00:00) '.length) })
    expect(parseTzFromWindowsId(windowsId)).toMatchObject({ windowsId })
    expect(parseTzFromWindowsDisplay(display)).toMatchObject({ windowsId })
  })

  it.each(['Europe/Kyiv', 'Pacific/Kanton', 'America/Ciudad_Juarez', 'America/Coyhaique', 'Etc/GMT', 'Etc/GMT+5'])('knows %s', (iana) => {
    expect(parseTzAuto(iana)?.iana).toBe(iana)
  })

  it('rejects America/Indiana/Valparaiso, which tzdb never had', () => {
    expect(parseTzAuto('America/Indiana/Valparaiso')).toBeUndefined()
  })
})
