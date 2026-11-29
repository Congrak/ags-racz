import { createState } from "ags"

export const [volume, setVolume] = createState(0)
export const [muted, setMuted] = createState(false)
export const [volumeIcon, setVolumeIcon] = createState("audio-volume-muted-symbolic")
export const [micMuted, setMicMuted] = createState(false)
