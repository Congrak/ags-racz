import Gdk from "gi://Gdk?version=4.0"
import Gio from "gi://Gio"
import GLib from "gi://GLib"
import type { NotificationInfo } from "../../globalTypes"
import {
    addNotification,
    notifications,
    removeNotification,
    toast,
} from "../../state/island/actions/notifications"
import { getTime } from "../../utils/getTIme"
import { plainText } from "../../utils/plainText"

/** A small org.freedesktop.Notifications server. */

const NAME = "org.freedesktop.Notifications"
const PATH = "/org/freedesktop/Notifications"
const MAX_IMAGE_SIZE = 1024

const XML = `
<node>
  <interface name="${NAME}">
    <method name="Notify">
      <arg type="s" direction="in" name="app_name"/>
      <arg type="u" direction="in" name="replaces_id"/>
      <arg type="s" direction="in" name="app_icon"/>
      <arg type="s" direction="in" name="summary"/>
      <arg type="s" direction="in" name="body"/>
      <arg type="as" direction="in" name="actions"/>
      <arg type="a{sv}" direction="in" name="hints"/>
      <arg type="i" direction="in" name="expire_timeout"/>
      <arg type="u" direction="out" name="id"/>
    </method>
    <method name="CloseNotification"><arg type="u" direction="in" name="id"/></method>
    <method name="GetCapabilities"><arg type="as" direction="out" name="capabilities"/></method>
    <method name="GetServerInformation">
      <arg type="s" direction="out" name="name"/>
      <arg type="s" direction="out" name="vendor"/>
      <arg type="s" direction="out" name="version"/>
      <arg type="s" direction="out" name="spec_version"/>
    </method>
    <signal name="NotificationClosed"><arg type="u" name="id"/><arg type="u" name="reason"/></signal>
    <signal name="ActionInvoked"><arg type="u" name="id"/><arg type="s" name="action_key"/></signal>
  </interface>
</node>`

const enum CloseReason {
    Dismissed = 2,
    Closed = 3,
}

type Hints = Record<string, GLib.Variant>

let lastId = 0

const textureFromPath = (path: string): Gdk.Texture | null => {
    try {
        const file = path.startsWith("file://") ? Gio.File.new_for_uri(path) : Gio.File.new_for_path(path)
        return Gdk.Texture.new_from_file(file)
    } catch {
        return null
    }
}

const textureFromData = (data: GLib.Variant): Gdk.Texture | null => {
    if (data.get_type_string() !== "(iiibiiay)") return null

    const int = (i: number) => data.get_child_value(i).get_int32()
    const [width, height, stride, bits] = [int(0), int(1), int(2), int(4)]
    const alpha = data.get_child_value(3).get_boolean()
    const bytes = data.get_child_value(6).get_data_as_bytes()
    const rowSize = width * (alpha ? 4 : 3)

    // this comes from any app, so never trust the sizes it claims
    const isValid =
        bits === 8 &&
        width > 0 && width <= MAX_IMAGE_SIZE &&
        height > 0 && height <= MAX_IMAGE_SIZE &&
        stride >= rowSize &&
        bytes.get_size() >= stride * (height - 1) + rowSize
    if (!isValid) return null

    const format = alpha ? Gdk.MemoryFormat.R8G8B8A8 : Gdk.MemoryFormat.R8G8B8
    return Gdk.MemoryTexture.new(width, height, format, bytes, stride)
}

const findImage = (hints: Hints, appIcon: string) => {
    const data = hints["image-data"] ?? hints["image_data"] ?? hints["icon_data"]
    const hintPath = hints["image-path"] ?? hints["image_path"]
    const path = hintPath?.is_of_type(new GLib.VariantType("s")) ? hintPath.get_string()[0] : ""

    for (const candidate of [path, appIcon]) {
        if (candidate.startsWith("/") || candidate.startsWith("file://")) {
            const texture = textureFromPath(candidate)
            if (texture) return { texture, iconName: "" }
        }
    }

    const texture = data ? textureFromData(data) : null
    const iconName = [path, appIcon].find((name) => name && !name.includes("/")) ?? ""
    return { texture, iconName }
}

const parseActions = (raw: string[]) => {
    const actions = []
    for (let i = 0; i + 1 < raw.length; i += 2) actions.push({ id: raw[i], label: raw[i + 1] })
    return {
        actions: actions.filter((action) => action.id !== "default"),
        hasDefaultAction: actions.some((action) => action.id === "default"),
    }
}

const isKnown = (id: number) =>
    toast.peek()?.id === id || notifications.peek().some((n) => n.id === id)

const server = {
    Notify(
        appName: string, replacesId: number, appIcon: string, summary: string,
        body: string, actions: string[], hints: Hints, timeout: number,
    ): number {
        const id = replacesId > 0 ? replacesId : ++lastId
        lastId = Math.max(lastId, id)

        const notification: NotificationInfo = {
            id,
            appName: appName || "System",
            summary: plainText(summary),
            body: plainText(body),
            urgent: hints["urgency"]?.deepUnpack() === 2,
            transient: hints["transient"]?.deepUnpack() === true,
            timeout,
            time: getTime(),
            ...findImage(hints, appIcon),
            ...parseActions(actions),
        }
        addNotification(notification)
        return id
    },

    CloseNotification(id: number) {
        if (isKnown(id)) close(id, CloseReason.Closed)
    },

    GetCapabilities: () => ["body", "actions", "persistence", "icon-static"],

    GetServerInformation: () => ["ags-island", "racz", "1.0", "1.2"],
}

const exported = Gio.DBusExportedObject.wrapJSObject(XML, server)

const close = (id: number, reason: CloseReason) => {
    removeNotification(id)
    exported.emit_signal("NotificationClosed", new GLib.Variant("(uu)", [id, reason]))
}

export const dismiss = (id: number) => close(id, CloseReason.Dismissed)

export const dismissAll = () => notifications.peek().forEach((n) => dismiss(n.id))

export const invokeAction = (id: number, action: string) => {
    exported.emit_signal("ActionInvoked", new GLib.Variant("(us)", [id, action]))
    dismiss(id)
}

/** Notifications that come from the island itself. */
export const notify = (summary: string, body: string, iconName: string, urgent = false) =>
    server.Notify("System", 0, iconName, summary, body, [], {
        urgency: GLib.Variant.new_byte(urgent ? 2 : 1),
    }, -1)

export const startNotificationServer = () => {
    exported.export(Gio.DBus.session, PATH)
    Gio.DBus.session.own_name(NAME, Gio.BusNameOwnerFlags.NONE, null, () => {
        console.warn("Another notification daemon is running; the island will not receive notifications.")
    })
}
