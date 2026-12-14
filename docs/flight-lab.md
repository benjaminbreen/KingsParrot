# Flight Lab

To try a route by hand, open **Flight Lab.html** beside the portable game. Click **Fly London** or **Fly Lisbon**. Each session starts with plot 721385 and ignores your normal saves. To test a code change, run `npm run lab` in the repository. Vite serves the same controls at `/?lab=london` and `/?lab=lisbon`.

## Reproduce a blocked crossing

Press **1** in London. Hold **W** for a little over six seconds. The original game stopped at z = 132 while the speed indicator still read 79 km/h. You should now pass the end of London Bridge at z = 185 and see the prompt to talk to Jane Barlow on Tooley Street wharf. Press **E** to land. Press **Esc** to leave.

| Key in free flight | Effect |
| --- | --- |
| 1 | Start over the river, facing the opposite bank |
| 2 | Jump to the opposite shore |
| 3 | Face the first mill |
| 4 | Start well out in the fields |
| I or F3 | Show or hide the instruments |
| 0 | Start a new measurement from here |
| P | Download the flight log as JSON |

The instruments show position in game metres, heading in radians, speed, ground and obstacle height, loaded tiles, detail tiles, queued work and renderer counts. East is positive x. South is positive z. Heading zero points north. The stall indicator turns red if the bird is trying to go forward at over 5 m/s and moves less than one metre per second for 0.4 seconds. A climb or an intentional obstruction can affect this reading.

Press **P** after a problem. Open the lab again and drop the file on it. The slider lets you compare the flight path with the obstacle height and see which keys were held. The log keeps up to 1,200 samples, normally one every five frames, and resets on a jump. It stays on your machine. Use the recorded position and keys as a starting point for a repeatable route.

## Repeatable routes

Install the matching browser builds with `npx playwright install webkit chromium`. The commands below build the offline game before each run. By default the runner uses WebKit. Append `--chromium` after the separator to use Chromium.

| Command | Coverage |
| --- | --- |
| `npm run test:flight` | Both cities, a delivery, direct navigation, one long southbound trip, returns, cruise, overhead views and travel east, west and north |
| `npm run test:flight -- --crossing` | Short London crossing regression |
| `npm run test:flight -- --live` | Hold W in real time in each city using the browser’s animation frames |
| `npm run test:flight -- --route scripts/flight-route.json` | Play the [editable example](../scripts/flight-route.json) with screenshots and assertions |
| `npm run test:lab` | Run the example, reload during a delivery, then check that the lab preserves the normal save and can export and import a trace |

The flight runs write screenshots, JSON and an interactive `report.html` under `test-results/`. The folders are `flight/` for the full check, `flight-crossing/` for the short run, `flight-live/` for real time and `flight-route/` for a custom route. Keep the report beside its screenshots. A repeat run replaces the corresponding report.

The fixed-step runner dispatches keyboard events to the packaged game. It advances the actual game loop, collisions, AI and terrain loader while drawing only at checkpoints. The graphs distinguish skipped GPU frames. Use the live run or `scripts/compare.mjs` to check frame pacing.

To make a new route, copy the example. Set `start` to x, altitude, z and heading. Each step may tap a list of keys with `press`, hold a list with `hold`, advance `frames` at `hz` and take a named `shot`. Use `mode` and `minZ` to assert the expected screen and minimum southward position.
