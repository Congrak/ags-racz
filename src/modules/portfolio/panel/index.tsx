import { createComputed, For } from "ags"
import { Gtk } from "ags/gtk4"
import { IconButton } from "../../../components/iconButton"
import { Loading } from "../../../components/loading"
import { Spinner } from "../../../components/spinner"
import { amountsHidden, portfolio, portfolioStatus, setAmountsHidden } from "../../../state/island/actions/portfolio"
import { formatMoney, formatPercent, formatQuantity, trendClass } from "../../../utils/formatMoney"
import { refreshPortfolio } from "../../../watchers/portfolioWatcher"

const MAX_HEIGHT = 300

const hasData = portfolio((p) => p !== null)
const isBusy = portfolioStatus((s) => s === "loading" || s === "verify")

const MESSAGE = {
    loading: "",
    ready: "",
    verify: "Approve the request in your Webull app",
    signin: "Webull was not approved",
    setup: "Add your account in ~/.config/ags-racz/portfolio.json",
    failed: "Could not reach Webull",
} as const

const Header = () => (
    <box spacing={6}>
        <box orientation={Gtk.Orientation.VERTICAL} hexpand valign={Gtk.Align.CENTER}>
            <label class="title" label="Portfolio" halign={Gtk.Align.START} />
            <label
                class="dim small"
                halign={Gtk.Align.START}
                visible={hasData}
                label={portfolio((p) => `Updated ${p?.updatedAt ?? ""}`)}
            />
        </box>
        <Spinner visible={isBusy} />
        <IconButton
            iconName="view-refresh-symbolic"
            tooltip="Refresh"
            size={14}
            sensitive={isBusy((busy) => !busy)}
            onClicked={refreshPortfolio}
        />
        <IconButton
            iconName={amountsHidden((hidden) => (hidden ? "view-conceal-symbolic" : "view-reveal-symbolic"))}
            tooltip="Hide or show amounts"
            onClicked={() => setAmountsHidden((hidden) => !hidden)}
        />
    </box>
)

interface ChangeProps {
    title: string
    amountKey: "dayChange" | "totalChange"
    ratioKey: "dayRatio" | "totalRatio"
}

const Change = ({ title, amountKey, ratioKey }: ChangeProps) => (
    <box class="card" orientation={Gtk.Orientation.VERTICAL} spacing={2}>
        <label class="dim small" label={title} halign={Gtk.Align.START} />
        <label
            class={portfolio((p) => `clock ${trendClass(p?.[amountKey] ?? 0)}`)}
            halign={Gtk.Align.START}
            label={portfolio((p) => formatPercent(p?.[ratioKey] ?? 0))}
        />
        <label
            class="dim small"
            halign={Gtk.Align.START}
            label={createComputed(() => {
                const p = portfolio()
                return p ? formatMoney(p[amountKey], p.currency, amountsHidden(), true) : ""
            })}
        />
    </box>
)

/** Looks its values up by id, so a refresh updates the row instead of rebuilding it. */
const Position = ({ id }: { id: string }) => {
    const position = portfolio((p) => p?.positions.find((other) => other.id === id) ?? null)

    return (
        <box class="position">
            <box orientation={Gtk.Orientation.VERTICAL} hexpand>
                <label class="title" label={position((p) => p?.symbol ?? "")} halign={Gtk.Align.START} />
                <label
                    class="dim small"
                    halign={Gtk.Align.START}
                    label={createComputed(() => formatQuantity(position()?.quantity ?? 0, amountsHidden()))}
                />
            </box>
            <box orientation={Gtk.Orientation.VERTICAL}>
                <label
                    class="clock"
                    halign={Gtk.Align.END}
                    label={createComputed(() => {
                        const p = position()
                        return p ? formatMoney(p.value, p.currency, amountsHidden()) : ""
                    })}
                />
                <label
                    class={position((p) => `small clock ${trendClass(p?.totalRatio ?? 0)}`)}
                    halign={Gtk.Align.END}
                    label={position((p) => formatPercent(p?.totalRatio ?? 0))}
                />
            </box>
        </box>
    )
}

/** Expanded view. It only reads: there is nothing here that can trade. */
export const PortfolioPanel = () => {
    const ids = portfolio((p) => p?.positions.map(({ id }) => id) ?? [])

    return (
        <box class="panel portfolio" orientation={Gtk.Orientation.VERTICAL} spacing={12} widthRequest={360}>
            <Header />
            <Loading
                label="Loading your portfolio"
                visible={createComputed(() => !hasData() && portfolioStatus() === "loading")}
            />
            <label
                class="dim"
                wrap
                maxWidthChars={40}
                label={portfolioStatus((s) => MESSAGE[s])}
                visible={portfolioStatus((s) => MESSAGE[s] !== "")}
            />
            <button
                class="try-again"
                halign={Gtk.Align.CENTER}
                visible={portfolioStatus((s) => s === "signin" || s === "failed" || s === "setup")}
                onClicked={refreshPortfolio}
            >
                <label label="Try again" />
            </button>
            <box orientation={Gtk.Orientation.VERTICAL} spacing={12} visible={hasData}>
                <box>
                    <label
                        class="huge"
                        hexpand
                        halign={Gtk.Align.START}
                        label={createComputed(() => {
                            const p = portfolio()
                            return p ? formatMoney(p.total, p.currency, amountsHidden()) : ""
                        })}
                    />
                    <label
                        class="dim small"
                        valign={Gtk.Align.END}
                        label={createComputed(() => {
                            const p = portfolio()
                            return p ? `Cash ${formatMoney(p.cash, p.currency, amountsHidden())}` : ""
                        })}
                    />
                </box>
                <box spacing={8} homogeneous>
                    <Change title="Today" amountKey="dayChange" ratioKey="dayRatio" />
                    <Change title="Total, open positions" amountKey="totalChange" ratioKey="totalRatio" />
                </box>
                <label class="dim empty" label="No open positions" visible={ids((list) => list.length === 0)} />
                <scrolledwindow
                    visible={ids((list) => list.length > 0)}
                    hscrollbarPolicy={Gtk.PolicyType.NEVER}
                    propagateNaturalHeight
                    maxContentHeight={MAX_HEIGHT}
                >
                    <box orientation={Gtk.Orientation.VERTICAL}>
                        <For each={ids}>{(id) => <Position id={id} />}</For>
                    </box>
                </scrolledwindow>
            </box>
        </box>
    )
}
