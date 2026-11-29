import { createState } from "ags"
import type { BatteryInfo } from "../../../../globalTypes"

export const [battery, setBattery] = createState<BatteryInfo | null>(null, {
    equals: (a, b) =>
        a === b || (!!a && !!b && a.percent === b.percent && a.charging === b.charging && a.plugged === b.plugged),
})
