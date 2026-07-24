import Bluetooth from "gi://AstalBluetooth"
import { setBluetoothState } from "../../state/island/actions/bluetooth"

const bluetooth = Bluetooth.get_default()

const update = () => {
    setBluetoothState({ enabled: bluetooth.is_powered })
}

update()
bluetooth.connect("notify::is-powered", update)