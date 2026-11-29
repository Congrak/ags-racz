import { execAsync } from "ags/process"

/** Run a command and log, instead of throwing, when it fails. */
export const run = async (command: string[]): Promise<string | null> => {
    try {
        return await execAsync(command)
    } catch (error) {
        console.error(`${command[0]} failed:`, error)
        return null
    }
}

export const shell = (script: string) => run(["sh", "-c", script])
