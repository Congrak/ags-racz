import { fetch } from "ags/fetch"
import { DAY_LABELS, FORECAST_DAYS, WEATHER_API_URL } from "../../constans"
import type { WeatherData } from "../../globalTypes"
import { getLocation } from "../ip"

export const getWeather = async (): Promise<WeatherData | null> => {
    const location = await getLocation()
    if (!location) return null

    const query = [
        `latitude=${location.lat}`,
        `longitude=${location.lon}`,
        "current=temperature_2m,weather_code,is_day",
        "daily=weather_code,temperature_2m_max,temperature_2m_min",
        `forecast_days=${FORECAST_DAYS}`,
        "timezone=auto",
    ].join("&")

    try {
        const res = await fetch(`${WEATHER_API_URL}?${query}`)
        const { current, daily } = await res.json()
        return {
            temperature: current.temperature_2m,
            weatherCode: current.weather_code,
            isDay: current.is_day === 1,
            forecast: daily.time.map((day: string, i: number) => ({
                // noon, so the timezone can never move it to another day
                label: DAY_LABELS[new Date(`${day}T12:00:00`).getDay()],
                weatherCode: daily.weather_code[i],
                max: daily.temperature_2m_max[i],
                min: daily.temperature_2m_min[i],
            })),
        }
    } catch (error) {
        console.error("Error fetching weather:", error)
        return null
    }
}
