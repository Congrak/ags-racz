import Pango from "gi://Pango"
import { Gtk } from "ags/gtk4"
import { device } from "../../state/island/actions/device"

/** A Bluetooth device that was just connected or disconnected. */
export const Device = () => (
    <box class="compact device" spacing={10}>
        <image iconName={device((d) => d.iconName)} pixelSize={16} />
        <label
            class="title"
            label={device((d) => d.name)}
            halign={Gtk.Align.START}
            ellipsize={Pango.EllipsizeMode.END}
            maxWidthChars={24}
        />
        <label
            class="dim small"
            label={device((d) => {
                if (!d.connected) return "Disconnected"
                return d.battery === null ? "Connected" : `${d.battery}%`
            })}
        />
    </box>
)
