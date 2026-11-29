import GLib from "gi://GLib"

/** Read a small text file, or null when it cannot be read. */
export const readText = (path: string): string | null => {
    try {
        const [ok, bytes] = GLib.file_get_contents(path)
        return ok ? new TextDecoder().decode(bytes).trim() : null
    } catch {
        return null
    }
}

export const listDir = (path: string): string[] => {
    try {
        const dir = GLib.Dir.open(path, 0)
        const names: string[] = []
        for (let name = dir.read_name(); name !== null; name = dir.read_name()) names.push(name)
        dir.close()
        return names.sort()
    } catch {
        return []
    }
}
