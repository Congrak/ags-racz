import type { DayInfo } from "../../globalTypes"

const DAYS_PER_WEEK = 7

/** The weeks of a month, starting on Sunday and filled to complete rows. */
export const getMonth = (year: number, month: number, today: Date): DayInfo[][] => {
    const lead = new Date(year, month, 1).getDay()
    const days = new Date(year, month + 1, 0).getDate()
    const weeks = Math.ceil((lead + days) / DAYS_PER_WEEK)

    return Array.from({ length: weeks }, (_, week) =>
        Array.from({ length: DAYS_PER_WEEK }, (_, day) => {
            const date = new Date(year, month, week * DAYS_PER_WEEK + day - lead + 1)
            return {
                date: date.getDate(),
                isToday: date.toDateString() === today.toDateString(),
                isCurrentMonth: date.getMonth() === month,
            }
        }),
    )
}
