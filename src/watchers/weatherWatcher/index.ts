import { REFRESH_INTERVAL_MS, RETRY_INTERVAL_MS } from "../../constans"
import { getWeather } from "../../service/openMateo"
import { setWeatherData } from "../../state/island/actions/weatherData"

const refreshWeather = async () => {
    const data = await getWeather()
    // keep showing the last known weather when there is no connection
    if (data) setWeatherData(data)
    setTimeout(refreshWeather, data ? REFRESH_INTERVAL_MS : RETRY_INTERVAL_MS)
}

refreshWeather()
