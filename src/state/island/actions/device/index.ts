import { createState } from "ags"
import { DEVICE_MS } from "../../../../constans"
import type { DeviceInfo } from "../../../../globalTypes"
import { showTempMode } from "../tempMode"

export const [device, setDevice] = createState<DeviceInfo>({
    name: "",
    iconName: "bluetooth-symbolic",
    connected: false,
    battery: null,
})

export const showDevice = (info: DeviceInfo) => {
    setDevice(info)
    showTempMode("device", DEVICE_MS)
}
