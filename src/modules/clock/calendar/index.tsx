import { createState, createComputed, For } from "ags"
import { Gtk } from "ags/gtk4"
import { createPoll } from "ags/time"
import { IconButton } from "../../../components/iconButton"
import { DAY_LABELS } from "../../../constans"
import type { DayInfo } from "../../../globalTypes"
import { getFormattedMonth } from "../../../utils/getFormattedDate"
import { getMonth } from "../../../utils/getMonth"

const dayClass = ({ isToday, isCurrentMonth }: DayInfo) =>
    ["day", isToday && "today", !isCurrentMonth && "outside"].filter(Boolean).join(" ")

const MINUTE = 60_000

export const Calendar = () => {
    const [offset, setOffset] = createState(0)
    // changes at midnight, so "today" moves by itself
    const today = createPoll(new Date().toDateString(), MINUTE, () => new Date().toDateString())

    const shown = createComputed(() => {
        const now = new Date(today())
        return new Date(now.getFullYear(), now.getMonth() + offset(), 1)
    })
    const weeks = createComputed(() =>
        getMonth(shown().getFullYear(), shown().getMonth(), new Date(today())),
    )

    return (
        <box class="calendar" orientation={Gtk.Orientation.VERTICAL} spacing={4}>
            <box class="calendar-header">
                <button class="flat" hexpand halign={Gtk.Align.START} onClicked={() => setOffset(0)}>
                    <label class="title" label={shown(getFormattedMonth)} />
                </button>
                <IconButton iconName="go-previous-symbolic" tooltip="Previous month" size={14} onClicked={() => setOffset((n) => n - 1)} />
                <IconButton iconName="go-next-symbolic" tooltip="Next month" size={14} onClicked={() => setOffset((n) => n + 1)} />
            </box>
            <box homogeneous>
                {DAY_LABELS.map((label) => (
                    <label class="dim small" label={label} />
                ))}
            </box>
            <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
                <For each={weeks}>
                    {(week) => (
                        <box homogeneous>
                            {week.map((day) => (
                                <label
                                    class={dayClass(day)}
                                    label={String(day.date)}
                                    halign={Gtk.Align.CENTER}
                                />
                            ))}
                        </box>
                    )}
                </For>
            </box>
        </box>
    )
}
