import Gdk from "gi://Gdk?version=4.0"
import GdkPixbuf from "gi://GdkPixbuf"
import Gio from "gi://Gio"
import GLib from "gi://GLib"

const WIDTH = 640
const HEIGHT = 360

/** A small copy of a picture, read without blocking the island. */
export const loadPreview = (file: Gio.File) =>
    new Promise<Gdk.Texture | null>((resolve) => {
        file.read_async(GLib.PRIORITY_DEFAULT, null, (_file, opened) => {
            try {
                const stream = file.read_finish(opened)
                GdkPixbuf.Pixbuf.new_from_stream_at_scale_async(stream, WIDTH, HEIGHT, true, null, (_source, result) => {
                    try {
                        resolve(Gdk.Texture.new_for_pixbuf(GdkPixbuf.Pixbuf.new_from_stream_finish(result)!))
                    } catch {
                        resolve(null)
                    }
                })
            } catch {
                resolve(null)
            }
        })
    })
