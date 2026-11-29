import type Bluetooth from "gi://AstalBluetooth"
import { bluetooth } from "../../service/bluetooth"
import { setBluetoothState } from "../../state/island/actions/bluetooth"

const watched = new Map<Bluetooth.Device, number>()

const update = () => {
    if (!bluetooth.adapter) return setBluetoothState(null)

    const connected = bluetooth.get_devices().find((device) => device.connected)
    setBluetoothState({ enabled: bluetooth.isPowered, connected: connected?.alias ?? null })
}

const watchDevice = (device: Bluetooth.Device) => {
    if (watched.has(device)) return
    watched.set(device, device.connect("notify::connected", update))
}

bluetooth.connect("notify::is-powered", update)
bluetooth.connect("notify::adapter", update)
bluetooth.connect("device-added", (_bluetooth, device) => {
    watchDevice(device)
    update()
})
bluetooth.connect("device-removed", (_bluetooth, device) => {
    const handler = watched.get(device)
    if (handler !== undefined) device.disconnect(handler)
    watched.delete(device)
    update()
})

bluetooth.get_devices().forEach(watchDevice)
update()
