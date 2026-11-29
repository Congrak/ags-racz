import { fetch } from "ags/fetch"
import { GEOLOCATION_API_URL } from "../../constans"

interface Location {
    lat: number
    lon: number
}

let cachedLocation: Location | null = null

/** Approximate location from the public IP, or null when it is unknown. */
export const getLocation = async (): Promise<Location | null> => {
    if (cachedLocation) return cachedLocation

    try {
        const res = await fetch(GEOLOCATION_API_URL)
        const data = await res.json()
        if (typeof data.lat !== "number" || typeof data.lon !== "number") return null
        cachedLocation = { lat: data.lat, lon: data.lon }
        return cachedLocation
    } catch (error) {
        console.error("Error getting location:", error)
        return null
    }
}
