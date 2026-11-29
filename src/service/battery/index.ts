import type { BatteryInfo } from "../../globalTypes"
import { listDir, readText } from "../../utils/readFile"

const ROOT = "/sys/class/power_supply"

// "Device" scope is the battery of a mouse or keyboard, not of this machine
const device = listDir(ROOT).find(
    (name) => readText(`${ROOT}/${name}/type`) === "Battery" && readText(`${ROOT}/${name}/scope`) !== "Device",
)

export const readBattery = (): BatteryInfo | null => {
    if (!device) return null

    const percent = Number(readText(`${ROOT}/${device}/capacity`))
    const status = readText(`${ROOT}/${device}/status`) ?? "Unknown"
    if (Number.isNaN(percent)) return null

    const charging = status === "Charging"
    const level = Math.min(100, Math.max(0, Math.round(percent / 10) * 10))
    const suffix = charging ? (level === 100 ? "-charged" : "-charging") : ""

    return {
        percent,
        charging,
        plugged: status !== "Discharging",
        iconName: `battery-level-${level}${suffix}-symbolic`,
    }
}
