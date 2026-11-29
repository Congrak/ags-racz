import type { Accessor } from "ags"
import { onCleanup } from "ags"
import type { Astal } from "ags/gtk4"

interface LevelSliderProps {
    value: Accessor<number>
    onChange: (value: number) => void
    max?: Accessor<number> | number
    class?: Accessor<string> | string
    sensitive?: Accessor<boolean> | boolean
}

const WRITE_DELAY_MS = 40
/** After moving it, how long to ignore values that were already on their way. */
const SETTLE_MS = 500

/**
 * A slider that follows a value but never fights the hand moving it.
 * Writes are limited, and the last position is always written.
 */
export const LevelSlider = ({ value, onChange, max = 1, class: className = "", sensitive = true }: LevelSliderProps) => {
    let writeTimeout: ReturnType<typeof setTimeout> | null = null
    let settleTimeout: ReturnType<typeof setTimeout> | null = null
    let target = 0

    const setup = (self: Astal.Slider) => {
        const follow = () => {
            if (!settleTimeout) self.value = value.peek()
        }

        // GTK emits this *before* it applies the value: only the argument is new
        self.connect("change-value", (_self, _scroll, next: number) => {
            const limit = typeof max === "number" ? max : max.peek()
            target = Math.min(limit, Math.max(0, next))

            writeTimeout ??= setTimeout(() => {
                writeTimeout = null
                onChange(target)
            }, WRITE_DELAY_MS)

            if (settleTimeout) clearTimeout(settleTimeout)
            settleTimeout = setTimeout(() => {
                settleTimeout = null
                follow()
            }, SETTLE_MS)
            return false
        })

        follow()
        onCleanup(value.subscribe(follow))
    }

    return <slider class={className} hexpand min={0} max={max} sensitive={sensitive} $={setup} />
}
