import { createState } from "ags"

/** 0 to 1, or null when the machine has no backlight. */
export const [brightness, setBrightness] = createState<number | null>(null)
