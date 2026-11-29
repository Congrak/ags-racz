import { Gtk } from "ags/gtk4"
import type { Node } from "ags"
import { setMenuPage, setPasswordFor } from "../../state/island/store"
import { IconButton } from "../iconButton"

interface PageHeaderProps {
    title: string
    children?: Node
}

/** Title with a back button, for the pages inside the control center. */
export const PageHeader = ({ title, children }: PageHeaderProps) => (
    <box class="page-header" spacing={8}>
        <IconButton
            iconName="go-previous-symbolic"
            tooltip="Back"
            onClicked={() => {
                setPasswordFor(null)
                setMenuPage("main")
            }}
        />
        <label class="title" label={title} hexpand halign={Gtk.Align.START} />
        {children ?? <box />}
    </box>
)
