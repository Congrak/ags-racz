import type { Accessor } from "ags"
import { Gtk } from "ags/gtk4"

interface SpinnerProps {
    size?: number
    visible?: Accessor<boolean> | boolean
}

const TURN_US = 900_000
const FULL = 2 * Math.PI
const ARC = FULL * 0.28
const STROKE = 2

/** A thin rotating arc. It only animates while it is on screen. */
export const Spinner = ({ size = 14, visible = true }: SpinnerProps) => {
    let angle = 0

    const draw = (_area: Gtk.DrawingArea, cr: any, width: number, height: number) => {
        const radius = (Math.min(width, height) - STROKE) / 2
        cr.setLineWidth(STROKE)
        cr.setLineCap(1)
        cr.setSourceRGBA(1, 1, 1, 0.18)
        cr.arc(width / 2, height / 2, radius, 0, FULL)
        cr.stroke()
        cr.setSourceRGBA(1, 1, 1, 0.95)
        cr.arc(width / 2, height / 2, radius, angle, angle + ARC)
        cr.stroke()
        cr.$dispose()
    }

    return (
        <drawingarea
            visible={visible}
            widthRequest={size}
            heightRequest={size}
            halign={Gtk.Align.CENTER}
            valign={Gtk.Align.CENTER}
            $={(self) => {
                let tick = 0
                const start = () => {
                    if (tick) return
                    tick = self.add_tick_callback((_widget, clock) => {
                        angle = ((clock.get_frame_time() % TURN_US) / TURN_US) * FULL
                        self.queue_draw()
                        return true
                    })
                }
                const stop = () => {
                    if (tick) self.remove_tick_callback(tick)
                    tick = 0
                }
                self.set_draw_func(draw)
                self.connect("map", start)
                self.connect("unmap", stop)
                if (self.get_mapped()) start()
            }}
        />
    )
}
