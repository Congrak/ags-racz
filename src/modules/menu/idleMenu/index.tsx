import { createComputed } from "ags"
import { Gtk } from "ags/gtk4"
import { CircularProgress } from "../../../components/circularProgress"
import { battery } from "../../../state/island/actions/battery"
import { bluetoothState } from "../../../state/island/actions/bluetooth"
import { brightness } from "../../../state/island/actions/brightness"
import { muted, volume, volumeIcon } from "../../../state/island/actions/volumen"
import { wifiState } from "../../../state/island/actions/wifi"

/** Compact view: the state of the machine at a glance. */
export const IdleMenu = () => (
    <box class="compact" spacing={10}>
        <image iconName={wifiState((w) => w?.iconName ?? "network-wireless-offline-symbolic")} pixelSize={16} />
        <image
            iconName={bluetoothState((bt) => (bt?.enabled ? "bluetooth-active-symbolic" : "bluetooth-disabled-symbolic"))}
            pixelSize={16}
            valign={Gtk.Align.CENTER}
        />
        <CircularProgress value={createComputed(() => (muted() ? 0 : volume()))} iconName={volumeIcon} />
        <box visible={brightness((b) => b !== null)}>
            <CircularProgress value={brightness((b) => b ?? 0)} iconName="display-brightness-symbolic" />
        </box>
        <box visible={battery((b) => b !== null)}>
            <CircularProgress
                value={battery((b) => (b?.percent ?? 0) / 100)}
                iconName={battery((b) => b?.iconName ?? "battery-missing-symbolic")}
            />
        </box>
    </box>
)
