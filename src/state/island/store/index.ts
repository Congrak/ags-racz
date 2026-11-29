import { createState } from "ags"
import type { BaseMode, MenuPage, TempMode } from "../../../globalTypes"

export const [baseMode, setBaseMode] = createState<BaseMode>("idle")
export const [tempMode, setTempMode] = createState<TempMode | null>(null)

/** Opened from the keyboard: stays expanded without the mouse over it. */
export const [pinned, setPinned] = createState(false)

/** The mouse is over the island, so nothing should change under it. */
export const [hovering, setHovering] = createState(false)

export const [menuPage, setMenuPage] = createState<MenuPage>("main")

/** SSID waiting for a password; while set the island takes the keyboard. */
export const [passwordFor, setPasswordFor] = createState<string | null>(null)
