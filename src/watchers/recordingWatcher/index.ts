import { MODAL_MODES } from "../../constans"
import { hyprland } from "../../service/hyprland"
import { findRecorder, recorderAge } from "../../service/recording"
import { restMode } from "../../state/island/actions/persistentMode"
import { recordingTime, setRecordingTime } from "../../state/island/actions/recording"
import { baseMode, pinned, setBaseMode } from "../../state/island/store"

const SECOND = 1000
const SETTLE_MS = 150

let pid: string | null = null
let checking = false

const show = () => {
    if (pinned.peek() || MODAL_MODES.has(baseMode.peek())) return
    setBaseMode("recording")
}

const tick = () => {
    const age = pid ? recorderAge(pid) : null
    if (age !== null) {
        setRecordingTime(age)
        setTimeout(tick, SECOND)
        return
    }
    pid = null
    setRecordingTime(null)
    if (baseMode.peek() === "recording") setBaseMode(restMode())
}

const check = () => {
    pid = findRecorder()
    if (!pid) return
    tick()
    if (recordingTime.peek() !== null) show()
}

// Hyprland repeats this many times per second while the screen is captured,
// also for a screenshot or a call, so it only says when to look.
const onCapture = () => {
    if (pid || checking) return
    checking = true
    setTimeout(check, SETTLE_MS)
    setTimeout(() => (checking = false), SECOND)
}

hyprland?.connect("event", (_hyprland, name) => {
    if (name === "screencast") onCapture()
})

// the island may be started in the middle of a recording
check()
