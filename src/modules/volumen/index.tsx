import Wp from "gi://AstalWp"
import { createBinding, For } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { IconButton } from "../../components/iconButton"
import { LevelSlider } from "../../components/levelSlider"
import { PageHeader } from "../../components/pageHeader"
import { muted, volume, volumeIcon } from "../../state/island/actions/volumen"
import { setMenuPage } from "../../state/island/store"

const audio = Wp.get_default()?.audio

export const VolumeSlider = () => (
    <box class="slider-row" spacing={8}>
        <IconButton
            iconName={volumeIcon}
            tooltip="Mute"
            class="plain"
            onClicked={() => {
                const speaker = audio?.defaultSpeaker
                if (speaker) speaker.mute = !speaker.mute
            }}
        />
        <LevelSlider
            class={muted((m) => (m ? "muted" : ""))}
            value={volume((v) => Math.min(1, v))}
            onChange={(value) => {
                const speaker = audio?.defaultSpeaker
                if (!speaker) return
                if (speaker.mute) speaker.mute = false
                speaker.volume = value
            }}
        />
        <IconButton iconName="go-next-symbolic" tooltip="Choose output" class="plain" onClicked={() => setMenuPage("audio")} />
    </box>
)

const Output = ({ endpoint }: { endpoint: Wp.Endpoint }) => (
    <button
        class={createBinding(endpoint, "isDefault")((on) => (on ? "row active" : "row"))}
        onClicked={() => endpoint.set_is_default(true)}
    >
        <box spacing={10}>
            <image iconName="audio-speakers-symbolic" pixelSize={16} />
            <label
                label={createBinding(endpoint, "description")((text) => text || "Unknown device")}
                hexpand
                halign={Gtk.Align.START}
                ellipsize={Pango.EllipsizeMode.END}
                maxWidthChars={34}
            />
        </box>
    </button>
)

export const AudioPage = () => (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={10}>
        <PageHeader title="Sound output" />
        <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
            {audio && (
                <For each={createBinding(audio, "speakers").as((list): Wp.Endpoint[] => list ?? [])}>
                    {(endpoint: Wp.Endpoint) => <Output endpoint={endpoint} />}
                </For>
            )}
        </box>
    </box>
)
