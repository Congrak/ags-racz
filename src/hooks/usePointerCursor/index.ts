import { Gdk, Gtk } from "ags/gtk4"

const pointer = Gdk.Cursor.new_from_name("pointer", null)

const isClickable = (widget: Gtk.Widget): boolean =>
    widget instanceof Gtk.Button ||
    widget instanceof Gtk.Switch ||
    widget instanceof Gtk.Range ||
    widget.has_css_class("clickable")

/**
 * Shows the hand over everything that can be clicked. It is done once for the
 * window, so new buttons get it for free and disabled ones never do.
 */
export const usePointerCursor = (window: Gtk.Window) => {
    const update = (x: number, y: number) => {
        // skips disabled widgets, so it returns what is behind them
        let widget = window.pick(x, y, Gtk.PickFlags.DEFAULT)
        while (widget && widget !== window && !isClickable(widget)) widget = widget.get_parent()

        const cursor = widget && widget !== window ? pointer : null
        if (window.get_cursor() !== cursor) window.set_cursor(cursor)
    }

    const motion = new Gtk.EventControllerMotion()
    motion.set_propagation_phase(Gtk.PropagationPhase.CAPTURE)
    motion.connect("enter", (_motion, x, y) => update(x, y))
    motion.connect("motion", (_motion, x, y) => update(x, y))
    motion.connect("leave", () => window.set_cursor(null))
    window.add_controller(motion)
}
