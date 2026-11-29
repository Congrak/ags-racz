import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { Cover } from "../../components/cover"
import { media } from "../../state/island/actions/media"
import { IdleBars } from "./idleBars"

/** Compact view: cover, title and bars. */
export const Media = () => (
    <box class="compact" spacing={10}>
        <Cover size={20} />
        <label
            label={media((m) => m?.title ?? "Nothing playing")}
            ellipsize={Pango.EllipsizeMode.END}
            maxWidthChars={22}
            valign={Gtk.Align.CENTER}
        />
        <IdleBars />
    </box>
)
