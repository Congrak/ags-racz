import { With } from "ags"
import { Gtk } from "ags/gtk4"
import { NotificationCard } from "../../../components/notificationCard"
import { toast } from "../../../state/island/actions/notifications"

/** The notification that just arrived. */
export const Toast = () => (
    // the scroll lets it be narrower than its text while the island grows
    <scrolledwindow
        hscrollbarPolicy={Gtk.PolicyType.EXTERNAL}
        vscrollbarPolicy={Gtk.PolicyType.NEVER}
        propagateNaturalWidth
        propagateNaturalHeight
    >
        <box class="panel toast" widthRequest={360}>
            <With value={toast}>{(n) => n && <NotificationCard n={n} withPreview />}</With>
        </box>
    </scrolledwindow>
)
