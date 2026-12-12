import { MEDIA_IDLE_DELAY_MS } from "../../constans"
import { isPlaying } from "../../state/island/actions/media"
import { restMode } from "../../state/island/actions/persistentMode"
import { baseMode, hovering, pinned, setBaseMode } from "../../state/island/store"

let wasPlaying = false
/** Playback started and the island has not switched to it yet. */
let waiting = false
let idleTimeout: ReturnType<typeof setTimeout> | null = null

const goIdle = () => {
    idleTimeout = null
    if (isPlaying.peek() || baseMode.peek() !== "media") return

    // do not take the player away while it is being used
    if (hovering.peek() || pinned.peek()) scheduleIdle()
    else setBaseMode(restMode())
}

const scheduleIdle = () => {
    if (idleTimeout) clearTimeout(idleTimeout)
    idleTimeout = setTimeout(goIdle, MEDIA_IDLE_DELAY_MS)
}

const showMedia = () => {
    if (!waiting || hovering.peek() || pinned.peek()) return
    waiting = false
    if (isPlaying.peek() && baseMode.peek() === "idle") setBaseMode("media")
}

/** React only when playback starts or stops, so a manual mode change wins. */
export const checkPlayback = () => {
    const playing = isPlaying.peek()
    if (playing === wasPlaying) return
    wasPlaying = playing

    waiting = playing && baseMode.peek() === "idle"
    if (playing) showMedia()
    else scheduleIdle()
}

// playback may start under the mouse; switch once it leaves
hovering.subscribe(showMedia)
