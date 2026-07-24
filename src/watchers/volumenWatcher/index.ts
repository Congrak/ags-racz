import Wp from "gi://AstalWp"
import { setVolume } from "../../state/island/actions/volumen"


const wp = Wp.get_default()

const watchVolume = () => {
    const speaker = wp?.audio.default_speaker
    if (!speaker) return

    setVolume(speaker.volume)
    speaker.connect("notify::volume", () => setVolume(speaker.volume))
}

if (wp) watchVolume()