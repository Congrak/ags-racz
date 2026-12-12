import { SCREENSHOTS_DIR } from "../../constans"
import { collapse } from "../../state/island/actions/persistentMode"
import { shell } from "../../utils/run"

const closeAnd = (script: string) => () => {
    collapse()
    return shell(script)
}

export const lock = closeAnd("pidof hyprlock || hyprlock")
export const suspend = closeAnd("systemctl suspend")
export const reboot = closeAnd("systemctl reboot")
export const shutdown = closeAnd("systemctl poweroff")
export const logout = closeAnd(
    "command -v hyprshutdown >/dev/null 2>&1 && hyprshutdown || hyprctl dispatch 'hl.dsp.exit()'",
)

// the delay lets the island close so it is not in the picture
export const screenshot = closeAnd(`sleep 0.5; flameshot gui -p "${SCREENSHOTS_DIR}/"`)

export const toggleRecording = closeAnd(
    "pgrep -x wf-recorder >/dev/null && pkill -INT -x wf-recorder || " +
    "{ dir=\"$HOME/Videos/Screen Recorders\"; mkdir -p \"$dir\"; " +
    "wf-recorder -f \"$dir/screenrecorder-$(date +%Y%m%d-%H%M%S).mp4\"; }",
)
