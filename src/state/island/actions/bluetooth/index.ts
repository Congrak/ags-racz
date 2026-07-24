import { createState } from "ags"

export const [bluetoothState, setBluetoothState] = createState<{
    enabled: boolean
} | null>(null)