import { doNotDisturb, notifications } from "../../state/island/actions/notifications"

/** Compact view: how many there are. */
export const Notifications = () => (
    <box class="compact" spacing={8}>
        <image
            iconName={doNotDisturb((on) =>
                on ? "notifications-disabled-symbolic" : "preferences-system-notifications-symbolic",
            )}
            pixelSize={16}
        />
        <label
            label={notifications(({ length }) => {
                if (length === 0) return "No notifications"
                return length === 1 ? "1 notification" : `${length} notifications`
            })}
        />
    </box>
)
