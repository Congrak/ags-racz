import Hyprland from "gi://AstalHyprland"
import { run } from "../../utils/run"

export const hyprland = Hyprland.get_default()

export const focusWorkspace = (id: number) =>
    run(["hyprctl", "dispatch", `hl.dsp.focus({ workspace = ${id} })`])
