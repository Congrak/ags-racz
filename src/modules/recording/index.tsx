import { Gtk } from "ags/gtk4"
import { IconButton } from "../../components/iconButton"
import { stopRecording } from "../../service/recording"
import { recordingTime } from "../../state/island/actions/recording"
import { getFormattedLength } from "../../utils/getFormattedTime"

const elapsed = recordingTime((seconds) => getFormattedLength(seconds ?? 0))

/** Breathes once per second, without redrawing all the time. */
const Dot = () => (
    <box
        class={recordingTime((seconds) => ((seconds ?? 0) % 2 ? "rec-dot faded" : "rec-dot"))}
        valign={Gtk.Align.CENTER}
    />
)

/** Compact view: the screen is being recorded. */
export const Recording = () => (
    <box class="compact" spacing={10}>
        <Dot />
        <label class="clock" label={elapsed} />
    </box>
)

/** Expanded view: stop it. */
export const RecordingPanel = () => (
    <box class="panel" spacing={14} widthRequest={280}>
        <Dot />
        <box orientation={Gtk.Orientation.VERTICAL} hexpand valign={Gtk.Align.CENTER}>
            <label class="title" label="Recording screen" halign={Gtk.Align.START} />
            <label class="dim clock" label={elapsed} halign={Gtk.Align.START} />
        </box>
        <IconButton
            class="primary"
            iconName="media-playback-stop-symbolic"
            tooltip="Stop recording"
            size={20}
            onClicked={stopRecording}
        />
    </box>
)
