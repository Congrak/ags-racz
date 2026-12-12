import GLib from "gi://GLib"
import type { ClaudeStatus } from "../../globalTypes"
import { readText } from "../../utils/readFile"
import { run } from "../../utils/run"
import { hyprland } from "../hyprland"

const SESSIONS_DIR = `${GLib.get_home_dir()}/.claude/sessions`
const MAX_DEPTH = 12

export const isRunning = (pid: number) => readText(`/proc/${pid}/comm`) === "claude"

/**
 * What Claude itself says it is doing, or null. Nothing runs a hook when it is
 * interrupted (Esc), nor when a permission is given, so this completes them.
 * The file is not a public format: without it, only those two are missed.
 */
export const reportedStatus = (pid: number): { status: ClaudeStatus; at: number } | null => {
    try {
        const { status, statusUpdatedAt: at } = JSON.parse(readText(`${SESSIONS_DIR}/${pid}.json`) ?? "{}")
        if (typeof at !== "number") return null
        if (status === "busy") return { status: "working", at }
        return status === "idle" || status === "waiting" ? { status, at } : null
    } catch {
        return null
    }
}

const parentOf = (pid: number): number => {
    const stat = readText(`/proc/${pid}/stat`)
    // the name can have spaces and parentheses; the parent comes after it
    return Number(stat?.slice(stat.lastIndexOf(")") + 2).split(" ")[1] ?? 0)
}

/** The window of the terminal where it runs. */
const findWindow = (pid: number) => {
    const clients = hyprland?.get_clients() ?? []
    for (let depth = 0; pid > 1 && depth < MAX_DEPTH; depth++, pid = parentOf(pid)) {
        const client = clients.find((c) => c.pid === pid)
        if (client) return client
    }
    return null
}

/** Its terminal has the focus: it is being looked at. */
export const isFocused = (pid: number) => {
    const focused = hyprland?.get_focused_client()
    return !!focused && findWindow(pid)?.address === focused.address
}

export const focusSession = (pid: number) => {
    const address = findWindow(pid)?.address.replace(/^0x/, "")
    if (!address || !/^[0-9a-f]+$/.test(address)) return
    run(["hyprctl", "dispatch", `hl.dsp.focus({ window = "address:0x${address}" })`])
}
