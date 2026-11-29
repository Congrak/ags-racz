import Gdk from "gi://Gdk?version=4.0"
import GObject from "gi://GObject"
import Graphene from "gi://Graphene"
import Gsk from "gi://Gsk?version=4.0"
import Gtk from "gi://Gtk?version=4.0"
import { REVEAL_LINE_MS, REVEAL_OPEN_MS } from "../../constans"
import type { RevealArea } from "../../service/reveal"

/** Same as the Hyprland borders: border_size and rounding. */
const BORDER = 2
const RADIUS = 12
const LINE = 2
const GLOW = 26
const TOTAL_US = (REVEAL_LINE_MS + REVEAL_OPEN_MS) * 1000

const rgba = (r: number, g: number, b: number, a: number) =>
    new Gdk.RGBA({ red: r / 255, green: g / 255, blue: b / 255, alpha: a })

const rect = (x: number, y: number, width: number, height: number) =>
    new Graphene.Rect().init(x, y, Math.max(0, width), Math.max(0, height))

const stop = (offset: number, color: Gdk.RGBA) => new Gsk.ColorStop({ offset, color })

const ALMOST_CLEAR = rgba(0, 0, 0, 0.01)
const COVER = rgba(8, 6, 5, 1)
const CLEAR = rgba(251, 144, 25, 0)
const ACCENT = rgba(251, 144, 25, 1)
const WHITE = rgba(255, 244, 230, 1)
const GLOW_COLOR = rgba(251, 144, 25, 0.5)

const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)
const clamp = (t: number) => Math.min(1, Math.max(0, t))

interface Reveal {
    readonly area: RevealArea
    start: number
}

/** A bright line that opens and lets the window show. Drawn by the GPU. */
class Canvas extends Gtk.Widget {
    static {
        GObject.registerClass({ GTypeName: "IslandRevealCanvas" }, this)
    }

    reveals: Reveal[] = []
    private tick = 0

    play(area: RevealArea) {
        this.reveals.push({ area, start: 0 })
        if (!this.tick) this.tick = this.add_tick_callback((_widget, clock) => this.step(clock.get_frame_time()))
        this.queue_draw()
    }

    clear() {
        this.reveals = []
        if (this.tick) this.remove_tick_callback(this.tick)
        this.tick = 0
        this.queue_draw()
    }

    private step(now: number) {
        // the clock starts with the first frame, so a slow start skips nothing
        for (const reveal of this.reveals) reveal.start ||= now
        this.reveals = this.reveals.filter(({ start }) => now - start < TOTAL_US)
        this.queue_draw()
        if (this.reveals.length > 0) return true

        this.tick = 0
        return false
    }

    vfunc_snapshot(snapshot: Gtk.Snapshot) {
        // an empty frame is never sent, and the layer would not be mapped
        snapshot.append_color(ALMOST_CLEAR, rect(0, 0, 1, 1))
        const now = this.get_frame_clock()?.get_frame_time() ?? 0
        for (const { area, start } of this.reveals) this.draw(snapshot, area, start ? (now - start) / 1000 : 0)
    }

    private draw(snapshot: Gtk.Snapshot, area: RevealArea, ms: number) {
        const x = area.x - BORDER
        const y = area.y - BORDER
        const width = area.width + BORDER * 2
        const height = area.height + BORDER * 2
        const middle = y + height / 2

        const drawn = easeOut(clamp(ms / REVEAL_LINE_MS))
        const opened = easeInOut(clamp((ms - REVEAL_LINE_MS) / REVEAL_OPEN_MS))
        const gap = (height / 2) * opened

        const bounds = new Gsk.RoundedRect()
        bounds.init_from_rect(rect(x, y, width, height), RADIUS)
        snapshot.push_rounded_clip(bounds)
        snapshot.append_color(COVER, rect(x, y, width, height / 2 - gap))
        snapshot.append_color(COVER, rect(x, middle + gap, width, height / 2 - gap))

        // stays bright, and only goes out when it reaches the edges
        snapshot.push_opacity(1 - clamp((opened - 0.75) / 0.25))
        const lineWidth = width * drawn
        const left = x + (width - lineWidth) / 2
        this.line(snapshot, left, middle - gap, lineWidth)
        if (gap > 0) this.line(snapshot, left, middle + gap, lineWidth)
        snapshot.pop()
        snapshot.pop()
    }

    private line(snapshot: Gtk.Snapshot, x: number, y: number, width: number) {
        const point = (px: number, py: number) => new Graphene.Point({ x: px, y: py })

        snapshot.append_linear_gradient(
            rect(x, y - GLOW, width, GLOW * 2),
            point(x, y - GLOW),
            point(x, y + GLOW),
            [stop(0, CLEAR), stop(0.5, GLOW_COLOR), stop(1, CLEAR)],
        )
        snapshot.append_linear_gradient(
            rect(x, y - LINE / 2, width, LINE),
            point(x, y),
            point(x + width, y),
            [stop(0, CLEAR), stop(0.2, ACCENT), stop(0.5, WHITE), stop(0.8, ACCENT), stop(1, CLEAR)],
        )
    }
}

export { Canvas as RevealCanvas }
