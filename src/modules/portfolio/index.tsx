import { createComputed } from "ags"
import { Gtk } from "ags/gtk4"
import { Spinner } from "../../components/spinner"
import { amountsHidden, portfolio, portfolioStatus } from "../../state/island/actions/portfolio"
import { formatMoney, formatPercent, trendClass } from "../../utils/formatMoney"

const PLACEHOLDER = {
    loading: "Portfolio",
    ready: "Portfolio",
    verify: "Approve in Webull",
    signin: "Sign in to Webull",
    setup: "Set up Webull",
    failed: "Portfolio unavailable",
} as const

/** Compact view: what it is worth and how today is going. */
export const PortfolioPill = () => {
    const hasData = portfolio((p) => p !== null)
    const isOld = createComputed(() => hasData() && !["ready", "loading"].includes(portfolioStatus()))

    return (
        <box class="compact portfolio" spacing={10}>
            <Spinner
                visible={createComputed(() =>
                    portfolioStatus() === "verify" || (portfolioStatus() === "loading" && !hasData()),
                )}
            />
            <label label={portfolioStatus((s) => PLACEHOLDER[s])} visible={hasData((has) => !has)} />
            <label
                class="clock"
                visible={hasData}
                label={createComputed(() => {
                    const p = portfolio()
                    return p ? formatMoney(p.total, p.currency, amountsHidden()) : ""
                })}
            />
            <label
                class={portfolio((p) => `clock ${trendClass(p?.dayRatio ?? 0)}`)}
                visible={hasData}
                label={portfolio((p) => formatPercent(p?.dayRatio ?? 0))}
            />
            <box class="unread-dot" valign={Gtk.Align.CENTER} visible={isOld} />
        </box>
    )
}
