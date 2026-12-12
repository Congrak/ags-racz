import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import type { NotificationInfo } from "../../globalTypes"
import { dismiss, invokeAction } from "../../service/notifd"
import { IconButton } from "../iconButton"

const ICON = 32
const PREVIEW_HEIGHT = 160
const FALLBACK = "preferences-system-notifications-symbolic"

const Icon = ({ n }: { n: NotificationInfo }) => (
    <box class="notification-icon" overflow={Gtk.Overflow.HIDDEN} valign={Gtk.Align.START}>
        <image
            pixelSize={ICON}
            $={(self) => {
                if (n.texture) self.set_from_paintable(n.texture)
                else self.set_from_icon_name(n.iconName || FALLBACK)
                if (!n.texture) self.pixelSize = ICON / 2
                self.set_size_request(ICON, ICON)
            }}
        />
    </box>
)

const Text = ({ n }: { n: NotificationInfo }) => (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={2} hexpand>
        <box spacing={6}>
            <label class="dim small" label={n.appName} ellipsize={Pango.EllipsizeMode.END} maxWidthChars={24} />
            <label class="dim small" label={n.time} />
        </box>
        <label
            class="title"
            label={n.summary}
            halign={Gtk.Align.START}
            xalign={0}
            ellipsize={Pango.EllipsizeMode.END}
            maxWidthChars={34}
        />
        <label
            class="body"
            visible={n.body !== ""}
            label={n.body}
            halign={Gtk.Align.START}
            xalign={0}
            wrap
            wrapMode={Pango.WrapMode.WORD_CHAR}
            lines={3}
            ellipsize={Pango.EllipsizeMode.END}
            maxWidthChars={38}
        />
    </box>
)

interface NotificationCardProps {
    n: NotificationInfo
    /** Show its picture, when it has one. */
    withPreview?: boolean
}

export const NotificationCard = ({ n, withPreview = false }: NotificationCardProps) => (
    <box
        class={n.urgent ? "notification urgent" : "notification"}
        orientation={Gtk.Orientation.VERTICAL}
        spacing={10}
    >
        <box
            class={n.hasDefaultAction ? "clickable" : ""}
            spacing={12}
            $={(self) => {
                if (!n.hasDefaultAction) return
                const click = new Gtk.GestureClick()
                click.connect("released", () => invokeAction(n.id, "default"))
                self.add_controller(click)
            }}
        >
            <Icon n={n} />
            <Text n={n} />
            <IconButton iconName="window-close-symbolic" tooltip="Dismiss" size={12} onClicked={() => dismiss(n.id)} />
        </box>
        {withPreview && n.preview ? (
            // an overlay does not grow with the size of the picture
            <overlay class="preview" overflow={Gtk.Overflow.HIDDEN}>
                <box heightRequest={PREVIEW_HEIGHT} />
                <Gtk.Picture $type="overlay" paintable={n.preview} contentFit={Gtk.ContentFit.COVER} canShrink />
            </overlay>
        ) : <box visible={false} />}
        <box class="actions" spacing={8} homogeneous visible={n.actions.length > 0}>
            {n.actions.map((action) => (
                <button class="action" onClicked={() => invokeAction(n.id, action.id)}>
                    <label label={action.label} ellipsize={Pango.EllipsizeMode.END} />
                </button>
            ))}
        </box>
    </box>
)
