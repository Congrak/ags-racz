import { interval } from "ags/time"
import { LOW_BATTERY_LEVELS } from "../../constans"
import type { BatteryInfo } from "../../globalTypes"
import { readBattery } from "../../service/battery"
import { notify } from "../../service/notifd"
import { battery, setBattery } from "../../state/island/actions/battery"
import { showOsd } from "../../state/island/actions/osd"

const POLL_MS = 5000

const warn = (previous: BatteryInfo, now: BatteryInfo) => {
    if (now.plugged) return
    const crossed = LOW_BATTERY_LEVELS.some((level) => previous.percent > level && now.percent <= level)
    if (crossed) notify("Battery low", `${now.percent}% remaining`, now.iconName, true)
}

const update = () => {
    const previous = battery.peek()
    const now = readBattery()
    setBattery(now)
    if (!previous || !now) return

    if (now.plugged && !previous.plugged) showOsd(now.iconName, now.percent / 100)
    warn(previous, now)
}

interval(POLL_MS, update)
