import { Gtk } from "ags/gtk4"
import { osd } from "../../state/island/actions/osd"

const WIDTH = 150

/** Short feedback for volume, brightness and the charger. */
export const Osd = () => (
    <box class="compact osd" spacing={10}>
        <image iconName={osd((o) => o.iconName)} pixelSize={16} />
        <slider
            class="meter"
            canTarget={false}
            focusable={false}
            valign={Gtk.Align.CENTER}
            widthRequest={WIDTH}
            min={0}
            max={1}
            value={osd((o) => Math.min(1, Math.max(0, o.value)))}
        />
        <label class="osd-value" widthChars={4} xalign={1} label={osd((o) => `${Math.round(o.value * 100)}%`)} />
    </box>
)
