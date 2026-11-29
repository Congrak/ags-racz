import { createState } from "ags"
import { VISUALIZER_BARS } from "../../../../constans"

export const SILENCE: number[] = new Array(VISUALIZER_BARS).fill(0)

/** One value from 0 to 1 per bar. */
export const [visualizerValues, setVisualizerValues] = createState<number[]>(SILENCE)
