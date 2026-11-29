import { createComputed, createState, For } from "ags"
import { Gdk, Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import type { AppEntry } from "../../globalTypes"
import { apps, searchApps } from "../../utils/Apps"
import { launch } from "../../utils/launch"

export const Launcher = () => {
    const [query, setQuery] = createState("")
    const [selected, setSelected] = createState(0)

    const results = createComputed(() => searchApps(apps(), query()))

    const move = (step: number) => {
        const total = results.peek().length
        if (total > 0) setSelected((i) => (i + step + total) % total)
    }

    const launchSelected = () => {
        const app = results.peek()[selected.peek()]
        if (app) launch(app.appInfo)
    }

    const onKey = (_controller: Gtk.EventControllerKey, key: number) => {
        if (key === Gdk.KEY_Down || key === Gdk.KEY_Tab) move(1)
        else if (key === Gdk.KEY_Up || key === Gdk.KEY_ISO_Left_Tab) move(-1)
        else return false
        return true
    }

    const Result = ({ app, index }: { app: AppEntry; index: () => number }) => (
        <button
            class={createComputed(() => (index() === selected() ? "result selected" : "result"))}
            focusable={false}
            onClicked={() => launch(app.appInfo)}
        >
            <box spacing={12}>
                <image
                    pixelSize={28}
                    $={(self) => {
                        const icon = app.appInfo.get_icon()
                        if (icon) self.set_from_gicon(icon)
                        else self.set_from_icon_name("application-x-executable-symbolic")
                    }}
                />
                <label label={app.name} halign={Gtk.Align.START} ellipsize={Pango.EllipsizeMode.END} />
            </box>
        </button>
    )

    return (
        <box class="panel" orientation={Gtk.Orientation.VERTICAL} spacing={10} widthRequest={360}>
            <entry
                class="search"
                primaryIconName="system-search-symbolic"
                placeholderText="Which app do you need?"
                onNotifyText={(self) => {
                    setQuery(self.text)
                    setSelected(0)
                }}
                onActivate={launchSelected}
                $={(self) => {
                    const keys = new Gtk.EventControllerKey()
                    keys.set_propagation_phase(Gtk.PropagationPhase.CAPTURE)
                    keys.connect("key-pressed", onKey)
                    self.add_controller(keys)

                    // every time it opens: empty, and ready to type
                    self.connect("map", () => {
                        self.text = ""
                        setTimeout(() => self.grab_focus(), 50)
                    })
                }}
            />
            <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
                <For each={results} id={(app) => app.id}>
                    {(app, index) => <Result app={app} index={index} />}
                </For>
            </box>
            <label class="dim" label="No apps found" visible={results((list) => list.length === 0)} />
        </box>
    )
}
