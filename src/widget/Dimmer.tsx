import cairo from "gi://cairo"
import { onCleanup } from "ags"
import { Astal, Gdk } from "ags/gtk4"
import app from "ags/gtk4/app"
import { dimLevels, dimOpacity } from "../service/brightness/dimmer"

/** A black sheet over one monitor that every click goes through. */
export default function Dimmer(gdkmonitor: Gdk.Monitor) {
    const { TOP, BOTTOM, LEFT, RIGHT } = Astal.WindowAnchor
    const opacity = dimLevels((levels) => dimOpacity(levels[gdkmonitor.connector ?? ""]))

    return (
        <window
            name={`dimmer-${gdkmonitor.connector}`}
            namespace="island-dimmer"
            class="Dimmer"
            gdkmonitor={gdkmonitor}
            anchor={TOP | BOTTOM | LEFT | RIGHT}
            layer={Astal.Layer.OVERLAY}
            exclusivity={Astal.Exclusivity.IGNORE}
            keymode={Astal.Keymode.NONE}
            canTarget={false}
            visible={opacity((value) => value > 0)}
            opacity={opacity}
            application={app}
            $={(self) => {
                const letClicksThrough = () => self.get_surface()?.set_input_region(new (cairo as any).Region())
                self.connect("map", letClicksThrough)
                if (self.get_mapped()) letClicksThrough()
                onCleanup(() => self.destroy())
            }}
        />
    )
}
