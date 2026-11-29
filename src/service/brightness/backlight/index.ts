import Gio from "gi://Gio"
import { interval } from "ags/time"
import { listDir, readText } from "../../../utils/readFile"
import { run } from "../../../utils/run"
import { type BrightnessBackend, toPercent } from ".."

/** The screen of the laptop. */

const ROOT = "/sys/class/backlight"
const POLL_MS = 5000

const device = listDir(ROOT)[0]
const max = device ? Number(readText(`${ROOT}/${device}/max_brightness`)) : 0

// kept in a variable so it is not garbage collected
let monitor: Gio.FileMonitor | null = null

export const backlight: BrightnessBackend | null = max > 0
    ? {
        read: async () => {
            const current = readText(`${ROOT}/${device}/brightness`)
            return current === null ? null : Number(current) / max
        },
        write: (value) => run(["brightnessctl", "-q", "-d", device, "set", `${toPercent(value)}%`]),
        watch: (callback) => {
            const file = Gio.File.new_for_path(`${ROOT}/${device}/brightness`)
            monitor = file.monitor_file(Gio.FileMonitorFlags.NONE, null)
            monitor.connect("changed", callback)
            // changes made by the firmware do not trigger the monitor
            interval(POLL_MS, callback)
        },
    }
    : null
