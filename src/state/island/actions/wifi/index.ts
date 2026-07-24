import { createState } from "ags"

export const [wifiState, setWifiState] = createState<{
    enabled: boolean
    ssid: string | null
} | null>(null)