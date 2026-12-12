import type Bluetooth from "gi://AstalBluetooth"
import type { DeviceInfo } from "../../globalTypes"
import { bluetooth } from "../../service/bluetooth"
import { setBluetoothState } from "../../state/island/actions/bluetooth"
import { device as shownDevice, setDevice, showDevice } from "../../state/island/actions/device"
import { isReady } from "../../utils/startup"

/** A failed attempt also counts as connected for an instant. */
const SETTLE_MS = 700

interface Watched {
    readonly handlers: readonly number[]
    announced: boolean
    timeout: ReturnType<typeof setTimeout> | null
}

const watched = new Map<Bluetooth.Device, Watched>()

const iconOf = (device: Bluetooth.Device) => (device.icon ? `${device.icon}-symbolic` : "bluetooth-symbolic")

const infoOf = (device: Bluetooth.Device): DeviceInfo => ({
    // what Apple adds to the name says nothing here
    name: (device.alias || device.name || "Bluetooth device").replace(/ - Find My$/, ""),
    iconName: iconOf(device),
    connected: device.connected,
    // BlueZ uses -1 when the device does not report it
    battery: device.batteryPercentage > 0 ? Math.round(device.batteryPercentage * 100) : null,
})

const update = () => {
    if (!bluetooth.adapter) return setBluetoothState(null)

    const connected = bluetooth.get_devices().find((device) => device.connected)
    setBluetoothState({
        enabled: bluetooth.isPowered,
        connected: connected?.alias ?? null,
        iconName: connected ? iconOf(connected) : "bluetooth-symbolic",
    })
}

const announce = (device: Bluetooth.Device) => {
    const state = watched.get(device)
    if (!state) return
    if (state.timeout) clearTimeout(state.timeout)
    state.timeout = setTimeout(() => {
        state.timeout = null
        if (state.announced === device.connected) return
        state.announced = device.connected
        if (isReady()) showDevice(infoOf(device))
    }, SETTLE_MS)
}

/** The battery is only known a moment after connecting. */
const updateBattery = (device: Bluetooth.Device) => {
    const info = infoOf(device)
    if (info.connected && shownDevice.peek().name === info.name) setDevice(info)
}

const watchDevice = (device: Bluetooth.Device) => {
    if (watched.has(device)) return
    const handlers = [
        device.connect("notify::connected", () => {
            update()
            announce(device)
        }),
        device.connect("notify::battery-percentage", () => updateBattery(device)),
    ]
    watched.set(device, { handlers, announced: device.connected, timeout: null })
}

bluetooth.connect("notify::is-powered", update)
bluetooth.connect("notify::adapter", update)
bluetooth.connect("device-added", (_bluetooth, device) => {
    watchDevice(device)
    update()
})
bluetooth.connect("device-removed", (_bluetooth, device) => {
    const state = watched.get(device)
    state?.handlers.forEach((id) => device.disconnect(id))
    if (state?.timeout) clearTimeout(state.timeout)
    watched.delete(device)
    update()
})

bluetooth.get_devices().forEach(watchDevice)
update()
