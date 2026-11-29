import type Gio from "gi://Gio?version=2.0"
import { notify } from "../../service/notifd"
import { collapse } from "../../state/island/actions/persistentMode"

export const launch = (appInfo: Gio.AppInfo) => {
    collapse()
    try {
        appInfo.launch([], null)
    } catch (error) {
        console.error("Error launching app:", error)
        notify("Could not open the app", appInfo.get_name(), "dialog-error-symbolic")
    }
}
