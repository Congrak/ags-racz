import { onCleanup } from "ags"
import { Gtk } from "ags/gtk4"
import { VISUALIZER_BARS } from "../../../constans"
import { visualizerValues } from "../../../state/island/actions/visualizerValues"

const BAR = 3
const GAP = 2
const HEIGHT = 16
const WIDTH = VISUALIZER_BARS * (BAR + GAP) - GAP

/** Drawn on a canvas: much cheaper than resizing widgets on every frame. */
export const IdleBars = () => {
    const draw = (_area: Gtk.DrawingArea, cr: any, _width: number, height: number) => {
        cr.setSourceRGBA(1, 1, 1, 1)
        cr.setLineWidth(BAR)
        cr.setLineCap(1)

        visualizerValues.peek().forEach((value, i) => {
            const x = i * (BAR + GAP) + BAR / 2
            const length = Math.min(1, value) * (height - BAR)
            const middle = height / 2
            cr.moveTo(x, middle - length / 2)
            // a zero length line draws nothing, so keep at least a dot
            cr.lineTo(x, middle + length / 2 + 0.01)
            cr.stroke()
        })
        cr.$dispose()
    }

    return (
        <drawingarea
            valign={Gtk.Align.CENTER}
            widthRequest={WIDTH}
            heightRequest={HEIGHT}
            $={(self) => {
                self.set_draw_func(draw)
                onCleanup(
                    visualizerValues.subscribe(() => {
                        if (self.get_mapped()) self.queue_draw()
                    }),
                )
            }}
        />
    )
}
