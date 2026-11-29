import { createState } from "ags"
import type { Portfolio, PortfolioStatus } from "../../../../globalTypes"

/** Last known values: they stay on screen when a refresh fails. */
export const [portfolio, setPortfolio] = createState<Portfolio | null>(null)
export const [portfolioStatus, setPortfolioStatus] = createState<PortfolioStatus>("loading")

/** Hides every amount, to share or record the screen. */
export const [amountsHidden, setAmountsHidden] = createState(false)
