import { Gtk } from "ags/gtk4"
import { CircularProgressProps } from "../../globalTypes"

export const CircularProgress = ({ value, size = 34, strokeWidth = 3 }: CircularProgressProps) => {
    const radius = (size - strokeWidth) / 2
    const center = size / 2

    const draw = (_area: Gtk.DrawingArea, cr: any) => {
        cr.setSourceRGBA(1, 1, 1, 0.15)
        cr.setLineWidth(strokeWidth)
        cr.arc(center, center, radius, 0, 2 * Math.PI)
        cr.stroke()

        const angle = (value / 100) * 2 * Math.PI
        cr.setSourceRGBA(1, 1, 1, 1)
        cr.setLineWidth(strokeWidth)
        cr.setLineCap(1)
        cr.arc(center, center, radius, -Math.PI / 2, -Math.PI / 2 + angle)
        cr.stroke()
    }

    return (
        <Gtk.Overlay widthRequest={size} heightRequest={size}>
            <Gtk.DrawingArea
                widthRequest={size}
                heightRequest={size}
                $={(self) => {
                    self.set_draw_func(draw)
                    self.queue_draw()
                }}
            />
            <label
                label={`${Math.round(value)}`}
                class="cp-value"
                halign={Gtk.Align.CENTER}
                valign={Gtk.Align.CENTER}
                $type="overlay"
            />
        </Gtk.Overlay>
    )
}