import { createState } from "ags"
import type { WifiInfo } from "../../../../globalTypes"

export const [wifiState, setWifiState] = createState<WifiInfo | null>(null)
