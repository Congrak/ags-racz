import { hyprland } from "../../hyprland"
import { showOsd } from "../../../state/island/actions/osd"
import { brightness, setBrightness } from "../../../state/island/actions/brightness"
import { isReady } from "../../../utils/startup"
import { backlight } from "../backlight"
import { findDdcMonitors } from "../ddc"
import { dimmer } from "../dimmer"
import { type BrightnessBackend, MIN_BRIGHTNESS } from ".."

/** Picks how to control the monitor being used. */

const LAPTOP = /^(eDP|LVDS|DSI)/
const ICON = "display-brightness-symbolic"
const STEP = 0.05

let ddcMonitors = new Map<string, BrightnessBackend>()
let connector = ""
let backend: BrightnessBackend | null = null

let writing = false
let next: number | null = null

/** One write at a time, always ending with the latest value. */
const flush = async () => {
    if (writing) return
    writing = true
    while (next !== null) {
        const value = next
        next = null
        await backend?.write(value)
    }
    writing = false
}

export const changeBrightness = (value: number) => {
    const safe = Math.min(1, Math.max(MIN_BRIGHTNESS, value))
    setBrightness(safe)
    next = safe
    void flush()
}

export const stepBrightness = (direction: 1 | -1) => {
    const current = brightness.peek()
    if (current === null) return
    changeBrightness(current + direction * STEP)
    showOsd(ICON, brightness.peek() ?? 0)
}

const read = async () => {
    const source = backend
    const value = source ? await source.read() : null
    // the monitor may have changed while it was being read
    if (source === backend) setBrightness(value)
}

const pick = (name: string): BrightnessBackend | null => {
    if (LAPTOP.test(name)) return backlight
    return ddcMonitors.get(name) ?? dimmer(name)
}

const update = () => {
    const name = hyprland?.focusedMonitor?.name
    if (!name || name === connector) return
    connector = name
    backend = pick(name)
    void read()
}

const detect = async () => {
    ddcMonitors = await findDdcMonitors()
    connector = ""
    update()
}

const onBacklight = async () => {
    const value = await backlight?.read()
    // the laptop screen is off, or this is our own change
    if (value === undefined || value === null || backend !== backlight || writing) return
    const previous = brightness.peek()
    if (previous !== null && Math.abs(previous - value) < 0.01) return
    setBrightness(value)
    if (isReady()) showOsd(ICON, value)
}

export const startBrightness = () => {
    hyprland?.connect("notify::focused-monitor", update)
    hyprland?.connect("monitor-added", detect)
    backlight?.watch?.(onBacklight)
    update()
    void detect()
}
