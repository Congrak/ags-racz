import Network from "gi://AstalNetwork"
import { setWifiState } from "../../state/island/actions/wifi"

const network = Network.get_default()

const watchWifi = () => {
    const wifi = network.wifi
    if (!wifi) return

    const update = () => {
        setWifiState({
            enabled: wifi.enabled,
            ssid: wifi.ssid ?? null,
        })
    }

    update()
    wifi.connect("notify::ssid", update)
    wifi.connect("notify::enabled", update)
}

network.connect("notify::wifi", watchWifi)
watchWifi()