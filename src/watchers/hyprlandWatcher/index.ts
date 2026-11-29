import { WORKSPACE_MS } from "../../constans"
import { hyprland } from "../../service/hyprland"
import { showTempMode } from "../../state/island/actions/tempMode"

let lastId = hyprland?.focusedWorkspace?.id

hyprland?.connect("notify::focused-workspace", () => {
    const id = hyprland.focusedWorkspace?.id
    if (id === undefined || id === lastId) return
    lastId = id
    showTempMode("workspace", WORKSPACE_MS)
})
