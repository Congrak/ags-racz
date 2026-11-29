import { createComputed, createState, For, onCleanup } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { interval } from "ags/time"
import { IconButton } from "../../components/iconButton"
import { Loading } from "../../components/loading"
import { PageHeader } from "../../components/pageHeader"
import { Spinner } from "../../components/spinner"
import type { WifiNetwork } from "../../globalTypes"
import { canJoin, connectTo, getNetworks, scan, scanning, setWifiEnabled, switchingWifi } from "../../service/wifi"
import { wifiState } from "../../state/island/actions/wifi"
import { passwordFor, setPasswordFor } from "../../state/island/store"

const REFRESH_MS = 4000
const MAX_HEIGHT = 300
const CONNECTING = "Connecting"

/** Only rows that look different are built again. */
const rowId = (n: WifiNetwork) => [n.ssid, n.active, n.known, n.secured, n.iconName].join("|")

const sameNetworks = (a: WifiNetwork[], b: WifiNetwork[]) =>
    a.length === b.length &&
    a.every((n, i) => n.ssid === b[i].ssid && n.active === b[i].active && n.known === b[i].known && n.iconName === b[i].iconName)

export const WifiPage = () => {
    const [networks, setNetworks] = createState<WifiNetwork[]>([], { equals: sameNetworks })
    const [status, setStatus] = createState<{ ssid: string; text: string } | null>(null)

    const enabled = wifiState((wifi) => wifi?.enabled ?? false)
    const isEmpty = networks((list) => list.length === 0)

    const search = () => {
        if (enabled.peek()) void scan()
    }

    const refresh = () => {
        // rebuilding the list would erase a password being written
        if (passwordFor.peek() === null) setNetworks(getNetworks())
    }

    const connect = async ({ ssid }: WifiNetwork, password: string | null) => {
        setPasswordFor(null)
        setStatus({ ssid, text: CONNECTING })
        try {
            await connectTo(ssid, password)
            setStatus(null)
        } catch (error) {
            console.error("Wi-Fi:", error)
            setStatus({ ssid, text: "Failed" })
        }
        refresh()
    }

    const onClicked = (item: WifiNetwork) => {
        if (item.active || status.peek()?.text === CONNECTING) return
        if (item.known || !item.secured) return void connect(item, null)
        if (!canJoin(item)) return setStatus({ ssid: item.ssid, text: "Set it up first" })
        setPasswordFor(passwordFor.peek() === item.ssid ? null : item.ssid)
    }

    const statusOf = (item: WifiNetwork) =>
        createComputed(() => {
            const current = status()
            if (current?.ssid === item.ssid) return current.text
            if (item.active) return "Connected"
            return item.known ? "Saved" : ""
        })

    const Item = ({ item }: { item: WifiNetwork }) => (
        <box orientation={Gtk.Orientation.VERTICAL} spacing={6}>
            <button class={item.active ? "row active" : "row"} onClicked={() => onClicked(item)}>
                <box spacing={10}>
                    <image iconName={item.iconName} pixelSize={16} />
                    <label
                        label={item.ssid}
                        hexpand
                        halign={Gtk.Align.START}
                        ellipsize={Pango.EllipsizeMode.END}
                        maxWidthChars={22}
                    />
                    <label class="dim small" label={statusOf(item)} />
                    <Spinner visible={status((s) => s?.ssid === item.ssid && s.text === CONNECTING)} />
                    <image
                        iconName="network-wireless-encrypted-symbolic"
                        pixelSize={12}
                        visible={item.secured}
                    />
                </box>
            </button>
            <entry
                class="search"
                visibility={false}
                placeholderText="Password, then Enter"
                visible={passwordFor((ssid) => ssid === item.ssid)}
                onActivate={(self) => {
                    const password = self.text
                    self.text = ""
                    if (password) connect(item, password)
                }}
                $={(self) => {
                    self.connect("map", () => setTimeout(() => self.grab_focus(), 50))
                    self.connect("unmap", () => (self.text = ""))
                }}
            />
        </box>
    )

    return (
        <box
            orientation={Gtk.Orientation.VERTICAL}
            spacing={10}
            $={(self) => {
                const timer = interval(REFRESH_MS, () => {
                    if (self.get_mapped()) refresh()
                })
                self.connect("map", () => {
                    if (status.peek()?.text !== CONNECTING) setStatus(null)
                    search()
                    refresh()
                })
                onCleanup(() => timer.cancel())
                onCleanup(scanning.subscribe(refresh))
                onCleanup(wifiState.subscribe(refresh))
                onCleanup(enabled.subscribe(() => {
                    if (self.get_mapped()) search()
                }))
            }}
        >
            <PageHeader title="Wi-Fi">
                <box spacing={8}>
                    <Spinner visible={createComputed(() => switchingWifi() || (scanning() && !isEmpty()))} />
                    <box visible={createComputed(() => enabled() && !scanning() && !switchingWifi())}>
                        <IconButton iconName="view-refresh-symbolic" tooltip="Search again" size={14} onClicked={search} />
                    </box>
                    <switch
                        valign={Gtk.Align.CENTER}
                        active={enabled}
                        sensitive={createComputed(() => wifiState() !== null && !switchingWifi())}
                        onNotifyActive={({ active }) => {
                            if (active !== enabled.peek()) setWifiEnabled(active)
                        }}
                    />
                </box>
            </PageHeader>
            <Loading
                label="Searching for networks"
                visible={createComputed(() => isEmpty() && (scanning() || switchingWifi()))}
            />
            <label
                class="dim empty"
                label={enabled((on) => (on ? "No networks found" : "Wi-Fi is off"))}
                visible={createComputed(() => isEmpty() && !scanning() && !switchingWifi())}
            />
            <scrolledwindow
                visible={isEmpty((empty) => !empty)}
                hscrollbarPolicy={Gtk.PolicyType.NEVER}
                propagateNaturalHeight
                maxContentHeight={MAX_HEIGHT}
            >
                <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
                    <For each={networks} id={rowId}>{(item) => <Item item={item} />}</For>
                </box>
            </scrolledwindow>
        </box>
    )
}
