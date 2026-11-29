import { MODE_CYCLE } from "../../../../constans"
import { baseMode } from "../../store"
import { setPersistentMode } from "../persistentMode"

export const cycleMode = (direction: "next" | "prev") => {
    const currentIndex = Math.max(0, MODE_CYCLE.indexOf(baseMode.peek()))
    const step = direction === "next" ? 1 : -1
    const nextIndex = (currentIndex + step + MODE_CYCLE.length) % MODE_CYCLE.length

    setPersistentMode(MODE_CYCLE[nextIndex])
}
