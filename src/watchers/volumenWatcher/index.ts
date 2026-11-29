import Wp from "gi://AstalWp"
import { setMicMuted, setMuted, setVolume, setVolumeIcon } from "../../state/island/actions/volumen"
import { showOsd } from "../../state/island/actions/osd"
import { isReady } from "../../utils/startup"

const audio = Wp.get_default()?.audio

/** Follow an endpoint, moving to the new one when the default changes. */
const follow = (
    property: "default-speaker" | "default-microphone",
    get: () => Wp.Endpoint | null | undefined,
    update: (endpoint: Wp.Endpoint) => void,
) => {
    let endpoint: Wp.Endpoint | null = null
    let handlers: number[] = []

    const attach = () => {
        handlers.forEach((id) => endpoint?.disconnect(id))
        endpoint = get() ?? null
        handlers = []
        if (!endpoint) return

        const current = endpoint
        handlers = ["volume", "mute", "volume-icon"].map((name) =>
            current.connect(`notify::${name}`, () => update(current)),
        )
        update(current)
    }

    audio?.connect(`notify::${property}`, attach)
    attach()
}

let last = ""

follow("default-speaker", () => audio?.defaultSpeaker, (speaker) => {
    setVolume(speaker.volume)
    setMuted(speaker.mute)
    setVolumeIcon(speaker.volumeIcon)

    const now = `${Math.round(speaker.volume * 100)}/${speaker.mute}`
    if (now !== last && isReady()) showOsd(speaker.volumeIcon, speaker.mute ? 0 : speaker.volume)
    last = now
})

follow("default-microphone", () => audio?.defaultMicrophone, (mic) => setMicMuted(mic.mute))
