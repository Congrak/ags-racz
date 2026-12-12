import Wp from "gi://AstalWp"
import { createBinding, For } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { IconButton } from "../../components/iconButton"
import { LevelSlider } from "../../components/levelSlider"
import { PageHeader } from "../../components/pageHeader"
import { MAX_APP_VOLUME } from "../../constans"
import type { AppAudio } from "../../service/appAudio"
import { playingApps } from "../../service/appAudio"
import { outputInfo } from "../../service/audio"
import { muted, volume, volumeIcon } from "../../state/island/actions/volumen"
import { setMenuPage } from "../../state/island/store"

const MAX_APPS_HEIGHT = 260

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
        <IconButton iconName="go-next-symbolic" tooltip="Outputs and apps" class="plain" onClicked={() => setMenuPage("audio")} />
    </box>
)

const Output = ({ endpoint }: { endpoint: Wp.Endpoint }) => {
    const info = outputInfo(endpoint)
    const isDefault = createBinding(endpoint, "isDefault")

    return (
        <button class={isDefault((on) => (on ? "row active" : "row"))} onClicked={() => endpoint.set_is_default(true)}>
            <box spacing={10}>
                <image iconName={info((i) => i.iconName)} pixelSize={16} />
                <label
                    label={info((i) => i.name)}
                    hexpand
                    halign={Gtk.Align.START}
                    ellipsize={Pango.EllipsizeMode.END}
                    maxWidthChars={34}
                />
                <image iconName="object-select-symbolic" pixelSize={16} visible={isDefault} />
            </box>
        </button>
    )
}

const AppVolume = ({ app }: { app: AppAudio }) => (
    <box class="app-volume" spacing={8}>
        <button
            class={app.muted((off) => (off ? "icon-button muted" : "icon-button"))}
            valign={Gtk.Align.CENTER}
            tooltipText={app.muted((off) => (off ? "Unmute" : "Mute"))}
            onClicked={app.toggleMute}
        >
            <image iconName={app.muted((off) => (off ? "audio-volume-muted-symbolic" : app.iconName))} pixelSize={20} />
        </button>
        <box orientation={Gtk.Orientation.VERTICAL} hexpand>
            <label
                class="small"
                label={app.name}
                halign={Gtk.Align.START}
                ellipsize={Pango.EllipsizeMode.END}
                maxWidthChars={28}
            />
            <LevelSlider
                class={app.muted((off) => (off ? "muted" : ""))}
                value={app.volume}
                max={MAX_APP_VOLUME}
                onChange={app.setVolume}
            />
        </box>
        <button class="flat" valign={Gtk.Align.CENTER} tooltipText="Back to 100%" onClicked={() => app.setVolume(1)}>
            <label class="osd-value" widthChars={4} xalign={1} label={app.volume((v) => `${Math.round(v * 100)}%`)} />
        </button>
    </box>
)

const AppVolumes = () => (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
        <label class="dim small section" label="Apps" halign={Gtk.Align.START} />
        <label class="dim empty" visible={playingApps((list) => list.length === 0)} label="Nothing is playing" />
        <scrolledwindow
            visible={playingApps((list) => list.length > 0)}
            hscrollbarPolicy={Gtk.PolicyType.NEVER}
            propagateNaturalHeight
            maxContentHeight={MAX_APPS_HEIGHT}
        >
            <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
                <For each={playingApps}>{(app) => <AppVolume app={app} />}</For>
            </box>
        </scrolledwindow>
    </box>
)

export const AudioPage = () => (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={10}>
        <PageHeader title="Sound" />
        <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
            {audio && (
                <For each={createBinding(audio, "speakers").as((list): Wp.Endpoint[] => list ?? [])}>
                    {(endpoint: Wp.Endpoint) => <Output endpoint={endpoint} />}
                </For>
            )}
        </box>
        <AppVolumes />
    </box>
)
