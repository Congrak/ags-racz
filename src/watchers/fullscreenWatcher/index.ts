import { FULLSCREEN_SETTLE_MS } from "../../constans"
import { hyprland } from "../../service/hyprland"
import { fullscreenMonitors, setFullscreenMonitors } from "../../state/island/actions/fullscreen"
import { run } from "../../utils/run"

interface MonitorInfo {
    readonly name: string
    // special workspaces have no id, so everything goes by name
    readonly activeWorkspace: { readonly name: string }
    readonly specialWorkspace: { readonly name: string }
}

interface ClientInfo {
    readonly mapped: boolean
    readonly fullscreen: number
    readonly workspace: { readonly name: string }
}

/** Hyprland adds 1 for maximized, which does not cover the island. */
const FULLSCREEN = 2

/** Everything that can put a fullscreen window in front, or take it away. */
const EVENTS = new Set([
    "fullscreen", "workspacev2", "focusedmonv2", "activespecialv2", "activewindowv2",
    "openwindow", "closewindow", "movewindowv2", "moveworkspacev2",
    "monitoraddedv2", "monitorremovedv2", "configreloaded",
])

let timeout: ReturnType<typeof setTimeout> | null = null

const refresh = async () => {
    const [monitorsJson, clientsJson] = await Promise.all([
        run(["hyprctl", "monitors", "-j"]),
        run(["hyprctl", "clients", "-j"]),
    ])
    if (!monitorsJson || !clientsJson) return

    const monitors: MonitorInfo[] = JSON.parse(monitorsJson)
    const clients: ClientInfo[] = JSON.parse(clientsJson)
    const covered = new Set(
        clients.filter((c) => c.mapped && (c.fullscreen & FULLSCREEN) !== 0).map((c) => c.workspace.name),
    )
    const next = monitors
        .filter((m) => covered.has(m.activeWorkspace.name) || covered.has(m.specialWorkspace.name))
        .map((m) => m.name)

    const current = fullscreenMonitors.peek()
    if (next.length === current.size && next.every((name) => current.has(name))) return
    setFullscreenMonitors(new Set(next))
}

/** Events come in bursts; look once when they are over. */
const schedule = () => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
        timeout = null
        refresh().catch((error) => console.error("fullscreen check failed:", error))
    }, FULLSCREEN_SETTLE_MS)
}

hyprland?.connect("event", (_hyprland, event: string) => {
    if (EVENTS.has(event)) schedule()
})
schedule()
