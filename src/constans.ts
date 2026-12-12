import GLib from "gi://GLib?version=2.0"
import type { BaseMode, FormatTime, WeatherInfo } from "./globalTypes"

export const FORMAT_TIME: FormatTime = "%H:%M"

/** Minimum number of workspace dots to draw. */
export const TOTAL_WORKSPACES = 5

// ---------------------------------------------------------------- Window
/** The window never changes size; only the area under the island gets input. */
export const WINDOW_WIDTH = 520
export const WINDOW_HEIGHT = 640
export const TRANSITION_MS = 280

export const HOVER_OPEN_MS = 120
export const HOVER_CLOSE_MS = 350

/** Over a fullscreen window the island hides; touching this strip shows it. */
export const EDGE_WIDTH = 260
export const EDGE_HEIGHT = 3
export const FULLSCREEN_SETTLE_MS = 60

// ---------------------------------------------------------------- Modes
export const MODE_CYCLE: readonly BaseMode[] = ["idle", "menu", "media", "notifications", "portfolio"]

/** Modes that have a compact and an expanded view. */
export const EXPANDABLE_MODES: ReadonlySet<string> = new Set([...MODE_CYCLE, "recording", "claude"])

/** Modes that take the keyboard and only show on the focused monitor. */
export const MODAL_MODES: ReadonlySet<string> = new Set(["launcher", "power"])

export const WORKSPACE_MS = 1600
export const OSD_MS = 1600
export const DEVICE_MS = 3500
export const TOAST_MS = 5000
export const TOAST_URGENT_MS = 15000
export const MEDIA_IDLE_DELAY_MS = 4000

/** Watchers fire a lot of "changes" while starting; stay quiet until then. */
export const STARTUP_QUIET_MS = 2500

export const SCREENSHOTS_DIR = `${GLib.get_home_dir()}/Pictures/Screenshots`

// ---------------------------------------------------------------- Opening windows
/** First a bright line crosses the window, then it opens. */
export const REVEAL_LINE_MS = 190
export const REVEAL_OPEN_MS = 280
export const REVEAL_MIN_WIDTH = 240
export const REVEAL_MIN_HEIGHT = 160

// ---------------------------------------------------------------- Limits
export const MAX_NOTIFICATIONS = 50
export const MAX_LAUNCHER_RESULTS = 6
export const VISUALIZER_BARS = 6
/** Quiet apps can be raised over 100%. */
export const MAX_APP_VOLUME = 1.5
export const LOW_BATTERY_LEVELS: readonly number[] = [20, 10, 5]

// ---------------------------------------------------------------- Launcher
export const BLACKLISTED_IDS = new Set([
    "qv4l2.desktop",
    "qvidcap.desktop",
    "bssh.desktop",
    "bvnc.desktop",
    "avahi-discover.desktop",
    "nvidia-settings.desktop",
])

export const SYSTEM_ONLY_CATEGORIES = new Set([
    "System", "Settings", "Utility", "Network",
    "ConsoleOnly", "Building", "Debugger", "Profiling",
    "Filesystem", "Monitor", "Security",
    "PackageManager", "TrayIcon",
])

// ---------------------------------------------------------------- Portfolio
export const PORTFOLIO_REFRESH_MS = { open: 60_000, extended: 5 * 60_000, closed: 30 * 60_000 } as const
/** Cycling past the portfolio must not request it. */
export const PORTFOLIO_SETTLE_MS = 800
export const PORTFOLIO_RETRY_MS = 2 * 60_000
/** Time to approve a request in the Webull app. */
export const VERIFY_TIMEOUT_MS = 3 * 60_000

// ---------------------------------------------------------------- Claude Code
/** A quick answer is not worth a pop-up. */
export const CLAUDE_DONE_MIN_MS = 10_000
/** Give its hooks time to arrive before trusting the session file. */
export const CLAUDE_GRACE_MS = 2000

// ---------------------------------------------------------------- Weather
export const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"
export const GEOLOCATION_API_URL = "http://ip-api.com/json/"
export const REFRESH_INTERVAL_MS = 20 * 60 * 1000
export const RETRY_INTERVAL_MS = 60 * 1000
export const FORECAST_DAYS = 5

export const DAY_LABELS: readonly string[] = ["D", "L", "M", "M", "J", "V", "S"]

const FOG = "weather-fog-symbolic"
const DRIZZLE = "weather-showers-scattered-symbolic"
const RAIN = "weather-showers-symbolic"
const SNOW = "weather-snow-symbolic"
const STORM = "weather-storm-symbolic"

/** Every WMO code Open-Meteo can return. */
export const WEATHER_CODE_MAP: Readonly<Record<number, WeatherInfo>> = {
    0: { label: "Clear", iconName: "weather-clear-symbolic" },
    1: { label: "Mostly clear", iconName: "weather-few-clouds-symbolic" },
    2: { label: "Partly cloudy", iconName: "weather-few-clouds-symbolic" },
    3: { label: "Cloudy", iconName: "weather-overcast-symbolic" },
    45: { label: "Fog", iconName: FOG },
    48: { label: "Freezing fog", iconName: FOG },
    51: { label: "Light drizzle", iconName: DRIZZLE },
    53: { label: "Drizzle", iconName: DRIZZLE },
    55: { label: "Heavy drizzle", iconName: DRIZZLE },
    56: { label: "Freezing drizzle", iconName: DRIZZLE },
    57: { label: "Freezing drizzle", iconName: DRIZZLE },
    61: { label: "Light rain", iconName: RAIN },
    63: { label: "Rain", iconName: RAIN },
    65: { label: "Heavy rain", iconName: RAIN },
    66: { label: "Freezing rain", iconName: RAIN },
    67: { label: "Freezing rain", iconName: RAIN },
    71: { label: "Light snow", iconName: SNOW },
    73: { label: "Snow", iconName: SNOW },
    75: { label: "Heavy snow", iconName: SNOW },
    77: { label: "Snow grains", iconName: SNOW },
    80: { label: "Light showers", iconName: DRIZZLE },
    81: { label: "Showers", iconName: RAIN },
    82: { label: "Heavy showers", iconName: RAIN },
    85: { label: "Snow showers", iconName: SNOW },
    86: { label: "Heavy snow showers", iconName: SNOW },
    95: { label: "Thunderstorm", iconName: STORM },
    96: { label: "Storm with hail", iconName: STORM },
    99: { label: "Storm with hail", iconName: STORM },
}

export const DEFAULT_WEATHER_INFO: WeatherInfo = { label: "—", iconName: "weather-severe-alert-symbolic" }
