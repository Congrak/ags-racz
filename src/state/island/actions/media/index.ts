import { createState } from "ags"
import type { MediaInfo } from "../../../../globalTypes"

const sameMedia = (a: MediaInfo | null, b: MediaInfo | null) =>
    a === b || (!!a && !!b && (Object.keys(a) as (keyof MediaInfo)[]).every((key) => a[key] === b[key]))

export const [media, setMedia] = createState<MediaInfo | null>(null, { equals: sameMedia })
export const [isPlaying, setIsPlaying] = createState(false)
