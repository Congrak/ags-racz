import { createComputed, createState } from "ags"
import type { ClaudeSession } from "../../../../globalTypes"

export const [claudeSessions, setClaudeSessions] = createState<readonly ClaudeSession[]>([])

/** Moves once per second while a session is running. */
export const [claudeNow, setClaudeNow] = createState(Date.now())

export const isActive = (session: ClaudeSession) => session.status !== "idle"

export const hasActiveClaude = () => claudeSessions.peek().some(isActive)

/** The one to show when there is room for one: it needs an answer, or it is the newest. */
export const mainClaude = createComputed<ClaudeSession | null>(() => {
    const active = claudeSessions().filter(isActive)
    const waiting = active.filter((session) => session.status === "waiting")
    const candidates = waiting.length > 0 ? waiting : active
    return candidates.reduce<ClaudeSession | null>(
        (best, session) => (best && best.since >= session.since ? best : session),
        null,
    )
})
