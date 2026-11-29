import type { Accessor } from "ags"
import { Gtk } from "ags/gtk4"
import { Spinner } from "../spinner"

interface LoadingProps {
    label: string
    visible: Accessor<boolean>
}

/** Takes the place of a list that is still empty. */
export const Loading = ({ label, visible }: LoadingProps) => (
    <box class="empty" spacing={10} halign={Gtk.Align.CENTER} visible={visible}>
        <Spinner size={16} />
        <label class="dim" label={label} />
    </box>
)
