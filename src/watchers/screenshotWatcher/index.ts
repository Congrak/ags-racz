import Gio from "gi://Gio"
import GLib from "gi://GLib"
import app from "ags/gtk4/app"
import { SCREENSHOTS_DIR } from "../../constans"
import { notifyWith } from "../../service/notifd"
import { loadPreview } from "../../utils/loadPreview"

const IMAGE = /\.(png|jpe?g|webp)$/i
const REPEAT_MS = 3000

const { CHANGES_DONE_HINT, RENAMED, MOVED_IN } = Gio.FileMonitorEvent
const recent = new Set<string>()

const open = (file: Gio.File) => {
    try {
        Gio.AppInfo.launch_default_for_uri(file.get_uri(), null)
    } catch (error) {
        console.error("Screenshot:", error)
    }
}

const onSaved = async (file: Gio.File) => {
    const path = file.get_path()
    const name = file.get_basename()
    if (!path || !name || name.startsWith(".") || !IMAGE.test(name)) return
    // one file causes several events
    if (recent.has(path)) return
    recent.add(path)
    setTimeout(() => recent.delete(path), REPEAT_MS)

    const preview = await loadPreview(file)
    // not a complete picture
    if (!preview) return void recent.delete(path)

    notifyWith({
        appName: "Screenshot",
        summary: "Screenshot taken",
        body: name,
        iconName: "camera-photo-symbolic",
        preview,
        actions: [{ id: "open", label: "Open" }],
        onAction: () => open(file),
    })
}

GLib.mkdir_with_parents(SCREENSHOTS_DIR, 0o755)

/** Works with any tool that saves in this folder. */
const monitor = Gio.File.new_for_path(SCREENSHOTS_DIR).monitor_directory(Gio.FileMonitorFlags.WATCH_MOVES, null)
monitor.connect("changed", (_monitor, file, other, event) => {
    if (event === CHANGES_DONE_HINT || event === MOVED_IN) void onSaved(file)
    if (event === RENAMED && other) void onSaved(other)
})

// keeps the monitor alive: without a reference it is garbage collected
app.connect("shutdown", () => monitor.cancel())
