import GLib from "gi://GLib"
import { CLAUDE_DONE_MIN_MS, CLAUDE_GRACE_MS, MODAL_MODES, TOAST_MS, TOAST_URGENT_MS } from "../../constans"
import type { ClaudeSession, ClaudeStatus } from "../../globalTypes"
import { focusSession, isFocused, isRunning, reportedStatus } from "../../service/claude"
import { dismiss, notifyWith } from "../../service/notifd"
import { claudeSessions, hasActiveClaude, setClaudeNow, setClaudeSessions } from "../../state/island/actions/claude"
import { collapse, restMode } from "../../state/island/actions/persistentMode"
import { baseMode, hovering, pinned, setBaseMode } from "../../state/island/store"
import { getFormattedLength } from "../../utils/getFormattedTime"

const SECOND = 1000
const IDLE_TICK_MS = 10 * SECOND
const ICON = "utilities-terminal-symbolic"

/** Tools that are a question to the user. */
const QUESTIONS: ReadonlySet<string> = new Set(["AskUserQuestion", "ExitPlanMode"])

/** The pop-up of each session, to take it away when it is no longer true. */
const toasts = new Map<string, number>()
let timer: ReturnType<typeof setTimeout> | null = null
let wasActive = false
/** A session started and the island has not switched to it yet. */
let waiting = false

const find = (id: string) => claudeSessions.peek().find((session) => session.id === id)

const nameOf = (dir: string) =>
    dir === GLib.get_home_dir() ? "~" : GLib.path_get_basename(dir)

// ---------------------------------------------------------------- Island
const show = () => {
    if (!waiting || hovering.peek() || pinned.peek() || MODAL_MODES.has(baseMode.peek())) return
    waiting = false
    const mode = baseMode.peek()
    if (hasActiveClaude() && (mode === "idle" || mode === "media")) setBaseMode("claude")
}

/** The last session finished; do not take the list away while it is used. */
const leave = () => {
    if (hasActiveClaude() || baseMode.peek() !== "claude") return
    if (!hovering.peek() && !pinned.peek()) setBaseMode(restMode())
}

/** React only when the first starts or the last stops, so a manual change wins. */
const updateMode = () => {
    const active = hasActiveClaude()
    if (active === wasActive) return
    wasActive = active

    waiting = active
    if (active) show()
    else leave()
}

const settle = () => {
    show()
    leave()
}

hovering.subscribe(settle)
pinned.subscribe(settle)

// ---------------------------------------------------------------- Pop-ups
const clearToast = (id: string) => {
    const toast = toasts.get(id)
    toasts.delete(id)
    if (toast !== undefined) dismiss(toast)
}

const popUp = ({ id, pid, name }: ClaudeSession, summary: string, timeout: number) => {
    clearToast(id)
    if (isFocused(pid)) return

    toasts.set(id, notifyWith({
        appName: "Claude Code",
        summary,
        body: name,
        iconName: ICON,
        actions: [],
        // the pill already says it, so it is not worth keeping
        transient: true,
        timeout,
        onAction: () => {
            collapse()
            focusSession(pid)
        },
    }))
}

// ---------------------------------------------------------------- Sessions
const put = (session: ClaudeSession) => {
    const list = claudeSessions.peek()
    setClaudeSessions(find(session.id)
        ? list.map((other) => (other.id === session.id ? session : other))
        : [...list, session])
    updateMode()
}

const remove = (id: string) => {
    clearToast(id)
    setClaudeSessions((list) => list.filter((session) => session.id !== id))
    updateMode()
}

const tick = () => {
    const now = Date.now()
    setClaudeNow(now)

    for (const session of claudeSessions.peek()) {
        if (!isRunning(session.pid)) {
            remove(session.id)
            continue
        }
        if (session.status === "idle") continue

        // interrupted, or a permission was given, and no hook said so
        const reported = reportedStatus(session.pid)
        if (!reported || reported.status === session.status || reported.status === "waiting") continue
        if (reported.at > session.changed && now - reported.at > CLAUDE_GRACE_MS) setStatus(session, reported.status)
    }

    if (timer) clearTimeout(timer)
    timer = claudeSessions.peek().length > 0 ? setTimeout(tick, hasActiveClaude() ? SECOND : IDLE_TICK_MS) : null
}

const setStatus = (session: ClaudeSession, status: ClaudeStatus) => {
    const now = Date.now()
    const starts = session.status === "idle" && status !== "idle"
    // every tool call says that it is working; do not redraw for that
    if (status === session.status && find(session.id)) return

    if (status !== "waiting") clearToast(session.id)
    const next = { ...session, status, changed: now, since: starts ? now : session.since }
    put(next)
    if (status === "waiting") popUp(next, "Claude needs you", TOAST_URGENT_MS)
}

const finish = (session: ClaudeSession, failed: boolean) => {
    const took = Date.now() - session.since
    const wasRunning = session.status !== "idle"
    setStatus(session, "idle")
    if (!wasRunning) return
    if (failed) popUp(session, "Stopped with an error", TOAST_URGENT_MS)
    else if (took >= CLAUDE_DONE_MIN_MS) popUp(session, `Finished in ${getFormattedLength(took / SECOND)}`, TOAST_MS)
}

/** What a hook of Claude Code reports, see scripts/claude-hook. */
export const onClaudeEvent = ([event, id, pidText, dir, tool]: string[]) => {
    const pid = Number(pidText)
    if (!id || !dir || !Number.isInteger(pid) || pid <= 1) return
    if (event === "SessionEnd") return remove(id)
    if (!isRunning(pid)) return

    // /clear and /resume change the session, but not the process
    for (const other of claudeSessions.peek()) {
        if (other.pid === pid && other.id !== id) remove(other.id)
    }

    const now = Date.now()
    const session: ClaudeSession = find(id) ?? { id, pid, name: nameOf(dir), status: "idle", since: now, changed: now }

    if (event === "SessionStart") {
        if (!find(id)) put(session)
    } else if (event === "Stop" || event === "StopFailure") finish(session, event === "StopFailure")
    else if (event === "Notification") {
        // it can arrive late, when it was already answered
        if (session.status !== "idle" || !find(id)) setStatus(session, "waiting")
    } else if (event === "PreToolUse") {
        if (QUESTIONS.has(tool)) setStatus(session, "waiting")
    } else if (event === "UserPromptSubmit" || event.startsWith("PostToolUse")) setStatus(session, "working")

    tick()
}
