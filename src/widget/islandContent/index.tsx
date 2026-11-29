import { createComputed } from "ags"
import type { Accessor } from "ags"
import { Gtk } from "ags/gtk4"
import { EXPANDABLE_MODES, MODAL_MODES, TRANSITION_MS } from "../../constans"
import { CalendarWeather } from "../../modules/clock/calendarWeather"
import { IdleClock } from "../../modules/clock/idleClock"
import { Launcher } from "../../modules/launcher"
import { Media } from "../../modules/media"
import { MediaManager } from "../../modules/media/mediaManager"
import { ControlCenter } from "../../modules/menu/controlCenter"
import { IdleMenu } from "../../modules/menu/idleMenu"
import { Notifications } from "../../modules/notifications"
import { NotificationList } from "../../modules/notifications/list"
import { Toast } from "../../modules/notifications/toast"
import { Osd } from "../../modules/osd"
import { PortfolioPill } from "../../modules/portfolio"
import { PortfolioPanel } from "../../modules/portfolio/panel"
import { Power } from "../../modules/power"
import { Workspace } from "../../modules/workspace"
import { islandMode } from "../../state/island/selectors"
import { pinned } from "../../state/island/store"
import { restMode } from "../../state/island/actions/persistentMode"

interface IslandContentProps {
    isHovered: Accessor<boolean>
    /** This is the monitor being used. */
    isActive: Accessor<boolean>
}

const VIEWS: Readonly<Record<string, () => JSX.Element>> = {
    "idle": IdleClock,
    "idle-expanded": CalendarWeather,
    "media": Media,
    "media-expanded": MediaManager,
    "menu": IdleMenu,
    "menu-expanded": ControlCenter,
    "notifications": Notifications,
    "notifications-expanded": NotificationList,
    "portfolio": PortfolioPill,
    "portfolio-expanded": PortfolioPanel,
    "workspace": Workspace,
    "osd": Osd,
    "toast": Toast,
    "launcher": Launcher,
    "power": Power,
}

/** The island: one stack, so it can morph from any view to any other. */
export const IslandContent = ({ isHovered, isActive }: IslandContentProps) => {
    const view = createComputed(() => {
        const mode = islandMode()
        const active = isActive()
        if (MODAL_MODES.has(mode) && !active) return restMode()

        const isOpen = isHovered() || (pinned() && active)
        return EXPANDABLE_MODES.has(mode) && isOpen ? `${mode}-expanded` : mode
    })

    const isBig = (name: string) =>
        name.endsWith("-expanded") || name === "toast" || MODAL_MODES.has(name)

    return (
        <box
            class={view((name) => (isBig(name) ? "island expanded" : "island"))}
            overflow={Gtk.Overflow.HIDDEN}
            halign={Gtk.Align.CENTER}
            valign={Gtk.Align.START}
        >
            <Gtk.Stack
                hhomogeneous={false}
                vhomogeneous={false}
                interpolateSize
                transitionType={Gtk.StackTransitionType.CROSSFADE}
                transitionDuration={TRANSITION_MS}
                visibleChildName={view}
            >
                {Object.entries(VIEWS).map(([name, View]) => (
                    <box $type="named" name={name} halign={Gtk.Align.CENTER} valign={Gtk.Align.CENTER}>
                        <View />
                    </box>
                ))}
            </Gtk.Stack>
        </box>
    )
}
