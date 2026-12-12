import type Bluetooth from "gi://AstalBluetooth"
import type { Accessor } from "ags"
import { createBinding, createComputed, createState, For } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { IconButton } from "../../components/iconButton"
import { Loading } from "../../components/loading"
import { PageHeader } from "../../components/pageHeader"
import { Spinner } from "../../components/spinner"
import {
    bluetooth,
    discovering,
    forgetDevice,
    setBluetoothEnabled,
    startDiscovery,
    stopDiscovery,
    switchingBluetooth,
    toggleDevice,
} from "../../service/bluetooth"
import { bluetoothState } from "../../state/island/actions/bluetooth"

const MAX_HEIGHT = 300

const Device = ({ device }: { device: Bluetooth.Device }) => {
    const connected = createBinding(device, "connected")
    const paired = createBinding(device, "paired")
    const battery = createBinding(device, "batteryPercentage")
    const [busy, setBusy] = createState("")
    const [failed, setFailed] = createState(false)

    const status = createComputed(() => {
        if (busy()) return busy()
        if (failed()) return "Failed"
        if (!connected()) return ""
        // BlueZ uses -1 when the device does not report it
        return battery() > 0 ? `${Math.round(battery() * 100)}%` : "Connected"
    })

    const toggle = async () => {
        if (busy.peek()) return
        setFailed(false)
        if (device.connected) setBusy("Disconnecting")
        else setBusy(device.paired ? "Connecting" : "Pairing")
        try {
            await toggleDevice(device)
        } catch (error) {
            console.error("Bluetooth:", error)
            setFailed(true)
        }
        setBusy("")
    }

    return (
        <box spacing={4}>
            <button class={connected((on) => (on ? "row active" : "row"))} hexpand onClicked={toggle}>
                <box spacing={10}>
                    <image iconName={createBinding(device, "icon")((icon) => icon || "bluetooth-symbolic")} pixelSize={16} />
                    <label
                        label={createBinding(device, "alias")}
                        hexpand
                        halign={Gtk.Align.START}
                        ellipsize={Pango.EllipsizeMode.END}
                        maxWidthChars={20}
                    />
                    <label class="dim small" label={status} />
                    <Spinner visible={busy((text) => text !== "")} />
                </box>
            </button>
            <box visible={paired} valign={Gtk.Align.CENTER}>
                <IconButton iconName="user-trash-symbolic" tooltip="Forget" size={14} onClicked={() => forgetDevice(device)} />
            </box>
        </box>
    )
}

const Section = ({ title, devices }: { title: string; devices: Accessor<Bluetooth.Device[]> }) => (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={4} visible={devices((items) => items.length > 0)}>
        <label class="dim small section" label={title} halign={Gtk.Align.START} />
        <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
            <For each={devices}>{(device) => <Device device={device} />}</For>
        </box>
    </box>
)

export const BluetoothPage = () => {
    const devices = createBinding(bluetooth, "devices")
    const enabled = bluetoothState((state) => state?.enabled ?? false)

    // a device changes section when it is paired or connected, so watch all of them
    const [revision, setRevision] = createState(0)
    const bump = () => setRevision((n) => n + 1)
    const watched = new WeakSet<Bluetooth.Device>()
    const watch = () =>
        devices.peek().forEach((device) => {
            if (watched.has(device)) return
            watched.add(device)
            device.connect("notify::paired", bump)
            device.connect("notify::connected", bump)
            device.connect("notify::name", bump)
        })
    devices.subscribe(watch)
    watch()

    const visible = createComputed(() => {
        revision()
        return enabled() ? devices() : []
    })
    const paired = visible((list) => list.filter((device) => device.paired || device.connected))
    // without a name it is only a number, nothing anybody wants to pick
    const nearby = visible((list) => list.filter((device) => !device.paired && !device.connected && device.name))
    const isEmpty = createComputed(() => paired().length + nearby().length === 0)

    return (
        <box
            orientation={Gtk.Orientation.VERTICAL}
            spacing={10}
            $={(self) => {
                self.connect("map", startDiscovery)
                self.connect("unmap", stopDiscovery)
                enabled.subscribe(() => {
                    if (enabled.peek() && self.get_mapped()) startDiscovery()
                })
            }}
        >
            <PageHeader title="Bluetooth">
                <box spacing={8}>
                    <Spinner visible={createComputed(() => switchingBluetooth() || (discovering() && !isEmpty()))} />
                    <box visible={createComputed(() => enabled() && !discovering() && !switchingBluetooth())}>
                        <IconButton iconName="view-refresh-symbolic" tooltip="Search again" size={14} onClicked={startDiscovery} />
                    </box>
                    <switch
                        valign={Gtk.Align.CENTER}
                        active={enabled}
                        sensitive={createComputed(() => bluetoothState() !== null && !switchingBluetooth())}
                        onNotifyActive={({ active }) => {
                            if (active !== enabled.peek()) setBluetoothEnabled(active)
                        }}
                    />
                </box>
            </PageHeader>
            <label class="dim empty" visible={bluetoothState((state) => state === null)} label="Bluetooth service is not running" />
            <label
                class="dim empty"
                visible={createComputed(() => bluetoothState() !== null && !enabled() && !switchingBluetooth())}
                label="Bluetooth is off"
            />
            <Loading label="Turning on" visible={createComputed(() => switchingBluetooth() && !enabled())} />
            <Loading label="Searching for devices" visible={createComputed(() => enabled() && isEmpty() && discovering())} />
            <label
                class="dim empty"
                visible={createComputed(() => enabled() && isEmpty() && !discovering())}
                label="No devices found"
            />
            <scrolledwindow
                visible={isEmpty((empty) => !empty)}
                hscrollbarPolicy={Gtk.PolicyType.NEVER}
                propagateNaturalHeight
                maxContentHeight={MAX_HEIGHT}
            >
                <box orientation={Gtk.Orientation.VERTICAL} spacing={10}>
                    <Section title="My devices" devices={paired} />
                    <Section title="Nearby" devices={nearby} />
                </box>
            </scrolledwindow>
        </box>
    )
}
