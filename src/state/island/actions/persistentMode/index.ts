import { MODAL_MODES } from "../../../../constans"
import type { BaseMode } from "../../../../globalTypes"
import { baseMode, pinned, setBaseMode, setMenuPage, setPasswordFor, setPinned } from "../../store"
import { hasActiveClaude } from "../claude"
import { isPlaying } from "../media"
import { recordingTime } from "../recording"
import { clearTempMode } from "../tempMode"

const resetMenu = () => {
    setPasswordFor(null)
    setMenuPage("main")
}

/** Where the island goes when there is nothing else to show. */
export const restMode = (): BaseMode => {
    if (recordingTime.peek() !== null) return "recording"
    if (hasActiveClaude()) return "claude"
    return isPlaying.peek() ? "media" : "idle"
}

export const setPersistentMode = (mode: BaseMode) => {
    clearTempMode()
    resetMenu()
    setPinned(false)
    setBaseMode(mode)
}

export const collapse = () => setPersistentMode(restMode())

/** Open a mode expanded, or close it when it is already open. */
export const toggleMode = (mode: BaseMode) => {
    const isOpen = baseMode.peek() === mode && (pinned.peek() || MODAL_MODES.has(mode))
    if (isOpen) return collapse()

    setPersistentMode(mode)
    setPinned(!MODAL_MODES.has(mode))
}

/** The mouse left: forget anything that was open. */
export const release = () => {
    setPinned(false)
    resetMenu()
}
