import type Wp from "gi://AstalWp"
import type { Accessor } from "ags"
import { createBinding, createComputed } from "ags"

/** Built-in cards are named after their chip; what is plugged in says more. */
const isBuiltIn = (endpoint: Wp.Endpoint) => endpoint.icon?.includes("pci") ?? false

const nameOf = (endpoint: Wp.Endpoint): string =>
    (isBuiltIn(endpoint) ? endpoint.route?.description : endpoint.device?.description) ||
    endpoint.description ||
    "Unknown device"

const iconOf = (endpoint: Wp.Endpoint): string => {
    const kind = `${endpoint.device?.formFactor ?? ""} ${endpoint.icon ?? ""} ${endpoint.route?.description ?? ""}`.toLowerCase()
    if (/headphone|headset/.test(kind)) return "audio-headphones-symbolic"
    if (/controller/.test(kind)) return "input-gaming-symbolic"
    if (/hdmi|displayport/.test(kind)) return "video-display-symbolic"
    return "audio-speakers-symbolic"
}

export interface OutputInfo {
    readonly name: string
    readonly iconName: string
}

/** Name and icon of an output, also when headphones are plugged in later. */
export const outputInfo = (endpoint: Wp.Endpoint): Accessor<OutputInfo> => {
    const changes = [
        createBinding(endpoint, "description"),
        createBinding(endpoint, "device"),
        createBinding(endpoint, "route"),
        createBinding(endpoint, "icon"),
    ]
    return createComputed(() => {
        changes.forEach((change) => change())
        return { name: nameOf(endpoint), iconName: iconOf(endpoint) }
    })
}
