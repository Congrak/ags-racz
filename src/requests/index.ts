import { stepBrightness } from "../service/brightness/control"
import { doNotDisturb, setDoNotDisturb } from "../state/island/actions/notifications"
import { setAmountsHidden } from "../state/island/actions/portfolio"
import { cycleMode } from "../state/island/actions/cycleMode"
import { collapse, toggleMode } from "../state/island/actions/persistentMode"
import { baseMode, menuPage, pinned, setMenuPage } from "../state/island/store"
import { onClaudeEvent } from "../watchers/claudeWatcher"
import type { MenuPage } from "../globalTypes"

/** Open the control center in one of its pages. */
const togglePage = (page: MenuPage) => () => {
    const isOpen = baseMode.peek() === "menu" && pinned.peek()
    if (isOpen && menuPage.peek() === page) return collapse()
    if (!isOpen) toggleMode("menu")
    setMenuPage(page)
}

/** What `ags request <name>` can do. */
const COMMANDS: Readonly<Record<string, () => void>> = {
    "toggle-launcher": () => toggleMode("launcher"),
    "toggle-menu": () => toggleMode("menu"),
    "toggle-wifi": togglePage("wifi"),
    "toggle-bluetooth": togglePage("bluetooth"),
    "toggle-audio": togglePage("audio"),
    "toggle-media": () => toggleMode("media"),
    "toggle-notifications": () => toggleMode("notifications"),
    "toggle-portfolio": () => toggleMode("portfolio"),
    "toggle-amounts": () => setAmountsHidden((hidden) => !hidden),
    "toggle-claude": () => toggleMode("claude"),
    "toggle-calendar": () => toggleMode("idle"),
    "toggle-power": () => toggleMode("power"),
    "toggle-dnd": () => setDoNotDisturb(!doNotDisturb.peek()),
    "brightness-up": () => stepBrightness(1),
    "brightness-down": () => stepBrightness(-1),
    "cycle-mode-next": () => cycleMode("next"),
    "cycle-mode-prev": () => cycleMode("prev"),
    "close": collapse,
}

export const handleRequest = (request: string[], respond: (response: string) => void) => {
    // from Claude Code, with what happened
    if (request[0] === "claude") {
        onClaudeEvent(request.slice(1))
        return respond("ok")
    }

    const command = COMMANDS[request[0]]
    if (!command) return respond(`unknown command, use one of: ${Object.keys(COMMANDS).join(", ")}`)

    command()
    respond("ok")
}
