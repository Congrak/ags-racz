import { createState } from "ags"
import { OSD_MS } from "../../../../constans"
import type { OsdInfo } from "../../../../globalTypes"
import { showTempMode } from "../tempMode"

export const [osd, setOsd] = createState<OsdInfo>({ iconName: "audio-volume-high-symbolic", value: 0 })

export const showOsd = (iconName: string, value: number) => {
    setOsd({ iconName, value })
    showTempMode("osd", OSD_MS)
}
