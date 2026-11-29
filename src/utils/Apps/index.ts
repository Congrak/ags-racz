import Gio from "gi://Gio?version=2.0"
import GioUnix from "gi://GioUnix?version=2.0"
import { createState } from "ags"
import { BLACKLISTED_IDS, MAX_LAUNCHER_RESULTS, SYSTEM_ONLY_CATEGORIES } from "../../constans"
import type { AppEntry } from "../../globalTypes"

const isUserApp = (app: Gio.AppInfo): boolean => {
    if (!app.should_show() || BLACKLISTED_IDS.has(app.get_id() ?? "")) return false
    if (!(app instanceof GioUnix.DesktopAppInfo)) return true
    if (app.get_boolean("Terminal")) return false

    const categories = (app.get_categories() ?? "").split(";").filter(Boolean)
    return categories.length === 0 || !categories.every((category) => SYSTEM_ONLY_CATEGORIES.has(category))
}

const loadApps = (): AppEntry[] =>
    Gio.AppInfo.get_all()
        .filter(isUserApp)
        .map((app) => {
            const keywords = app instanceof GioUnix.DesktopAppInfo ? app.get_keywords() ?? [] : []
            return {
                id: app.get_id() ?? app.get_name(),
                name: app.get_name(),
                keywords: [app.get_executable() ?? "", ...keywords].join(" ").toLowerCase(),
                appInfo: app,
            }
        })
        .sort((a, b) => a.name.localeCompare(b.name))

export const [apps, setApps] = createState(loadApps())

// apps installed or removed while the island is running
const monitor = Gio.AppInfoMonitor.get()
monitor.connect("changed", () => setApps(loadApps()))

/** Lower is better; -1 means no match. */
const rank = (app: AppEntry, query: string): number => {
    const name = app.name.toLowerCase()
    if (name.startsWith(query)) return 0
    if (name.split(/[\s-]+/).some((word) => word.startsWith(query))) return 1
    if (name.includes(query)) return 2
    return app.keywords.includes(query) ? 3 : -1
}

export const searchApps = (list: AppEntry[], text: string): AppEntry[] => {
    const query = text.trim().toLowerCase()
    if (!query) return list.slice(0, MAX_LAUNCHER_RESULTS)

    return list
        .map((app) => ({ app, score: rank(app, query) }))
        .filter(({ score }) => score >= 0)
        .sort((a, b) => a.score - b.score)
        .slice(0, MAX_LAUNCHER_RESULTS)
        .map(({ app }) => app)
}
