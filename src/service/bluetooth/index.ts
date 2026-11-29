import Bluetooth from "gi://AstalBluetooth"
import Gio from "gi://Gio"
import GLib from "gi://GLib"
import { createState } from "ags"
import { bluetoothState } from "../../state/island/actions/bluetooth"
import { waitFor } from "../../utils/waitFor"

const SCAN_MS = 15_000
const SWITCH_LIMIT_MS = 8_000
const PAIR_LIMIT_MS = 40_000
const BLUEZ = "org.bluez"

export const bluetooth = Bluetooth.get_default()

export const [discovering, setDiscovering] = createState(false)
export const [switchingBluetooth, setSwitchingBluetooth] = createState(false)

export const setBluetoothEnabled = async (enabled: boolean) => {
    const { adapter } = bluetooth
    if (!adapter || switchingBluetooth.peek()) return

    setSwitchingBluetooth(true)
    if (!enabled) stopDiscovery()
    adapter.powered = enabled
    await waitFor(bluetoothState, (state) => state?.enabled === enabled, SWITCH_LIMIT_MS)
    setSwitchingBluetooth(false)
}

export const toggleBluetooth = () => setBluetoothEnabled(!bluetooth.isPowered)

let scanTimeout: ReturnType<typeof setTimeout> | null = null

export const stopDiscovery = () => {
    if (scanTimeout) clearTimeout(scanTimeout)
    scanTimeout = null
    if (!discovering.peek()) return

    setDiscovering(false)
    try {
        bluetooth.adapter?.stop_discovery()
    } catch (error) {
        console.error("Bluetooth:", error)
    }
}

export const startDiscovery = () => {
    const { adapter } = bluetooth
    if (!adapter?.powered || discovering.peek()) return

    try {
        adapter.start_discovery()
        setDiscovering(true)
        // searching uses battery and slows down connected devices
        scanTimeout = setTimeout(stopDiscovery, SCAN_MS)
    } catch (error) {
        console.error("Bluetooth:", error)
    }
}

const call = (path: string, iface: string, method: string, limit = -1) =>
    new Promise<GLib.Variant>((resolve, reject) => {
        Gio.DBus.system.call(
            BLUEZ, path, iface, method, null, null, Gio.DBusCallFlags.NONE, limit, null,
            (connection, result) => {
                try {
                    resolve(connection!.call_finish(result))
                } catch (error) {
                    reject(error)
                }
            },
        )
    })

/** Asks BlueZ where a device is. */
const findPath = async (address: string): Promise<string> => {
    const reply = await call("/", "org.freedesktop.DBus.ObjectManager", "GetManagedObjects")
    const [objects] = reply.recursiveUnpack() as [ Record<string, Record<string, { Address?: string }>>]
    const entry = Object.entries(objects).find(([, ifaces]) => ifaces["org.bluez.Device1"]?.Address === address)
    if (!entry) throw new Error("the device is gone")
    return entry[0]
}

/** Not device.pair(): it reports neither the end nor the errors. */
const pair = async (device: Bluetooth.Device) => {
    await call(await findPath(device.address), "org.bluez.Device1", "Pair", PAIR_LIMIT_MS)
    // lets it connect by itself the next time
    device.trusted = true
}

const connect = (device: Bluetooth.Device) =>
    new Promise<void>((resolve, reject) => {
        device.connect_device((_source: unknown, result: Gio.AsyncResult) => {
            try {
                device.connect_device_finish(result)
                resolve()
            } catch (error) {
                reject(error)
            }
        })
    })

const disconnect = (device: Bluetooth.Device) =>
    new Promise<void>((resolve, reject) => {
        device.disconnect_device((_source: unknown, result: Gio.AsyncResult) => {
            try {
                device.disconnect_device_finish(result)
                resolve()
            } catch (error) {
                reject(error)
            }
        })
    })

/** Connect or disconnect, pairing first when it is a new device. */
export const toggleDevice = async (device: Bluetooth.Device) => {
    if (device.connected) return disconnect(device)
    // a search running at the same time makes connecting fail
    stopDiscovery()
    if (!device.paired) await pair(device)
    await connect(device)
}

export const forgetDevice = (device: Bluetooth.Device) => bluetooth.adapter?.remove_device(device)
