import { createState } from "ags"

/** Connectors of the monitors showing a fullscreen window right now. */
export const [fullscreenMonitors, setFullscreenMonitors] = createState<ReadonlySet<string>>(new Set())
