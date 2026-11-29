import { createState } from "ags"
import { Gtk } from "ags/gtk4"
import { lock, logout, reboot, shutdown, suspend } from "../../service/session"

interface PowerAction {
    readonly name: string
    readonly iconName: string
    readonly run: () => void
    /** Closes everything, so it has to be clicked twice. */
    readonly confirm: boolean
}

const ACTIONS: readonly PowerAction[] = [
    { name: "Lock", iconName: "system-lock-screen-symbolic", run: lock, confirm: false },
    { name: "Sleep", iconName: "weather-clear-night-symbolic", run: suspend, confirm: false },
    { name: "Log out", iconName: "system-log-out-symbolic", run: logout, confirm: true },
    { name: "Restart", iconName: "system-reboot-symbolic", run: reboot, confirm: true },
    { name: "Shut down", iconName: "system-shutdown-symbolic", run: shutdown, confirm: true },
]

export const Power = () => {
    const [pending, setPending] = createState<string | null>(null)

    const onClicked = ({ name, run, confirm }: PowerAction) => {
        if (confirm && pending.peek() !== name) return setPending(name)
        setPending(null)
        run()
    }

    return (
        <box
            class="panel power"
            spacing={10}
            homogeneous
            $={(self) => self.connect("unmap", () => setPending(null))}
        >
            {ACTIONS.map((action) => (
                <button
                    class={pending((name) => (name === action.name ? "power-action danger" : "power-action"))}
                    onClicked={() => onClicked(action)}
                >
                    <box orientation={Gtk.Orientation.VERTICAL} spacing={8} valign={Gtk.Align.CENTER}>
                        <image iconName={action.iconName} pixelSize={22} />
                        <label class="small" label={pending((name) => (name === action.name ? "Sure?" : action.name))} />
                    </box>
                </button>
            ))}
        </box>
    )
}
