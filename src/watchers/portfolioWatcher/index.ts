import { PORTFOLIO_REFRESH_MS, PORTFOLIO_RETRY_MS, PORTFOLIO_SETTLE_MS } from "../../constans"
import { getPortfolio, WebullError } from "../../service/webull"
import { setPortfolio, setPortfolioStatus } from "../../state/island/actions/portfolio"
import { baseMode } from "../../state/island/store"
import { getMarketSession } from "../../utils/marketHours"

let timer: ReturnType<typeof setTimeout> | null = null
let running = false
/** Needs the user: asking again by itself would send approvals to the phone. */
let blocked = false
let nextAt = 0

const isShown = () => baseMode.peek() === "portfolio"

const schedule = () => {
    if (timer) clearTimeout(timer)
    timer = null
    if (!isShown() || running || blocked) return
    timer = setTimeout(load, Math.max(PORTFOLIO_SETTLE_MS, nextAt - Date.now()))
}

const load = async () => {
    if (running) return
    running = true
    setPortfolioStatus("loading")
    try {
        setPortfolio(await getPortfolio(() => setPortfolioStatus("verify")))
        setPortfolioStatus("ready")
        nextAt = Date.now() + PORTFOLIO_REFRESH_MS[getMarketSession()]
    } catch (error) {
        const kind = error instanceof WebullError ? error.kind : "failed"
        console.error("Webull:", error instanceof WebullError ? error.message : "unexpected error")
        setPortfolioStatus(kind)
        blocked = kind !== "failed"
        nextAt = Date.now() + PORTFOLIO_RETRY_MS
    } finally {
        running = false
        schedule()
    }
}

/** Asked by the user, so it may request an approval again. */
export const refreshPortfolio = () => {
    blocked = false
    nextAt = 0
    if (!running) void load()
}

// nothing is requested until the portfolio is on the island
baseMode.subscribe(schedule)
