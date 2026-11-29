import { createState } from "ags"
import type { WeatherData } from "../../../../globalTypes"

export const [weatherData, setWeatherData] = createState<WeatherData | null>(null)
