import { MODAL_MODES } from "../../../../constans"
import type { TempMode } from "../../../../globalTypes"
import { baseMode, hovering, pinned, setTempMode, tempMode } from "../../store"

let currentTimeout: ReturnType<typeof setTimeout> | null = null

const stopTimer = () => {
    if (currentTimeout) clearTimeout(currentTimeout)
    currentTimeout = null
}

export const clearTempMode = () => {
    stopTimer()
    setTempMode(null)
}

/** Keep the current temporary mode on screen until it is resumed. */
export const holdTempMode = stopTimer

export const resumeTempMode = (duration: number) => {
    stopTimer()
    currentTimeout = setTimeout(clearTempMode, duration)
}

const isBusy = () => {
    if (MODAL_MODES.has(baseMode.peek()) || pinned.peek()) return true
    return hovering.peek() && tempMode.peek() === null
}

export const showTempMode = (mode: TempMode, duration: number) => {
    if (isBusy()) return
    // a workspace or volume change must not hide a message being read
    if (tempMode.peek() === "toast" && mode !== "toast") return

    // connecting headphones also changes the volume
    if (tempMode.peek() === "device" && mode === "osd") return

    setTempMode(mode)
    if (hovering.peek() && mode === "toast") holdTempMode()
    else resumeTempMode(duration)
}
