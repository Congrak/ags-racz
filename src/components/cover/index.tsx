import { onCleanup } from "ags"
import { Gtk } from "ags/gtk4"
import { media } from "../../state/island/actions/media"
import { loadCover } from "../../utils/loadCover"

const FALLBACK = "audio-x-generic-symbolic"

export const Cover = ({ size }: { size: number }) => (
    <box
        class={size > 40 ? "cover large" : "cover"}
        overflow={Gtk.Overflow.HIDDEN}
        valign={Gtk.Align.CENTER}
        halign={Gtk.Align.CENTER}
    >
        <image
            pixelSize={size}
            $={(self) => {
                const update = () => {
                    const texture = loadCover(media.peek()?.cover ?? "", size)
                    self.pixelSize = texture ? size : size / 2
                    self.widthRequest = size
                    self.heightRequest = size
                    if (texture) self.set_from_paintable(texture)
                    else self.set_from_icon_name(FALLBACK)
                }
                update()
                onCleanup(media.subscribe(update))
            }}
        />
    </box>
)
