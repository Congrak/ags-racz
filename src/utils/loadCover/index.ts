import Gdk from "gi://Gdk?version=4.0"
import GdkPixbuf from "gi://GdkPixbuf"

const SCALE = 2
/** The last cover of each size. */
const cache = new Map<number, { path: string; texture: Gdk.Texture | null }>()

const load = (path: string, size: number): Gdk.Texture | null => {
    try {
        const source = GdkPixbuf.Pixbuf.new_from_file(path)
        const side = Math.min(source.width, source.height)
        const square = source.new_subpixbuf((source.width - side) / 2, (source.height - side) / 2, side, side)
        const pixels = size * SCALE
        const scaled = square.scale_simple(pixels, pixels, GdkPixbuf.InterpType.BILINEAR)
        return scaled ? Gdk.Texture.new_for_pixbuf(scaled) : null
    } catch {
        return null
    }
}

/** A cover cropped to a square. */
export const loadCover = (path: string, size: number): Gdk.Texture | null => {
    if (!path) return null
    const cached = cache.get(size)
    if (cached?.path === path) return cached.texture

    const texture = load(path, size)
    cache.set(size, { path, texture })
    return texture
}
