import { MODE_CYCLE } from "../../../../constans"
import { baseMode } from "../../store"
import { setPersistentMode } from "../persistentMode"
import { hasActiveClaude } from "../claude"
import { recordingTime } from "../recording"

export const cycleMode = (direction: "next" | "prev") => {
    const modes = [
        ...(recordingTime.peek() === null ? [] : (["recording"] as const)),
        ...(hasActiveClaude() ? (["claude"] as const) : []),
        ...MODE_CYCLE,
    ]
    const currentIndex = Math.max(0, modes.indexOf(baseMode.peek()))
    const step = direction === "next" ? 1 : -1
    const nextIndex = (currentIndex + step + modes.length) % modes.length

    setPersistentMode(modes[nextIndex])
}
