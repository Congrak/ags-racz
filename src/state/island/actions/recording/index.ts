import { createState } from "ags"

/** Seconds being recorded, or null when nothing is. */
export const [recordingTime, setRecordingTime] = createState<number | null>(null)
