export interface BrightnessBackend {
    /** 0 to 1 */
    read: () => Promise<number | null>
    write: (value: number) => Promise<unknown>
    /** Calls back when something else changes it. */
    watch?: (callback: () => void) => void
}

/** Never go fully dark. */
export const MIN_BRIGHTNESS = 0.05

export const toPercent = (value: number) =>
    Math.round(Math.min(1, Math.max(MIN_BRIGHTNESS, value)) * 100)
