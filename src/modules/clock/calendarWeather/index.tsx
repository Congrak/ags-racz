import { For, With } from "ags"
import { Gtk } from "ags/gtk4"
import { createPoll } from "ags/time"
import { Spinner } from "../../../components/spinner"
import type { WeatherData } from "../../../globalTypes"
import { weatherData } from "../../../state/island/actions/weatherData"
import { getFormattedDate } from "../../../utils/getFormattedDate"
import { getTime } from "../../../utils/getTIme"
import { getWeatherInfo } from "../../../utils/getWeatherInfo"
import { Calendar } from "../calendar"

const CurrentWeather = ({ data }: { data: WeatherData }) => {
    const info = getWeatherInfo(data.weatherCode, data.isDay)

    return (
        <box spacing={10} valign={Gtk.Align.CENTER}>
            <image iconName={info.iconName} pixelSize={28} />
            <box orientation={Gtk.Orientation.VERTICAL}>
                <label class="big" label={`${Math.round(data.temperature)}°`} halign={Gtk.Align.START} />
                <label class="dim small" label={info.label} halign={Gtk.Align.START} />
            </box>
        </box>
    )
}

const Forecast = () => {
    const days = weatherData((data) => [...(data?.forecast ?? [])])

    return (
        <box class="card forecast" homogeneous visible={days((list) => list.length > 0)}>
            <For each={days}>
                {(day) => (
                    <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
                        <label class="dim small" label={day.label} />
                        <image iconName={getWeatherInfo(day.weatherCode).iconName} pixelSize={16} />
                        <label class="small" label={`${Math.round(day.max)}°`} />
                        <label class="dim small" label={`${Math.round(day.min)}°`} />
                    </box>
                )}
            </For>
        </box>
    )
}

export const CalendarWeather = () => {
    const time = createPoll(getTime(), 1000, getTime)
    const date = createPoll(getFormattedDate(), 1000, () => getFormattedDate())

    return (
        <box class="panel" orientation={Gtk.Orientation.VERTICAL} spacing={14} widthRequest={320}>
            <box>
                <box orientation={Gtk.Orientation.VERTICAL} hexpand>
                    <label class="huge" label={time} halign={Gtk.Align.START} />
                    <label class="dim" label={date} halign={Gtk.Align.START} />
                </box>
                <Spinner size={18} visible={weatherData((data) => data === null)} />
                <box>
                    <With value={weatherData}>
                        {(data) => data && <CurrentWeather data={data} />}
                    </With>
                </box>
            </box>
            <Forecast />
            <Calendar />
        </box>
    )
}
