const HIDDEN = "••••"

/** Privacy mode hides amounts, but never percentages. */
export const formatMoney = (value: number, currency: string, hidden: boolean, signed = false) => {
    if (hidden) return HIDDEN
    const [whole, cents] = Math.abs(value).toFixed(2).split(".")
    const symbol = currency === "USD" ? "$" : `${currency} `
    const sign = value < 0 ? "−" : signed && value > 0 ? "+" : ""
    return `${sign}${symbol}${whole.replace(/\B(?=(\d{3})+$)/g, ",")}.${cents}`
}

export const formatQuantity = (value: number, hidden: boolean) =>
    hidden ? HIDDEN : `${Number(value.toFixed(4))} ${value === 1 ? "share" : "shares"}`

/** The arrow says the same as the color, for who cannot tell them apart. */
export const formatPercent = (ratio: number) => {
    const text = `${Math.abs(ratio * 100).toFixed(2)}%`
    if (text === "0.00%") return text
    return `${ratio > 0 ? "▲" : "▼"} ${text}`
}

export const trendClass = (value: number) => (value > 0 ? "gain" : value < 0 ? "loss" : "dim")
