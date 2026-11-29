import { Gtk } from "ags/gtk4"
import { LevelSlider } from "../../components/levelSlider"
import { changeBrightness } from "../../service/brightness/control"
import { brightness } from "../../state/island/actions/brightness"

export const BrightnessSlider = () => (
    <box class="slider-row" spacing={8} visible={brightness((b) => b !== null)}>
        <image class="slider-icon" iconName="display-brightness-symbolic" pixelSize={16} valign={Gtk.Align.CENTER} />
        <LevelSlider value={brightness((b) => b ?? 0)} onChange={changeBrightness} />
    </box>
)
