import { STARTUP_QUIET_MS } from "../../constans"

let ready = false
setTimeout(() => (ready = true), STARTUP_QUIET_MS)

/** False while the services are still reporting their first values. */
export const isReady = () => ready
