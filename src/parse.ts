import type { TimezonesElement } from '#src/types.js'
import { ianaMap, windowsDisplayMap, windowsIdMap } from '#src/dataMaps.js'

export function parseTzFromIana(iana: string): TimezonesElement | undefined {
  return ianaMap[iana.trim()]
}

export function parseTzFromWindowsId(windowsId: string): TimezonesElement | undefined {
  return windowsIdMap[windowsId.trim()]
}

export function parseTzFromWindowsDisplay(windowsDisplay: string): TimezonesElement | undefined {
  const text = windowsDisplay.trim()
  const [prefix = '', sign = '', hours = '', minutes = '00'] = text.match(/^\(UTC(?:([+−-])(\d{1,2})(?::(\d{2}))?)?\)\s*/) ?? []
  const label = text.slice(prefix.length)
  const offset = `(UTC${sign.replace('−', '-')}${hours.padStart(2, '0')}:${minutes})`
  return windowsDisplayMap[`${offset} ${label}`] ?? windowsDisplayMap[label]
}

export function parseTzAuto(str: string): TimezonesElement | undefined {
  return parseTzFromIana(str) ?? parseTzFromWindowsId(str) ?? parseTzFromWindowsDisplay(str)
}
