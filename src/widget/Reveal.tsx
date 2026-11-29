import cairo from "gi://cairo"
import { onCleanup } from "ags"
import { Astal, Gdk } from "ags/gtk4"
import app from "ags/gtk4/app"
import { RevealCanvas } from "../components/revealCanvas"
import { registerReveal } from "../service/reveal"

/**
 * Draws over the windows that open. It stays mapped and is created before the
 * island: the last layer mapped is on top, so the effect never covers it.
 */
export default function Reveal(gdkmonitor: Gdk.Monitor) {
    const { TOP, BOTTOM, LEFT, RIGHT } = Astal.WindowAnchor
    const canvas = new RevealCanvas()

    return (
        <window
            name={`reveal-${gdkmonitor.connector}`}
            namespace="island-reveal"
            class="Reveal"
            gdkmonitor={gdkmonitor}
            anchor={TOP | BOTTOM | LEFT | RIGHT}
            layer={Astal.Layer.TOP}
            exclusivity={Astal.Exclusivity.IGNORE}
            keymode={Astal.Keymode.NONE}
            canTarget={false}
            visible
            application={app}
            $={(self) => {
                self.set_child(canvas)
                const letClicksThrough = () => self.get_surface()?.set_input_region(new (cairo as any).Region())
                self.connect("map", letClicksThrough)
                if (self.get_mapped()) letClicksThrough()
                onCleanup(
                    registerReveal(gdkmonitor.connector ?? "", {
                        play: (area) => canvas.play(area),
                        clear: () => canvas.clear(),
                    }),
                )
                onCleanup(() => self.destroy())
            }}
        />
    )
}
