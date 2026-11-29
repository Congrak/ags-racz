import { createState } from "ags"
import { MAX_NOTIFICATIONS, TOAST_MS, TOAST_URGENT_MS } from "../../../../constans"
import type { NotificationInfo } from "../../../../globalTypes"
import { tempMode } from "../../store"
import { clearTempMode, showTempMode } from "../tempMode"

export const [notifications, setNotifications] = createState<NotificationInfo[]>([])
export const [toast, setToast] = createState<NotificationInfo | null>(null)
export const [doNotDisturb, setDoNotDisturb] = createState(false)

export const toastDuration = (n: NotificationInfo) => {
    if (n.timeout > 0) return Math.min(n.timeout, TOAST_URGENT_MS)
    return n.urgent ? TOAST_URGENT_MS : TOAST_MS
}

export const addNotification = (n: NotificationInfo) => {
    if (!n.transient) {
        setNotifications((list) => [n, ...list.filter((other) => other.id !== n.id)].slice(0, MAX_NOTIFICATIONS))
    }
    if (doNotDisturb.peek() && !n.urgent) return
    setToast(n)
    showTempMode("toast", toastDuration(n))
}

export const removeNotification = (id: number) => {
    setNotifications((list) => list.filter((n) => n.id !== id))
    if (toast.peek()?.id === id && tempMode.peek() === "toast") clearTempMode()
}
