export const getFormattedDate = (date = new Date()): string =>
    date.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })

export const getFormattedMonth = (date: Date): string =>
    date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
