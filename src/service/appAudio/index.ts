import Wp from "gi://AstalWp"
import type { Accessor } from "ags"
import { createState } from "ags"
import { apps } from "../../utils/Apps"

/** Names that say which audio library is used, not which app it is. */
const GENERIC_NAMES = /^(webrtc voiceengine|chromium|electron|alsa plug-in.*|audio-src|playback)$/i
const WINDOWS_APP = /\.exe$/i

export interface AppAudio {
    readonly key: string
    readonly name: string
    readonly iconName: string
    readonly volume: Accessor<number>
    readonly muted: Accessor<boolean>
    readonly setVolume: (value: number) => void
    readonly toggleMute: () => void
}

interface Entry {
    readonly app: AppAudio
    readonly update: (streams: Wp.Stream[]) => void
}

const rawName = (stream: Wp.Stream): string => {
    const name = stream.get_pw_property("application.name") ?? ""
    const binary = stream.get_pw_property("application.process.binary") ?? ""
    const best = name && !GENERIC_NAMES.test(name) ? name : binary || name
    return best || stream.description || stream.name || "Unknown app"
}

/** "PathOfExileSteam.exe" -> "Path Of Exile Steam", "spotify" -> "Spotify" */
const prettyName = (raw: string): string => {
    const name = WINDOWS_APP.test(raw)
        ? raw.replace(WINDOWS_APP, "").replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ")
        : raw
    return name.charAt(0).toUpperCase() + name.slice(1)
}

const describe = (raw: string): { name: string; iconName: string } => {
    const query = raw.toLowerCase()
    const entry = apps.peek().find(({ id, name }) =>
        name.toLowerCase() === query || id.replace(/\.desktop$/, "").toLowerCase() === query,
    )
    return {
        name: entry?.name ?? prettyName(raw),
        iconName: entry?.appInfo.get_icon()?.to_string()
            ?? (WINDOWS_APP.test(raw) ? "input-gaming-symbolic" : "audio-x-generic-symbolic"),
    }
}

/** One app can play several sounds at once; they are controlled together. */
const createEntry = (key: string): Entry => {
    const [volume, setVolumeState] = createState(1)
    const [muted, setMuted] = createState(false)
    let streams: Wp.Stream[] = []
    let handlers: [Wp.Stream, number][] = []

    const read = () => {
        if (streams.length === 0) return
        setVolumeState(Math.max(...streams.map((stream) => stream.volume)))
        setMuted(streams.every((stream) => stream.mute))
    }

    return {
        app: {
            key,
            ...describe(key),
            volume,
            muted,
            setVolume: (value) =>
                streams.forEach((stream) => {
                    if (stream.mute) stream.mute = false
                    stream.volume = value
                }),
            toggleMute: () => {
                const mute = !muted.peek()
                streams.forEach((stream) => (stream.mute = mute))
            },
        },
        update: (next) => {
            handlers.forEach(([stream, id]) => stream.disconnect(id))
            streams = next
            handlers = next.flatMap((stream) =>
                ["volume", "mute"].map((name): [Wp.Stream, number] => [stream, stream.connect(`notify::${name}`, read)]),
            )
            read()
        },
    }
}

const audio = Wp.get_default()?.audio
const entries = new Map<string, Entry>()

/** Every app that is playing something. */
export const [playingApps, setPlayingApps] = createState<AppAudio[]>([])

const refresh = () => {
    const groups = new Map<string, Wp.Stream[]>()
    for (const stream of audio?.streams ?? []) {
        const key = rawName(stream)
        groups.set(key, [...(groups.get(key) ?? []), stream])
    }

    for (const [key, entry] of entries) {
        if (groups.has(key)) continue
        entry.update([])
        entries.delete(key)
    }
    for (const [key, streams] of groups) {
        const entry = entries.get(key) ?? createEntry(key)
        entries.set(key, entry)
        entry.update(streams)
    }

    setPlayingApps([...entries.values()].map(({ app }) => app).sort((a, b) => a.name.localeCompare(b.name)))
}

audio?.connect("notify::streams", refresh)
refresh()
