import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import process from 'node:process'
import { allTimezones, ianaMap, parseTzAuto, parseTzFromWindowsDisplay, parseTzFromWindowsId } from '#src/index.js'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(new URL(`../data/${path}`, import.meta.url), 'utf8')

const tzdbIds = new Set(read('tzdb-ids.txt').split('\n'))
const mapZones = [...read('windowsZones.xml').matchAll(/<mapZone other="(.+?)" territory="(.+?)" type="(.+?)"/g)]
  .map(([, windowsId, territory, zones]) => ({ windowsId, territory, zones: zones.trim().split(' ') }))

describe('allTimezones', () => {
  it('matches the generator output for the pinned sources', () => {
    execFileSync(process.execPath, ['scripts/generate-timezones.mjs', '--check'], { cwd: new URL('..', import.meta.url), timeout: 30_000 })
  })

  it('lists only tzdb ids', () => {
    expect(allTimezones.map(timezone => timezone.iana).filter(iana => !tzdbIds.has(iana)))
      // Retired from tzdb, still accepted by Intl
      .toEqual(['Canada/East-Saskatchewan'])
  })

  it('maps every CLDR zone to its Windows id', () => {
    expect(mapZones.length).toBeGreaterThan(300)
    const wrong = mapZones.flatMap(({ windowsId, zones }) => zones
      .filter(zone => tzdbIds.has(zone) && ianaMap[zone]?.windowsId !== windowsId)
      .map(zone => `${zone}: ${ianaMap[zone]?.windowsId} instead of ${windowsId}`))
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
