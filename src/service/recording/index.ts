import { listDir, readText } from "../../utils/readFile"
import { run } from "../../utils/run"

const RECORDER = "wf-recorder"
const TICKS_PER_SECOND = 100
/** Position of the start time in /proc/<pid>/stat, after the name. */
const START_TIME = 19

const nameOf = (pid: string) => readText(`/proc/${pid}/comm`)

/** The recorder running now, whoever started it. */
export const findRecorder = (): string | null =>
    listDir("/proc").find((name) => /^\d+$/.test(name) && nameOf(name) === RECORDER) ?? null

/** Seconds since it started, or null when it is gone. */
export const recorderAge = (pid: string): number | null => {
    if (nameOf(pid) !== RECORDER) return null

    const stat = readText(`/proc/${pid}/stat`)
    const uptime = parseFloat(readText("/proc/uptime") ?? "")
    const fields = stat?.slice(stat.lastIndexOf(")") + 2).split(" ")
    // finished, but not collected yet by who started it
    if (!fields || fields[0] === "Z") return null

    const age = uptime - Number(fields[START_TIME]) / TICKS_PER_SECOND
    return Number.isFinite(age) ? Math.max(0, Math.floor(age)) : 0
}

/** SIGINT lets it finish writing the file. */
export const stopRecording = () => run(["pkill", "-INT", "-x", RECORDER])
