import { createState } from "ags"

/** ASUS power profile, or null when asusctl is not available. */
export const [profile, setProfile] = createState<string | null>(null)
