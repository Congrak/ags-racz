import { createPoll } from "ags/time"
import { bluetoothState } from "../../../state/island/actions/bluetooth"
import { notifications } from "../../../state/island/actions/notifications"
import { getTime } from "../../../utils/getTIme"
import { Battery } from "../../battery"
import { Gtk } from "ags/gtk4"

export const IdleClock = () => {
    const time = createPoll(getTime(), 1000, getTime)

    return (
        <box class="compact" spacing={10}>
            <label class="clock" label={time} />
            <image
                iconName={bluetoothState((bt) => bt?.iconName ?? "bluetooth-symbolic")}
                pixelSize={14}
                visible={bluetoothState((bt) => Boolean(bt?.connected))}
            />
            <Battery />
            <box
                class="unread-dot"
                valign={Gtk.Align.CENTER}
                visible={notifications((list) => list.length > 0)}
            />
        </box>
    )
}
