import { createComputed } from "ags"
import { battery } from "../../state/island/actions/battery"

/** Icon and percentage; hidden on machines without a battery. */
export const Battery = () => (
    <box
        class={battery((b) => (b && !b.plugged && b.percent <= 20 ? "battery low" : "battery"))}
        spacing={4}
        visible={battery((b) => b !== null)}
    >
        <image iconName={battery((b) => b?.iconName ?? "battery-missing-symbolic")} pixelSize={14} />
        <label label={createComputed(() => `${battery()?.percent ?? 0}%`)} />
    </box>
)
