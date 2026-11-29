import { createBinding, createComputed, For } from "ags"
import { Gtk } from "ags/gtk4"
import { TOTAL_WORKSPACES } from "../../constans"
import { focusWorkspace, hyprland } from "../../service/hyprland"

export const Workspace = () => {
    const focused = createBinding(hyprland, "focusedWorkspace")
    const focusedId = createComputed(() => focused()?.id ?? 1)

    const ids = createComputed(() => {
        const total = Math.max(TOTAL_WORKSPACES, focusedId())
        return Array.from({ length: total }, (_, i) => i + 1)
    })

    return (
        <box class="compact workspaces" spacing={6}>
            <For each={ids}>
                {(id) => (
                    <button
                        class={focusedId((current) => (current === id ? "dot active" : "dot"))}
                        valign={Gtk.Align.CENTER}
                        tooltipText={`Workspace ${id}`}
                        onClicked={() => focusWorkspace(id)}
                    />
                )}
            </For>
            <label class="clock" label={focusedId(String)} />
        </box>
    )
}
