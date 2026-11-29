import { createState, onCleanup } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import { interval } from "ags/time"
import { Cover } from "../../../components/cover"
import { LevelSlider } from "../../../components/levelSlider"
import { IconButton } from "../../../components/iconButton"
import { media } from "../../../state/island/actions/media"
import { getFormattedLength } from "../../../utils/getFormattedTime"
import { IdleBars } from "../idleBars"

const SECOND = 1000

const Progress = () => {
    const [position, setPosition] = createState(0)

    return (
        <box
            orientation={Gtk.Orientation.VERTICAL}
            visible={media((m) => (m?.length ?? 0) > 0)}
            $={(self) => {
                const update = () => {
                    const player = media.peek()?.player
                    if (player && self.get_mapped()) setPosition(Math.max(0, player.position))
                }
                const timer = interval(SECOND, update)
                self.connect("map", update)
                onCleanup(() => timer.cancel())
                onCleanup(media.subscribe(update))
            }}
        >
            <LevelSlider
                max={media((m) => Math.max(1, m?.length ?? 1))}
                value={position}
                sensitive={media((m) => m?.canSeek ?? false)}
                onChange={(value) => {
                    const player = media.peek()?.player
                    if (player) player.position = value
                    setPosition(value)
                }}
            />
            <box>
                <label class="dim small" label={position(getFormattedLength)} hexpand halign={Gtk.Align.START} />
                <label class="dim small" label={media((m) => getFormattedLength(m?.length ?? 0))} />
            </box>
        </box>
    )
}

const Controls = () => (
    <box spacing={14} halign={Gtk.Align.CENTER}>
        <IconButton
            iconName="media-skip-backward-symbolic"
            tooltip="Previous"
            size={20}
            sensitive={media((m) => m?.canPrevious ?? false)}
            onClicked={() => media.peek()?.player.previous()}
        />
        <IconButton
            class="primary"
            iconName={media((m) => (m?.playing ? "media-playback-pause-symbolic" : "media-playback-start-symbolic"))}
            tooltip="Play or pause"
            size={22}
            sensitive={media((m) => m !== null)}
            onClicked={() => media.peek()?.player.play_pause()}
        />
        <IconButton
            iconName="media-skip-forward-symbolic"
            tooltip="Next"
            size={20}
            sensitive={media((m) => m?.canNext ?? false)}
            onClicked={() => media.peek()?.player.next()}
        />
    </box>
)

/** Expanded view: the whole player. */
export const MediaManager = () => (
    <box class="panel" orientation={Gtk.Orientation.VERTICAL} spacing={12} widthRequest={340}>
        <box spacing={14}>
            <Cover size={64} />
            <box orientation={Gtk.Orientation.VERTICAL} valign={Gtk.Align.CENTER} spacing={2} hexpand>
                <label
                    class="title"
                    label={media((m) => m?.title ?? "Nothing playing")}
                    halign={Gtk.Align.START}
                    ellipsize={Pango.EllipsizeMode.END}
                    maxWidthChars={26}
                />
                <label
                    class="dim"
                    label={media((m) => m?.artist ?? "Play something to see it here")}
                    halign={Gtk.Align.START}
                    ellipsize={Pango.EllipsizeMode.END}
                    maxWidthChars={28}
                />
            </box>
            <IdleBars />
        </box>
        <Progress />
        <Controls />
    </box>
)
