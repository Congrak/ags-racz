import type Hyprland from "gi://AstalHyprland"
import { REVEAL_MIN_HEIGHT, REVEAL_MIN_WIDTH } from "../../constans"
import { hyprland } from "../../service/hyprland"
import { clearReveals, playReveal } from "../../service/reveal"
import { isReady } from "../../utils/startup"

const onOpened = (client: Hyprland.Client) => {
    const { monitor, workspace } = client
    if (!isReady() || !monitor || !workspace || client.hidden) return
    // never draw over a game or a video, nor for a window on another workspace
    if (workspace.hasFullscreen || workspace.id !== monitor.activeWorkspace?.id) return
    // menus, tooltips and small dialogs
    if (client.width < REVEAL_MIN_WIDTH || client.height < REVEAL_MIN_HEIGHT) return

    playReveal(monitor.name, {
        x: client.x - monitor.x,
        y: client.y - monitor.y,
        width: client.width,
        height: client.height,
    })
}

hyprland?.connect("client-added", (_hyprland, client) => onOpened(client))
hyprland?.connect("notify::focused-workspace", clearReveals)
