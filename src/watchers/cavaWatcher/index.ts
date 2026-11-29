import GLib from "gi://GLib"
import { subprocess } from "ags/process"
import { VISUALIZER_BARS } from "../../constans"
import { isPlaying } from "../../state/island/actions/media"
import { SILENCE, setVisualizerValues } from "../../state/island/actions/visualizerValues"

// The cava program is used instead of AstalCava: that library is linked to an
// old libsndio and takes the whole island down when it cannot be loaded.

const MAX_VALUE = 100
const FRAMERATE = 24

const CONFIG = `
[general]
bars = ${VISUALIZER_BARS}
framerate = ${FRAMERATE}
[output]
method = raw
raw_target = /dev/stdout
data_format = ascii
ascii_max_range = ${MAX_VALUE}
channels = mono
`

const configPath = `${GLib.get_user_runtime_dir()}/ags-island-cava.conf`
const hasCava = GLib.find_program_in_path("cava") !== null

let cava: ReturnType<typeof subprocess> | null = null

const onFrame = (line: string) => {
    const values = line.split(";").filter(Boolean).map((value) => Number(value) / MAX_VALUE)
    if (values.length === VISUALIZER_BARS) setVisualizerValues(values)
}

const start = () => {
    if (cava || !hasCava) return
    try {
        GLib.file_set_contents(configPath, new TextEncoder().encode(CONFIG))
        cava = subprocess(["cava", "-p", configPath], onFrame, (error) => console.error("cava:", error))
    } catch (error) {
        console.error("Error starting cava:", error)
    }
}

const stop = () => {
    cava?.kill()
    cava = null
    setVisualizerValues(SILENCE)
}

const sync = () => (isPlaying.peek() ? start() : stop())

isPlaying.subscribe(sync)
sync()
