import { createState } from "ags"
import { execAsync } from "ags/process"
import { setProfile } from "../../state/island/actions/profile"
import { run } from "../../utils/run"

export const refreshProfile = async () => {
    try {
        const output = await execAsync(["asusctl", "profile", "get"])
        setProfile(output.match(/Active profile:\s*(\S+)/)?.[1] ?? null)
    } catch {
        setProfile(null)
    }
}

export const [switchingProfile, setSwitchingProfile] = createState(false)

export const nextProfile = async () => {
    if (switchingProfile.peek()) return
    setSwitchingProfile(true)
    await run(["asusctl", "profile", "next"])
    await refreshProfile()
    setSwitchingProfile(false)
}
