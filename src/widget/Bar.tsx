import cairo from "gi://cairo"
import { createBinding, createComputed, onCleanup } from "ags"
import { Astal, Gdk, Gtk } from "ags/gtk4"
import app from "ags/gtk4/app"
import { MODAL_MODES, WINDOW_HEIGHT, WINDOW_WIDTH } from "../constans"
import { useHover } from "../hooks/useHover"
import { usePointerCursor } from "../hooks/usePointerCursor"
import { hyprland } from "../service/hyprland"
import { toast, toastDuration } from "../state/island/actions/notifications"
import { collapse, release } from "../state/island/actions/persistentMode"
import { clearTempMode, holdTempMode, resumeTempMode } from "../state/island/actions/tempMode"
import { baseMode, passwordFor, pinned, setHovering, tempMode } from "../state/island/store"
import { IslandContent } from "./islandContent"

/**
 * The window is transparent and never resizes, which keeps the animation
 * smooth. Clicks must go through it everywhere except on the island.
 */
const limitInputTo = (window: Gtk.Window, getIsland: () => Gtk.Widget | null) => {
    let last = ""

    const update = () => {
        const surface = window.get_surface()
        const island = getIsland()
        if (!surface || !island) return

        const [ok, bounds] = island.compute_bounds(window)
        if (!ok) return

        const x = Math.floor(bounds.get_x())
        const y = Math.floor(bounds.get_y())
        const width = Math.ceil(bounds.get_width())
        const height = Math.ceil(bounds.get_height())
        const key = `${x},${y},${width},${height}`
        if (key === last) return
        last = key

        const region = new (cairo as any).Region()
        // start at the edge of the screen, so there is no gap above the island
        region.unionRectangle({ x, y: 0, width, height: y + height })
        surface.set_input_region(region)
    }

    let disconnect: (() => void) | null = null

    const attach = () => {
        last = ""
        const clock = window.get_frame_clock()
        // runs only when something is really drawn
        const id = clock?.connect("after-paint", update)
        disconnect = () => id !== undefined && clock?.disconnect(id)
        update()
    }

    window.connect("map", attach)
    window.connect("unmap", () => {
        disconnect?.()
        disconnect = null
    })
    // the window is created visible, so it may be mapped already
    if (window.get_mapped()) attach()
}

const onHover = (hovered: boolean) => {
    setHovering(hovered)

    if (tempMode.peek() === "toast") {
        const n = toast.peek()
        if (hovered) holdTempMode()
        else if (n) resumeTempMode(toastDuration(n))
        return
    }

    if (hovered) clearTempMode()
    else release()
}

export default function Bar(gdkmonitor: Gdk.Monitor) {
    const { isHovered, bind } = useHover()
    let island: Gtk.Widget | null = null

    const focusedMonitor = createBinding(hyprland, "focusedMonitor")
    const isActive = createComputed(() => {
        const focused = focusedMonitor()
        return !focused || focused.name === gdkmonitor.connector
    })

    const keymode = createComputed(() => {
        if (!isActive()) return Astal.Keymode.NONE
        if (MODAL_MODES.has(baseMode()) || passwordFor() !== null) return Astal.Keymode.EXCLUSIVE
        return pinned() ? Astal.Keymode.ON_DEMAND : Astal.Keymode.NONE
    })

    onCleanup(isHovered.subscribe(() => onHover(isHovered.peek())))

    const onKey = (_controller: Gtk.EventControllerKey, key: number) => {
        if (key !== Gdk.KEY_Escape) return false
        collapse()
        return true
    }

    return (
        <window
            visible
            name={`island-${gdkmonitor.connector}`}
            namespace="island"
            class="Bar"
            gdkmonitor={gdkmonitor}
            anchor={Astal.WindowAnchor.TOP}
            layer={Astal.Layer.TOP}
            exclusivity={Astal.Exclusivity.NORMAL}
            keymode={keymode}
            application={app}
            $={(self) => {
                const keys = new Gtk.EventControllerKey()
                keys.set_propagation_phase(Gtk.PropagationPhase.CAPTURE)
                keys.connect("key-pressed", onKey)
                self.add_controller(keys)
                usePointerCursor(self)
                limitInputTo(self, () => island)
                onCleanup(() => self.destroy())
            }}
        >
            <box widthRequest={WINDOW_WIDTH} heightRequest={WINDOW_HEIGHT}>
                <box
                    hexpand
                    halign={Gtk.Align.CENTER}
                    valign={Gtk.Align.START}
                    $={(self) => {
                        island = self
                        bind(self)
                    }}
                >
                    <IslandContent isHovered={isHovered} isActive={isActive} />
                </box>
            </box>
        </window>
    )
}
