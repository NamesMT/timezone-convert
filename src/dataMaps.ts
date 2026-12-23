import type { TimezonesElementMap } from '#src/types.js'
import { allTimezones } from '#src/allTimezones.js'
import { primaryIanaIds } from '#src/primaryIanaIds.js'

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
