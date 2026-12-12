import type Gdk from "gi://Gdk?version=4.0"
import type Gio from "gi://Gio"
import type Mpris from "gi://AstalMpris"
import type NM from "gi://NM"

export type FormatTime = string

/** Modes the user can stay in. */
export type BaseMode = "idle" | "media" | "menu" | "notifications" | "portfolio" | "recording" | "claude" | "launcher" | "power"

/** Modes that show up for a moment and then go away. */
export type TempMode = "workspace" | "osd" | "device" | "toast"

export type IslandMode = BaseMode | TempMode

export type MenuPage = "main" | "wifi" | "bluetooth" | "audio"

export interface AppEntry {
    readonly id: string
    readonly name: string
    readonly keywords: string
    readonly appInfo: Gio.AppInfo
}

export interface DayInfo {
    readonly date: number
    readonly isToday: boolean
    readonly isCurrentMonth: boolean
}

export interface WeatherInfo {
    readonly label: string
    readonly iconName: string
}

export interface ForecastDay {
    readonly label: string
    readonly weatherCode: number
    readonly max: number
    readonly min: number
}

export interface WeatherData {
    readonly temperature: number
    readonly weatherCode: number
    readonly isDay: boolean
    readonly forecast: readonly ForecastDay[]
}

export interface MediaInfo {
    readonly player: Mpris.Player
    readonly title: string
    readonly artist: string
    readonly cover: string
    readonly playing: boolean
    readonly length: number
    readonly canNext: boolean
    readonly canPrevious: boolean
    readonly canSeek: boolean
}

export interface WifiInfo {
    readonly enabled: boolean
    readonly ssid: string | null
    readonly iconName: string
}

export interface WifiNetwork {
    readonly ssid: string
    readonly strength: number
    readonly iconName: string
    readonly active: boolean
    readonly known: boolean
    readonly secured: boolean
    readonly ap: NM.AccessPoint
}

export interface BatteryInfo {
    readonly percent: number
    readonly charging: boolean
    readonly plugged: boolean
    readonly iconName: string
}

export interface PortfolioPosition {
    readonly id: string
    readonly symbol: string
    readonly currency: string
    readonly quantity: number
    readonly value: number
    readonly totalRatio: number
}

export interface Portfolio {
    readonly currency: string
    readonly total: number
    readonly cash: number
    readonly dayChange: number
    readonly dayRatio: number
    readonly totalChange: number
    readonly totalRatio: number
    readonly positions: readonly PortfolioPosition[]
    readonly updatedAt: string
}

export type PortfolioStatus = "loading" | "ready" | "verify" | "signin" | "setup" | "failed"

export interface OsdInfo {
    readonly iconName: string
    readonly value: number
}

export interface DeviceInfo {
    readonly name: string
    readonly iconName: string
    readonly connected: boolean
    /** From 0 to 100, or null when it is not reported. */
    readonly battery: number | null
}

export type ClaudeStatus = "working" | "waiting" | "idle"

export interface ClaudeSession {
    readonly id: string
    readonly pid: number
    readonly name: string
    readonly status: ClaudeStatus
    /** When it was asked to do something. */
    readonly since: number
    /** When the status changed. */
    readonly changed: number
}

export interface NotificationAction {
    readonly id: string
    readonly label: string
}

export interface NotificationInfo {
    readonly id: number
    readonly appName: string
    readonly summary: string
    readonly body: string
    readonly iconName: string
    readonly texture: Gdk.Texture | null
    /** A wide picture, shown in the pop-up. */
    readonly preview?: Gdk.Texture
    readonly actions: readonly NotificationAction[]
    readonly hasDefaultAction: boolean
    readonly urgent: boolean
    readonly transient: boolean
    readonly timeout: number
    readonly time: string
}
