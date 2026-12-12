import { createState } from "ags"

/** null when there is no adapter or bluez is not running. */
export const [bluetoothState, setBluetoothState] = createState<{
    enabled: boolean
    connected: string | null
    /** Icon of the connected device. */
    iconName: string
} | null>(null)
