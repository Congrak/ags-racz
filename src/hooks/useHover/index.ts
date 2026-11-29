import { createState, onCleanup } from "ags"
import { Gdk, Gtk } from "ags/gtk4"
import { HOVER_CLOSE_MS, HOVER_OPEN_MS } from "../../constans"

const isButtonDown = () => {
    const pointer = Gdk.Display.get_default()?.get_default_seat()?.get_pointer()
    return Boolean((pointer?.get_modifier_state() ?? 0) & Gdk.ModifierType.BUTTON1_MASK)
}

/** Hover with a small delay, so passing over the island does not open it. */
export function useHover() {
    const [isHovered, setIsHovered] = createState(false)
    let timeout: ReturnType<typeof setTimeout> | null = null

    const schedule = (value: boolean) => {
        if (timeout) clearTimeout(timeout)
        timeout = setTimeout(() => {
            timeout = null
            // a slider is being dragged outside of the island
            if (!value && isButtonDown()) return schedule(false)
            setIsHovered(value)
        }, value ? HOVER_OPEN_MS : HOVER_CLOSE_MS)
    }

    const bind = (self: Gtk.Widget) => {
        const motion = new Gtk.EventControllerMotion()
        motion.connect("enter", () => schedule(true))
        motion.connect("leave", () => schedule(false))
        self.add_controller(motion)
    }

    onCleanup(() => {
        if (timeout) clearTimeout(timeout)
    })

    return { isHovered, bind }
}
