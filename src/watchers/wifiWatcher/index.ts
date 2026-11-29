import GObject from "gi://GObject"
import type NM from "gi://NM"
import { client, getDevice, getWifiInfo } from "../../service/wifi"
import { setWifiState } from "../../state/island/actions/wifi"

// Not object.disconnect(): on a NetworkManager device that turns off the Wi-Fi.
const disconnect = (object: GObject.Object | null, id: number) => {
    if (object && id) GObject.signal_handler_disconnect(object, id)
}

let last = ""
let device: NM.DeviceWifi | null = null
let deviceHandler = 0
let ap: NM.AccessPoint | null = null
let apHandler = 0

const update = () => {
    const info = getWifiInfo()
    const key = JSON.stringify(info)
    if (key === last) return
    last = key
    setWifiState(info)
}

const watchAccessPoint = () => {
    disconnect(ap, apHandler)
    ap = device?.get_active_access_point() ?? null
    apHandler = ap?.connect("notify::strength", update) ?? 0
    update()
}

const watchDevice = () => {
    disconnect(device, deviceHandler)
    device = getDevice()
    deviceHandler = device?.connect("notify::active-access-point", watchAccessPoint) ?? 0
    watchAccessPoint()
}

const start = () => {
    const nm = client.peek()
    if (!nm) return
    nm.connect("notify::wireless-enabled", update)
    nm.connect("device-added", watchDevice)
    nm.connect("device-removed", watchDevice)
    watchDevice()
}

client.subscribe(start)
start()
