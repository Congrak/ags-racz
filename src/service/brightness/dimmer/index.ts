import { createState } from "ags"
import { type BrightnessBackend, MIN_BRIGHTNESS } from ".."

/** Darkens the picture, for monitors whose brightness cannot be controlled. */

/** 0 to 1 by connector; a monitor that is not here is not dimmed. */
export const [dimLevels, setDimLevels] = createState<Readonly<Record<string, number>>>({})

/** Black at full opacity would leave the user without a screen. */
const MAX_OPACITY = 0.85

export const dimOpacity = (level: number | undefined) => (1 - (level ?? 1)) * MAX_OPACITY

export const dimmer = (connector: string): BrightnessBackend => ({
    read: async () => dimLevels.peek()[connector] ?? 1,
    write: async (value) =>
        setDimLevels((levels) => ({ ...levels, [connector]: Math.max(MIN_BRIGHTNESS, value) })),
})
