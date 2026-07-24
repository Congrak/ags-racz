import { With } from "ags"
import { Gtk } from "ags/gtk4"
import { wifiState } from "../../../state/island/actions/wifi"
import { bluetoothState } from "../../../state/island/actions/bluetooth"
import { volume } from "../../../state/island/actions/volumen"
import { CircularProgress } from "../../../components/circularProgress"
import { brightness } from "../../../state/island/actions/brightness"


export const IdleMenu = () => {
    return (
        <box orientation={Gtk.Orientation.HORIZONTAL} class="menu-idle">
            <box orientation={Gtk.Orientation.HORIZONTAL} class="menu-idle-icons">
                <With value={wifiState}>
                    {(wifi) => (
                        <image
                            iconName={wifi?.enabled ? "network-wireless-symbolic" : "network-wireless-disabled-symbolic"}
                            pixelSize={16}
                        />
                    )}
                </With>
                <With value={bluetoothState}>
                    {(bt) => (
                        <image
                            iconName={bt?.enabled ? "bluetooth-active-symbolic" : "bluetooth-disabled-symbolic"}
                            pixelSize={16}
                        />
                    )}
                </With>
            </box>

            <box orientation={Gtk.Orientation.HORIZONTAL} class="menu-idle-rings">
                <box orientation={Gtk.Orientation.HORIZONTAL} class="menu-ring-item">
                    <With value={volume}>
                        {(v) => <CircularProgress value={Math.round(v * 100)} />}
                    </With>
                </box>

                <box orientation={Gtk.Orientation.HORIZONTAL} class="menu-ring-item">
                    <With value={brightness}>
                        {(b) => <CircularProgress value={b} />}
                    </With>

                </box>
            </box>
        </box>
    )
}