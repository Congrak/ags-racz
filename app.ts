import { createBinding, For } from "ags"
import app from "ags/gtk4/app"
import style from "./style.scss"
import { handleRequest } from "./src/requests"
import Bar from "./src/widget/Bar"
import Dimmer from "./src/widget/Dimmer"
import Reveal from "./src/widget/Reveal"
import "./src/watchers"

app.start({
    css: style,
    requestHandler: handleRequest,
    main() {
        const monitors = createBinding(app, "monitors")
        // one per monitor, also when they are plugged in later
        // before the island, so it stays under it
        For({ each: monitors, children: Reveal, cleanup: null })
        For({ each: monitors, children: Bar, cleanup: null })
        For({ each: monitors, children: Dimmer, cleanup: null })
    },
})
