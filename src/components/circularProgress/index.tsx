import type { Accessor } from "ags"
import { onCleanup } from "ags"
import { Gtk } from "ags/gtk4"

interface CircularProgressProps {
    /** 0 to 1 */
    value: Accessor<number>
    iconName: Accessor<string> | string
    size?: number
    strokeWidth?: number
}

const TOP = -Math.PI / 2
const FULL = 2 * Math.PI

export const CircularProgress = ({ value, iconName, size = 22, strokeWidth = 2.5 }: CircularProgressProps) => {
    const draw = (_area: Gtk.DrawingArea, cr: any, width: number, height: number) => {
        const radius = (Math.min(width, height) - strokeWidth) / 2
        const amount = Math.min(1, Math.max(0, value.peek()))

        cr.setLineWidth(strokeWidth)
        cr.setLineCap(1)
        cr.setSourceRGBA(1, 1, 1, 0.16)
        cr.arc(width / 2, height / 2, radius, 0, FULL)
        cr.stroke()

        if (amount > 0) {
            cr.setSourceRGBA(1, 1, 1, 1)
            cr.arc(width / 2, height / 2, radius, TOP, TOP + amount * FULL)
            cr.stroke()
        }
        cr.$dispose()
    }

    return (
        <overlay widthRequest={size} heightRequest={size} valign={Gtk.Align.CENTER}>
            <drawingarea
                widthRequest={size}
                heightRequest={size}
                $={(self) => {
                    self.set_draw_func(draw)
                    onCleanup(value.subscribe(() => self.queue_draw()))
                }}
            />
            <image
                $type="overlay"
                iconName={iconName}
                pixelSize={Math.round(size * 0.48)}
                halign={Gtk.Align.CENTER}
                valign={Gtk.Align.CENTER}
            />
        </overlay>
    )
}
