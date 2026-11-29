import { createComputed } from "ags"
import type { IslandMode } from "../../../globalTypes"
import { baseMode, tempMode } from "../store"

export const islandMode = createComputed<IslandMode>(() => tempMode() ?? baseMode())
