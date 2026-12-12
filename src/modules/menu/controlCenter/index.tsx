import Wp from "gi://AstalWp"
import { createState } from "ags"
import type { Accessor } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { Spinner } from "../../../components/spinner"
import { IconButton } from "../../../components/iconButton"
import { TRANSITION_MS } from "../../../constans"
import { nextProfile, refreshProfile, switchingProfile } from "../../../service/asus"
import { lock, screenshot, toggleRecording } from "../../../service/session"
import { outputInfo } from "../../../service/audio"
import { switchingBluetooth, toggleBluetooth } from "../../../service/bluetooth"
import { setWifiEnabled, switchingWifi } from "../../../service/wifi"
import { bluetoothState } from "../../../state/island/actions/bluetooth"
import { doNotDisturb, setDoNotDisturb } from "../../../state/island/actions/notifications"
import { setPersistentMode } from "../../../state/island/actions/persistentMode"
import { profile } from "../../../state/island/actions/profile"
import { micMuted } from "../../../state/island/actions/volumen"
import { wifiState } from "../../../state/island/actions/wifi"
import { menuPage, setMenuPage } from "../../../state/island/store"
import { Battery } from "../../battery"
import { BluetoothPage } from "../../bluetooth"
import { BrightnessSlider } from "../../brightness"
import { AudioPage, VolumeSlider } from "../../volumen"
import { WifiPage } from "../../wifi"

const PROFILE_ICONS: Readonly<Record<string, string>> = {
    Quiet: "power-profile-power-saver-symbolic",
    Balanced: "power-profile-balanced-symbolic",
    Performance: "power-profile-performance-symbolic",
}

const IDLE = createState(false)[0]
const NO_OUTPUT = createState("Unavailable")[0]

interface TileProps {
    title: string
    subtitle: Accessor<string>
    iconName: Accessor<string> | string
    active: Accessor<boolean>
    onClicked: () => void
    onMore?: () => void
    visible?: Accessor<boolean> | boolean
    busy?: Accessor<boolean>
}

const Tile = ({ title, subtitle, iconName, active, onClicked, onMore, visible = true, busy = IDLE }: TileProps) => (
    <box class={active((on) => (on ? "tile active" : "tile"))} visible={visible} hexpand>
        <button class="tile-main" hexpand onClicked={onClicked}>
            <box spacing={10}>
                <box widthRequest={18} valign={Gtk.Align.CENTER}>
                    <image iconName={iconName} pixelSize={18} visible={busy((on) => !on)} />
                    <Spinner size={18} visible={busy} />
                </box>
                <box orientation={Gtk.Orientation.VERTICAL} valign={Gtk.Align.CENTER}>
                    <label class="tile-title" label={title} halign={Gtk.Align.START} />
                    <label
                        class="tile-subtitle"
                        label={subtitle}
                        halign={Gtk.Align.START}
                        ellipsize={Pango.EllipsizeMode.END}
                        maxWidthChars={11}
                    />
                </box>
            </box>
        </button>
        <button class="tile-more" visible={onMore !== undefined} tooltipText="More" onClicked={() => onMore?.()}>
            <image iconName="go-next-symbolic" pixelSize={14} />
        </button>
    </box>
)

const onOff = (on: boolean) => (on ? "On" : "Off")

const Tiles = () => {
    const audio = Wp.get_default()?.audio
    // always the same object: it follows whichever output is the default
    const speaker = audio?.defaultSpeaker
    const output = speaker ? outputInfo(speaker) : null

    return (
        <box orientation={Gtk.Orientation.VERTICAL} spacing={8}>
            <box spacing={8} homogeneous>
                <Tile
                    title="Wi-Fi"
                    subtitle={wifiState((w) => (w?.enabled ? w.ssid ?? "Not connected" : "Off"))}
                    iconName={wifiState((w) => w?.iconName ?? "network-wireless-offline-symbolic")}
                    active={wifiState((w) => w?.enabled ?? false)}
                    busy={switchingWifi}
                    onClicked={() => setWifiEnabled(!wifiState.peek()?.enabled)}
                    onMore={() => setMenuPage("wifi")}
                />
                <Tile
                    title="Bluetooth"
                    subtitle={bluetoothState((bt) => (bt ? bt.connected ?? onOff(bt.enabled) : "Unavailable"))}
                    iconName={bluetoothState((bt) => (bt?.enabled ? "bluetooth-active-symbolic" : "bluetooth-disabled-symbolic"))}
                    active={bluetoothState((bt) => bt?.enabled ?? false)}
                    busy={switchingBluetooth}
                    onClicked={toggleBluetooth}
                    onMore={() => setMenuPage("bluetooth")}
                />
            </box>
            <box spacing={8} homogeneous>
                <Tile
                    title="Do not disturb"
                    subtitle={doNotDisturb(onOff)}
                    iconName={doNotDisturb((on) => (on ? "notifications-disabled-symbolic" : "preferences-system-notifications-symbolic"))}
                    active={doNotDisturb}
                    onClicked={() => setDoNotDisturb((on) => !on)}
                />
                <Tile
                    title="Microphone"
                    subtitle={micMuted((off) => (off ? "Muted" : "On"))}
                    iconName={micMuted((off) => (off ? "microphone-disabled-symbolic" : "audio-input-microphone-symbolic"))}
                    active={micMuted((off) => !off)}
                    onClicked={() => {
                        const mic = audio?.defaultMicrophone
                        if (mic) mic.mute = !mic.mute
                    }}
                />
            </box>
            <box spacing={8} homogeneous>
                <Tile
                    title="Sound output"
                    subtitle={output ? output((o) => o.name) : NO_OUTPUT}
                    iconName={output ? output((o) => o.iconName) : "audio-volume-muted-symbolic"}
                    active={IDLE}
                    onClicked={() => setMenuPage("audio")}
                    onMore={() => setMenuPage("audio")}
                />
                <Tile
                    title="Power mode"
                    subtitle={profile((name) => name ?? "")}
                    iconName={profile((name) => PROFILE_ICONS[name ?? ""] ?? "power-profile-balanced-symbolic")}
                    active={profile((name) => name === "Performance")}
                    visible={profile((name) => name !== null)}
                    busy={switchingProfile}
                    onClicked={nextProfile}
                />
            </box>
        </box>
    )
}

const Footer = () => (
    <box spacing={6}>
        <Battery />
        <box hexpand />
        <IconButton iconName="camera-photo-symbolic" tooltip="Screenshot" onClicked={screenshot} />
        <IconButton iconName="media-record-symbolic" tooltip="Start or stop recording" onClicked={toggleRecording} />
        <IconButton iconName="system-lock-screen-symbolic" tooltip="Lock" onClicked={lock} />
        <IconButton iconName="system-shutdown-symbolic" tooltip="Power" onClicked={() => setPersistentMode("power")} />
    </box>
)

const MainPage = () => (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={14} $={(self) => self.connect("map", refreshProfile)}>
        <Tiles />
        <box orientation={Gtk.Orientation.VERTICAL} spacing={8}>
            <VolumeSlider />
            <BrightnessSlider />
        </box>
        <Footer />
    </box>
)

/** Expanded view: everything that can be controlled. */
export const ControlCenter = () => (
    <box class="panel" widthRequest={360}>
        <Gtk.Stack
            hexpand
            hhomogeneous={false}
            vhomogeneous={false}
            interpolateSize
            transitionType={Gtk.StackTransitionType.CROSSFADE}
            transitionDuration={TRANSITION_MS}
            visibleChildName={menuPage}
        >
            <box $type="named" name="main"><MainPage /></box>
            <box $type="named" name="wifi"><WifiPage /></box>
            <box $type="named" name="bluetooth"><BluetoothPage /></box>
            <box $type="named" name="audio"><AudioPage /></box>
        </Gtk.Stack>
    </box>
)
