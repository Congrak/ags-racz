import Mpris from "gi://AstalMpris"
import type { MediaInfo } from "../../globalTypes"
import { setIsPlaying, setMedia } from "../../state/island/actions/media"
import { checkPlayback } from "../../utils/checkPlayback"

const mpris = Mpris.get_default()
const handlers = new Map<Mpris.Player, number>()

const isPlaying = (player: Mpris.Player) => player.playbackStatus === Mpris.PlaybackStatus.PLAYING

const snapshot = (player: Mpris.Player): MediaInfo => ({
    player,
    title: player.title || "Unknown",
    artist: player.artist || player.identity || "",
    cover: player.coverArt || "",
    playing: isPlaying(player),
    length: player.length,
    canNext: player.canGoNext,
    canPrevious: player.canGoPrevious,
    canSeek: player.canSeek,
})

const update = () => {
    const players = mpris.get_players()
    const current = players.find(isPlaying) ?? players[0]

    setMedia(current ? snapshot(current) : null)
    setIsPlaying(current ? isPlaying(current) : false)
    checkPlayback()
}

const watchPlayer = (player: Mpris.Player) => {
    if (handlers.has(player)) return
    handlers.set(player, player.connect("notify", update))
}

mpris.connect("player-added", (_mpris, player) => {
    watchPlayer(player)
    update()
})

mpris.connect("player-closed", (_mpris, player) => {
    const handler = handlers.get(player)
    if (handler !== undefined) player.disconnect(handler)
    handlers.delete(player)
    update()
})

// players that were already open before the island started
mpris.get_players().forEach(watchPlayer)
update()
