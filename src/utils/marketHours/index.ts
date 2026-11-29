import GLib from "gi://GLib"

const NEW_YORK = GLib.TimeZone.new_identifier("America/New_York")
const PRE_MARKET = 4 * 60
const OPEN = 9 * 60 + 30
const CLOSE = 16 * 60
const AFTER_HOURS_END = 20 * 60

export type MarketSession = "open" | "extended" | "closed"

/** US stock market session. Holidays are not known, they only cost extra refreshes. */
export const getMarketSession = (): MarketSession => {
    const now = NEW_YORK ? GLib.DateTime.new_now(NEW_YORK) : GLib.DateTime.new_now_local()
    if (!now || now.get_day_of_week() > 5) return "closed"

    const minutes = now.get_hour() * 60 + now.get_minute()
    if (minutes >= OPEN && minutes < CLOSE) return "open"
    return minutes >= PRE_MARKET && minutes < AFTER_HOURS_END ? "extended" : "closed"
}
