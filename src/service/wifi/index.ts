import GLib from "gi://GLib"
import GObject from "gi://GObject"
import NM from "gi://NM"
import { createState } from "ags"
import type { WifiInfo, WifiNetwork } from "../../globalTypes"
import { wifiState } from "../../state/island/actions/wifi"
import { waitFor } from "../../utils/waitFor"

// libnm is used instead of AstalNetwork: after a scan, that library keeps
// access points that no longer exist, and reading one can crash the island.

// values of NM.80211ApSecurityFlags and NM.80211ApFlags
const KEY_MGMT_PSK = 0x100
const KEY_MGMT_802_1X = 0x200
const KEY_MGMT_SAE = 0x400
const AP_PRIVACY = 0x1

const SCAN_LIMIT_MS = 10_000
const SWITCH_LIMIT_MS = 8_000

const DBUS_PATH = "/org/freedesktop/NetworkManager"
const DBUS_NAME = "org.freedesktop.NetworkManager"

const [client, setClient] = createState<NM.Client | null>(null)
export { client }

NM.Client.new_async(null, (_source, result) => {
    try {
        setClient(NM.Client.new_finish(result))
    } catch (error) {
        console.error("NetworkManager is not available:", error)
    }
})

export const getDevice = (): NM.DeviceWifi | null => {
    const devices = client.peek()?.get_devices() ?? []
    return devices.find((device): device is NM.DeviceWifi => device instanceof NM.DeviceWifi) ?? null
}

const ssidOf = (ap: NM.AccessPoint): string => {
    const data = ap.get_ssid()?.get_data()
    return data ? NM.utils_ssid_to_utf8(data) ?? "" : ""
}

const signalIcon = (strength: number): string => {
    if (strength >= 80) return "network-wireless-signal-excellent-symbolic"
    if (strength >= 55) return "network-wireless-signal-good-symbolic"
    if (strength >= 30) return "network-wireless-signal-ok-symbolic"
    return "network-wireless-signal-weak-symbolic"
}

const keyFlags = (ap: NM.AccessPoint): number => ap.get_rsn_flags() | ap.get_wpa_flags()

const isSecured = (ap: NM.AccessPoint): boolean =>
    keyFlags(ap) !== 0 || Boolean(ap.get_flags() & AP_PRIVACY)

/** Open, or protected by a plain password. Company networks are neither. */
export const canJoin = ({ ap, secured }: WifiNetwork): boolean =>
    !secured || (Boolean(keyFlags(ap) & (KEY_MGMT_PSK | KEY_MGMT_SAE)) && !(keyFlags(ap) & KEY_MGMT_802_1X))

/** Saved networks by SSID. (NM's filter_connections crashes when used from gjs.) */
const getSaved = (): Map<string, NM.RemoteConnection> => {
    const saved = new Map<string, NM.RemoteConnection>()
    for (const connection of client.peek()?.get_connections() ?? []) {
        const data = connection.get_setting_wireless()?.get_ssid()?.get_data()
        const ssid = data ? NM.utils_ssid_to_utf8(data) : null
        if (ssid) saved.set(ssid, connection)
    }
    return saved
}

export const getWifiInfo = (): WifiInfo | null => {
    const device = getDevice()
    const nm = client.peek()
    if (!device || !nm) return null

    const enabled = nm.wirelessEnabled
    const ap = device.get_active_access_point()
    const disconnectedIcon = enabled ? "network-wireless-offline-symbolic" : "network-wireless-disabled-symbolic"
    return {
        enabled,
        ssid: ap ? ssidOf(ap) || null : null,
        iconName: ap ? signalIcon(ap.get_strength()) : disconnectedIcon,
    }
}

/** One entry per SSID (the strongest access point), connected one first. */
export const getNetworks = (): WifiNetwork[] => {
    const device = getDevice()
    if (!device || !client.peek()?.wirelessEnabled) return []

    const activeAp = device.get_active_access_point()
    const activeSsid = activeAp ? ssidOf(activeAp) : null
    const saved = getSaved()
    const bySsid = new Map<string, WifiNetwork>()

    for (const ap of device.get_access_points()) {
        const ssid = ssidOf(ap)
        const strength = ap.get_strength()
        if (!ssid || (bySsid.get(ssid)?.strength ?? -1) >= strength) continue

        bySsid.set(ssid, {
            ssid,
            strength,
            iconName: signalIcon(strength),
            active: ssid === activeSsid,
            known: saved.has(ssid),
            secured: isSecured(ap),
            ap,
        })
    }

    return [...bySsid.values()].sort(
        (a, b) => Number(b.active) - Number(a.active) || b.strength - a.strength,
    )
}

export const [scanning, setScanning] = createState(false)
export const [switchingWifi, setSwitchingWifi] = createState(false)

const requestScan = (device: NM.DeviceWifi) =>
    new Promise<void>((resolve, reject) => {
        device.request_scan_async(null, (_source, result) => {
            try {
                device.request_scan_finish(result)
                resolve()
            } catch (error) {
                reject(error)
            }
        })
    })

/** The request ends at once; the scan is over when "last-scan" changes. */
const waitForScan = (device: NM.DeviceWifi) =>
    new Promise<void>((resolve) => {
        const finish = () => {
            clearTimeout(timeout)
            GObject.signal_handler_disconnect(device, handler)
            resolve()
        }
        const timeout = setTimeout(finish, SCAN_LIMIT_MS)
        const handler = device.connect("notify::last-scan", finish)
    })

export const scan = async () => {
    const device = getDevice()
    if (!device || scanning.peek()) return

    setScanning(true)
    try {
        const finished = waitForScan(device)
        await requestScan(device)
        await finished
    } catch {
        // NetworkManager refuses scans that are too close together
    } finally {
        setScanning(false)
    }
}

export const setWifiEnabled = async (enabled: boolean) => {
    if (switchingWifi.peek()) return
    setSwitchingWifi(true)
    writeWifiEnabled(enabled)
    await waitFor(wifiState, (wifi) => wifi?.enabled === enabled, SWITCH_LIMIT_MS)
    setSwitchingWifi(false)
}

const writeWifiEnabled = (enabled: boolean) => {
    const nm = client.peek()
    nm?.dbus_set_property(
        DBUS_PATH, DBUS_NAME, "WirelessEnabled", GLib.Variant.new_boolean(enabled), -1, null,
        (_source, result) => {
            try {
                nm.dbus_set_property_finish(result)
            } catch (error) {
                console.error("Wi-Fi:", error)
            }
        },
    )
}

const newConnection = (ap: NM.AccessPoint, password: string | null): NM.Connection => {
    const connection = NM.SimpleConnection.new()
    if (password === null) return connection

    const onlySae = !(keyFlags(ap) & KEY_MGMT_PSK)
    connection.add_setting(new NM.SettingWirelessSecurity({
        keyMgmt: onlySae ? "sae" : "wpa-psk",
        psk: password,
    }))
    return connection
}

const activate = (nm: NM.Client, device: NM.DeviceWifi, ap: NM.AccessPoint, password: string | null) =>
    new Promise<{ active: NM.ActiveConnection; isNew: boolean }>((resolve, reject) => {
        const saved = getSaved().get(ssidOf(ap))
        const path = ap.get_path()

        if (saved) {
            nm.activate_connection_async(saved, device, path, null, (_source, result) => {
                try {
                    resolve({ active: nm.activate_connection_finish(result), isNew: false })
                } catch (error) {
                    reject(error)
                }
            })
            return
        }

        nm.add_and_activate_connection_async(newConnection(ap, password), device, path, null, (_source, result) => {
            try {
                resolve({ active: nm.add_and_activate_connection_finish(result), isNew: true })
            } catch (error) {
                reject(error)
            }
        })
    })

const waitUntilConnected = (active: NM.ActiveConnection) =>
    new Promise<void>((resolve, reject) => {
        let handler = 0
        const check = () => {
            const state = active.get_state()
            const connected = state === NM.ActiveConnectionState.ACTIVATED
            const failed = state === NM.ActiveConnectionState.DEACTIVATED
            if (!connected && !failed) return

            if (handler) GObject.signal_handler_disconnect(active, handler)
            handler = 0
            if (connected) resolve()
            else reject(new Error("could not connect, the password may be wrong"))
        }
        handler = active.connect("notify::state", check)
        check()
    })

/** Resolves when the connection is really up. */
export const connectTo = async (ssid: string, password: string | null) => {
    const nm = client.peek()
    const device = getDevice()
    // found again now: the one in the list may be gone
    const ap = getNetworks().find((item) => item.ssid === ssid)?.ap
    if (!nm || !device || !ap) throw new Error("the network is not available")

    const { active, isNew } = await activate(nm, device, ap, password)
    // taken now: a failed connection loses it
    const profile = active.get_connection()
    try {
        await waitUntilConnected(active)
    } catch (error) {
        // do not leave a saved network with a wrong password
        if (isNew) profile?.delete_async(null, null)
        throw error
    }
}
