import type { TimezonesElementMap } from '#src/types.js'
import { allTimezones } from '#src/allTimezones.js'
import { primaryIanaIds } from '#src/primaryIanaIds.js'

// Names from earlier Windows versions, still found in saved calendar data.
// "Astana" has moved to another zone, so its old meaning needs the offset.
const earlierDisplayNames = {
  '(UTC+06:00) Astana': 'Central Asia Standard Time',
  'Nur-Sultan': 'Central Asia Standard Time',
  'Qyzylorda': 'Qyzylorda Standard Time',
  'Chihuahua, La Paz, Mazatlan': 'Mountain Standard Time (Mexico)',
}

export const ianaMap: TimezonesElementMap = Object.create(null)
export const windowsIdMap: TimezonesElementMap = Object.create(null)
export const windowsDisplayMap: TimezonesElementMap = Object.create(null)

for (const timezone of allTimezones)
  ianaMap[timezone.iana] = timezone

for (const [windowsId, iana] of primaryIanaIds) {
  const timezone = ianaMap[iana]
  windowsIdMap[windowsId] = timezone
  windowsDisplayMap[timezone.windowsDisplay] = timezone
}

for (const [name, windowsId] of Object.entries(earlierDisplayNames))
  windowsDisplayMap[name] = windowsIdMap[windowsId]
