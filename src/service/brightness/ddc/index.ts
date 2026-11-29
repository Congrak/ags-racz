import GLib from "gi://GLib"
import { execAsync } from "ags/process"
import { type BrightnessBackend, toPercent } from ".."

/** The real brightness of an external monitor, through its cable (DDC/CI). */

const BRIGHTNESS = "10"

const create = (bus: string): BrightnessBackend => {
    let max = 100
    const ddc = (...args: string[]) => execAsync(["ddcutil", "--bus", bus, ...args])

    return {
        read: async () => {
            try {
                // VCP 10 C <current> <max>
                const [, , , current, limit] = (await ddc("getvcp", BRIGHTNESS, "--brief")).split(/\s+/)
                max = Number(limit) || max
                const value = Number(current) / max
                return Number.isFinite(value) ? value : null
            } catch {
                return null
            }
        },
        write: (value) =>
            ddc("setvcp", BRIGHTNESS, String(Math.round((toPercent(value) / 100) * max)), "--noverify")
                .catch((error) => console.error("ddcutil:", error)),
    }
}

/** The monitors that answer, by connector name. */
export const findDdcMonitors = async (): Promise<Map<string, BrightnessBackend>> => {
    const found = new Map<string, BrightnessBackend>()
    if (!GLib.find_program_in_path("ddcutil")) return found

    try {
        const output = await execAsync(["ddcutil", "detect", "--brief"])
        for (const block of output.split(/\n\s*\n/)) {
            // monitors that do not answer are listed as "Invalid display"
            if (!/^Display \d+/m.test(block)) continue
            const bus = block.match(/\/dev\/i2c-(\d+)/)?.[1]
            const connector = block.match(/DRM[_ ]connector:\s*card\d+-(\S+)/)?.[1]
            if (bus && connector) found.set(connector, create(bus))
        }
    } catch (error) {
        console.error("ddcutil:", error)
    }
    return found
}
