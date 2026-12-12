import { createComputed, For } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { Spinner } from "../../components/spinner"
import type { ClaudeSession } from "../../globalTypes"
import { focusSession } from "../../service/claude"
import { claudeNow, claudeSessions, isActive, mainClaude } from "../../state/island/actions/claude"
import { collapse } from "../../state/island/actions/persistentMode"
import { getFormattedLength } from "../../utils/getFormattedTime"

const elapsed = (session: ClaudeSession, now: number) => getFormattedLength((now - session.since) / 1000)

/** Compact view: what Claude Code is doing. */
export const Claude = () => {
    const isWaiting = mainClaude((session) => session?.status === "waiting")
    const others = claudeSessions((list) => list.filter(isActive).length - 1)

    return (
        <box class="compact" spacing={10}>
            <Spinner visible={mainClaude((session) => session?.status === "working")} />
            <box class="unread-dot" valign={Gtk.Align.CENTER} visible={isWaiting} />
            <label
                label={mainClaude((session) => session?.name ?? "Claude Code")}
                ellipsize={Pango.EllipsizeMode.END}
                maxWidthChars={18}
            />
            <label
                class={isWaiting((waits) => (waits ? "claude-waiting" : "dim clock"))}
                visible={mainClaude((session) => session !== null)}
                label={createComputed(() => {
                    const session = mainClaude()
                    if (!session) return ""
                    return session.status === "waiting" ? "needs you" : elapsed(session, claudeNow())
                })}
            />
            <label class="dim" visible={others((n) => n > 0)} label={others((n) => `+${n}`)} />
        </box>
    )
}

const Row = ({ id }: { id: string }) => {
    const session = claudeSessions((list) => list.find((other) => other.id === id) ?? null)
    const is = (status: ClaudeSession["status"]) => session((s) => s?.status === status)

    return (
        <button
            class="row"
            onClicked={() => {
                const pid = session.peek()?.pid
                collapse()
                if (pid) focusSession(pid)
            }}
        >
            <box spacing={12}>
                <Gtk.CenterBox widthRequest={16} valign={Gtk.Align.CENTER}>
                    <box $type="center">
                        <Spinner visible={is("working")} />
                        <box class="unread-dot" valign={Gtk.Align.CENTER} visible={is("waiting")} />
                    </box>
                </Gtk.CenterBox>
                <label
                    class="title"
                    label={session((s) => s?.name ?? "")}
                    hexpand
                    halign={Gtk.Align.START}
                    ellipsize={Pango.EllipsizeMode.END}
                    maxWidthChars={20}
                />
                <label
                    class={is("waiting")((waits) => (waits ? "claude-waiting" : "dim clock"))}
                    label={createComputed(() => {
                        const s = session()
                        if (!s || s.status === "idle") return "Ready"
                        return s.status === "waiting" ? "Needs you" : elapsed(s, claudeNow())
                    })}
                />
            </box>
        </button>
    )
}

/** Expanded view: every open session; a click goes to its terminal. */
export const ClaudePanel = () => (
    <box class="panel" orientation={Gtk.Orientation.VERTICAL} spacing={10} widthRequest={320}>
        <label class="title" label="Claude Code" halign={Gtk.Align.START} />
        <label class="dim empty" label="No open sessions" visible={claudeSessions((list) => list.length === 0)} />
        <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
            <For each={claudeSessions((list) => list.map((session) => session.id))}>{(id) => <Row id={id} />}</For>
        </box>
    </box>
)
