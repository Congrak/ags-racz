export interface RevealArea {
    readonly x: number
    readonly y: number
    readonly width: number
    readonly height: number
}

interface RevealTarget {
    readonly play: (area: RevealArea) => void
    readonly clear: () => void
}

const targets = new Map<string, RevealTarget>()

/** Each monitor draws its own. Returns how to stop. */
export const registerReveal = (connector: string, target: RevealTarget) => {
    targets.set(connector, target)
    return () => {
        if (targets.get(connector) === target) targets.delete(connector)
    }
}

export const playReveal = (connector: string, area: RevealArea) => targets.get(connector)?.play(area)

export const clearReveals = () => targets.forEach((target) => target.clear())
