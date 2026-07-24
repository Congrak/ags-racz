import GLib from "gi://GLib"
import { getBrightness } from "../../service/getBrightness"
import { setBrightness } from "../../state/island/actions/brightness"


async function refreshBrightness() {
    try {
        const percent = await getBrightness()
        setBrightness(percent)
    } catch (error) {
        console.error("Error fetching brightness:", error)
    }
}

refreshBrightness()

GLib.timeout_add(GLib.PRIORITY_DEFAULT, 2000, () => {
    refreshBrightness()
    return GLib.SOURCE_CONTINUE
})