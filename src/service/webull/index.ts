import Gio from "gi://Gio"
import GLib from "gi://GLib"
import { VERIFY_TIMEOUT_MS } from "../../constans"
import type { Portfolio, PortfolioPosition } from "../../globalTypes"
import { getTime } from "../../utils/getTIme"
import { readText } from "../../utils/readFile"

/** Kept out of the repository: { "accountId": "..." } */
const CONFIG_PATH = `${GLib.get_user_config_dir()}/ags-racz/portfolio.json`

// the session that starts the island may not have ~/go/bin in its PATH
const CLI = GLib.find_program_in_path("webull") ?? `${GLib.get_home_dir()}/go/bin/webull`

/** The only things this service can ask for. It cannot trade. */
type ReadCommand = "balance" | "positions"

/** What went wrong, without account data, so it is safe to log. */
export class WebullError extends Error {
    constructor(readonly kind: "setup" | "signin" | "failed", message: string) {
        super(message)
    }
}

const getAccountId = (): string => {
    try {
        const { accountId } = JSON.parse(readText(CONFIG_PATH) ?? "{}")
        if (typeof accountId === "string" && accountId) return accountId
    } catch {
        // handled below, like a missing file
    }
    throw new WebullError("setup", `no account in ${CONFIG_PATH}`)
}

const readLine = (stream: Gio.DataInputStream) =>
    new Promise<string | null>((resolve, reject) => {
        stream.read_line_async(GLib.PRIORITY_DEFAULT, null, (_stream, result) => {
            try {
                resolve(stream.read_line_finish_utf8(result)[0])
            } catch (error) {
                reject(error)
            }
        })
    })

const readAll = async (pipe: Gio.InputStream, onLine?: (line: string) => void) => {
    const stream = new Gio.DataInputStream({ baseStream: pipe })
    const lines: string[] = []
    for (let line = await readLine(stream); line !== null; line = await readLine(stream)) {
        lines.push(line)
        onLine?.(line)
    }
    return lines.join("\n")
}

const waitExit = (process: Gio.Subprocess) =>
    new Promise<void>((resolve) => {
        process.wait_async(null, (_process, result) => {
            try {
                process.wait_finish(result)
            } finally {
                resolve()
            }
        })
    })

const query = async (command: ReadCommand, accountId: string, onVerify: () => void): Promise<unknown> => {
    let process: Gio.Subprocess
    try {
        process = Gio.Subprocess.new(
            [CLI, "account", command, "--account-id", accountId],
            Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE,
        )
    } catch {
        throw new WebullError("setup", "the webull command was not found")
    }

    let verifying = false
    const timer = setTimeout(() => process.force_exit(), VERIFY_TIMEOUT_MS)
    try {
        const [output] = await Promise.all([
            readAll(process.get_stdout_pipe()!),
            readAll(process.get_stderr_pipe()!, (line) => {
                if (verifying || !/2FA|verification/i.test(line)) return
                verifying = true
                onVerify()
            }),
            waitExit(process),
        ])
        if (!process.get_successful()) {
            throw new WebullError(verifying ? "signin" : "failed", `webull ${command} did not finish`)
        }
        try {
            return JSON.parse(output)
        } catch {
            throw new WebullError("failed", `webull ${command} returned something unexpected`)
        }
    } finally {
        clearTimeout(timer)
    }
}

const num = (value: unknown, name: string): number => {
    const result = typeof value === "string" && value !== "" ? Number(value) : value
    if (typeof result !== "number" || !Number.isFinite(result)) {
        throw new WebullError("failed", `webull returned no valid ${name}`)
    }
    return result
}

/** Change against what it was worth before that change. */
const ratio = (change: number, now: number) => (now - change > 0 ? change / (now - change) : 0)

const toPosition = (raw: any): PortfolioPosition => ({
    id: String(raw.position_id),
    symbol: String(raw.symbol),
    currency: String(raw.currency),
    quantity: num(raw.quantity, "quantity"),
    value: num(raw.market_value, "market_value"),
    totalRatio: num(raw.unrealized_profit_loss_rate, "unrealized_profit_loss_rate"),
})

/** `onVerify` runs when Webull waits for an approval in its phone app. */
export const getPortfolio = async (onVerify: () => void): Promise<Portfolio> => {
    const accountId = getAccountId()
    // one after the other, so there is never more than one approval pending
    const balance = (await query("balance", accountId, onVerify)) as any
    const positions = await query("positions", accountId, onVerify)
    if (!balance || !Array.isArray(positions)) throw new WebullError("failed", "webull returned something unexpected")

    const marketValue = num(balance.total_market_value, "total_market_value")
    const dayChange = num(balance.total_day_profit_loss, "total_day_profit_loss")
    const totalChange = num(balance.total_unrealized_profit_loss, "total_unrealized_profit_loss")

    return {
        currency: String(balance.total_asset_currency),
        total: num(balance.total_net_liquidation_value, "total_net_liquidation_value"),
        cash: num(balance.total_cash_balance, "total_cash_balance"),
        dayChange,
        dayRatio: ratio(dayChange, marketValue),
        totalChange,
        totalRatio: ratio(totalChange, marketValue),
        positions: positions.map(toPosition).sort((a, b) => b.value - a.value),
        updatedAt: getTime(),
    }
}
