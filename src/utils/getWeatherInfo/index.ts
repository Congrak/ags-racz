import { DEFAULT_WEATHER_INFO, WEATHER_CODE_MAP } from "../../constans"
import type { WeatherInfo } from "../../globalTypes"

const NIGHT_ICONS: Readonly<Record<string, string>> = {
    "weather-clear-symbolic": "weather-clear-night-symbolic",
    "weather-few-clouds-symbolic": "weather-few-clouds-night-symbolic",
}

export const getWeatherInfo = (code: number, isDay = true): WeatherInfo => {
    const info = WEATHER_CODE_MAP[code] ?? DEFAULT_WEATHER_INFO
    if (isDay) return info
    return { ...info, iconName: NIGHT_ICONS[info.iconName] ?? info.iconName }
}
