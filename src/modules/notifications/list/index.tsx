import { For } from "ags"
import { Gtk } from "ags/gtk4"
import { IconButton } from "../../../components/iconButton"
import { NotificationCard } from "../../../components/notificationCard"
import { dismissAll } from "../../../service/notifd"
import { doNotDisturb, notifications, setDoNotDisturb } from "../../../state/island/actions/notifications"

const MAX_HEIGHT = 420

/** Expanded view: everything that arrived. */
export const NotificationList = () => {
    const isEmpty = notifications((list) => list.length === 0)

    return (
        <box class="panel" orientation={Gtk.Orientation.VERTICAL} spacing={10} widthRequest={380}>
            <box spacing={6}>
                <label class="title" label="Notifications" hexpand halign={Gtk.Align.START} />
                <IconButton
                    iconName={doNotDisturb((on) =>
                        on ? "notifications-disabled-symbolic" : "preferences-system-notifications-symbolic",
                    )}
                    tooltip="Do not disturb"
                    onClicked={() => setDoNotDisturb((on) => !on)}
                />
                <IconButton
                    iconName="user-trash-symbolic"
                    tooltip="Clear all"
                    sensitive={isEmpty((empty) => !empty)}
                    onClicked={dismissAll}
                />
            </box>
            <label class="dim empty" label="You are all caught up" visible={isEmpty} />
            <scrolledwindow
                visible={isEmpty((empty) => !empty)}
                hscrollbarPolicy={Gtk.PolicyType.NEVER}
                propagateNaturalHeight
                maxContentHeight={MAX_HEIGHT}
            >
                <box class="notification-list" orientation={Gtk.Orientation.VERTICAL} spacing={8}>
                    <For each={notifications}>{(n) => <NotificationCard n={n} />}</For>
                </box>
            </scrolledwindow>
        </box>
    )
}
