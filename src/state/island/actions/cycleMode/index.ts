
import { MODE_CYCLE } from "../../../../constans"
import { baseMode, setBaseMode } from "../../store"

export const cycleMode = (direction: "next" | "prev") => {
    const current = baseMode()
    const currentIndex = MODE_CYCLE.indexOf(current)


    const safeIndex = currentIndex === -1 ? 0 : currentIndex

    const step = direction === "next" ? 1 : -1
    const nextIndex = (safeIndex + step + MODE_CYCLE.length) % MODE_CYCLE.length

    setBaseMode(MODE_CYCLE[nextIndex])
}