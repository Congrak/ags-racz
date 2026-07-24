import { execAsync } from "ags/process"

export const getBrightness = async (): Promise<number> => {
    const current = await execAsync("brightnessctl get")
    const max = await execAsync("brightnessctl max")
    return Math.round((Number(current) / Number(max)) * 100)
}