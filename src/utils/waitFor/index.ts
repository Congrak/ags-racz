import type { Accessor } from "ags"

/** Resolves when the condition is met, or after the time limit. */
export const waitFor = <T>(value: Accessor<T>, condition: (value: T) => boolean, limit: number) =>
    new Promise<void>((resolve) => {
        if (condition(value.peek())) return resolve()

        const finish = () => {
            clearTimeout(timeout)
            unsubscribe()
            resolve()
        }
        const timeout = setTimeout(finish, limit)
        const unsubscribe = value.subscribe(() => {
            if (condition(value.peek())) finish()
        })
    })
