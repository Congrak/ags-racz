import type { Accessor } from "ags"
import { Gtk } from "ags/gtk4"

interface IconButtonProps {
    iconName: Accessor<string> | string
    tooltip: string
    onClicked: () => void
    size?: number
    class?: string
    sensitive?: Accessor<boolean> | boolean
}

export const IconButton = ({ iconName, tooltip, onClicked, size = 16, class: className = "", sensitive = true }: IconButtonProps) => (
    <button
        class={`icon-button ${className}`.trim()}
        tooltipText={tooltip}
        valign={Gtk.Align.CENTER}
        sensitive={sensitive}
        onClicked={onClicked}
    >
        <image iconName={iconName} pixelSize={size} />
    </button>
)
