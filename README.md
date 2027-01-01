# Eight Pings

Find a drifting raft before your sonar runs out of power. Compare your decisions with a computer rival on the same mission. The original navigation puzzle is available under **Passage**.

Eight Pings runs entirely in the browser. It uses React, TypeScript, Canvas, SVG and Vite. No server-side inference, API keys or GPU are required.

## Run locally

Use Node 22.12 or newer with npm. From the directory containing package.json, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. The default mission is **Rescue** on Swell, chart 3. The single-file build also runs directly in a browser.

## Rescue

Two conflicting sightings mark the starting search area. Aim anywhere on the water for free. Confirm an action to spend power. You have eight charges and need at least two for a rescue.

| Action | Cost | Result |
| --- | --- | --- |
| Ping | 1 | Noisy distance from the selected point, rounded to a cell and perturbed by at most one |
| Bearing | 2 | A compass sector spanning 45 degrees, or direct contact |
| Rescue | 2 | Search every cell centre inside the disk. A hit ends the game. A miss excludes that area before drift |

If the mission continues, the raft may move one cell after every action, even a failed rescue. The ring or wedge describes the previous observation. The gold areas on the map indicate the highest relative probabilities after drift. **Pickup** sums the current probability inside your rescue disk. Use **1**, **2** and **3** for the tools, then focus the map and use the arrow keys and Enter. **Hint** aims the rival's recommendation without spending power.

| Sea | Drift chance before coastline checks | Probability of each signed range error before clipping | Pickup radius |
| --- | --- | --- | --- |
| Calm | 25% | 10% | 2.5 cells |
| Swell | 53% | 20% | 2 cells |
| Gale | 75% | 30% | 1.5 cells |

The search model is a discrete Bayesian filter on a 27 by 17 grid. Two weighted Gaussian peaks form the prior over water. The filter multiplies by each observation likelihood, propagates mass through the drift model and normalizes. The prevailing current turns every two actions. A drifting raft follows that direction 60% of the time and either neighbouring direction 20% each. Blocked moves stay in place.

The rival receives the same starting raft, drift and noise rolls by turn. It uses only its public probability map to choose actions. It maximizes the entropy of possible ping replies until the best pickup chance reaches 68% or only rescue power remains. It never takes bearings. Rescue with more power left to win. Select either run and scrub the replay to compare the raft's location, prior pickup odds and remaining power at each turn. Retries use the same hidden scenario.

## Missions and progress

Open **Missions** to play the UTC daily rescue on Swell, jump to a chart number, return to five recent missions or copy a link. Web links use `?mode=rescue&level=gale&seed=3`. A legacy link such as `?seed=3` still opens Passage. The offline build uses a hash instead, such as `#mode=rescue&seed=3&level=swell`. Only mission settings are shared.

When browser storage is available, Rescue saves each chart and difficulty separately, including completed runs and the best remaining power. Passage restores sonar readings and waypoints in planning mode. Edit history lasts until the chart closes. Theme and optional Rescue sounds are local preferences. Browser storage for offline files can vary by browser and file path.

## Passage

1. Select **Ping** and choose a point inside the dotted boundary. A duplicate or invalid measurement costs nothing.
2. Compare **Depth** and **Uncertainty**. The chart estimates the depth between measurements. SD is the standard deviation in metres. The shaded band shows one SD around the estimated route depth. Watch for places where it reaches above the dashed 4 m line.
3. Select **Plot route** to add waypoints. Tap a waypoint again to delete it. A different point in the same column moves it. Use Undo and Redo to revise route edits, including clearing the route.
4. Select **Set sail** to watch the boat attempt your route. The boat stops at the first grounding or at the flag. Compare the revealed course with a safe path in mint. Choose **Move last ping** to replace one reading while keeping your route, or **Retry chart** for a fresh attempt.

Use Tab to focus the map, arrow keys to move and Enter to apply the current tool.

### Stars and preferences

Each chart offers three stars. Arrive safely to earn one. Earn another for using at most six pings, and another for staying within two extra diagonal moves of the shortest safe crossing. Grounding earns zero. You can improve your rating on a retry.

The sun or moon button switches themes. Your system preference sets the initial theme. Local storage remembers manual theme choices and the best rating per seed when available. The crossing animation respects reduced motion and can also be skipped.

## Project structure

| File | Responsibility |
| --- | --- |
| src/engine/rescue/ | Mission generation, Bayesian inference, seeded simulation and rival strategy |
| src/rescue/ | Search map, mission controls, replays, sound effects and progress |
| src/navigation.ts | Mission links, daily seed and recently visited charts |
| src/engine/grid.ts | Geometry, movement bounds and model constants |
| src/engine/terrain.ts | Seeded Gaussian field conditioned on two ports |
| src/engine/model.ts | Gaussian process posterior from port depths and player readings |
| src/engine/course.ts | Waypoints, route interpolation and full-information feasibility check |
| src/engine/survey.ts | Measurement and crossing rules |
| src/engine/rating.ts | Star thresholds and comparison with the shortest safe course |
| src/Profile.tsx | Route forecast, uncertainty band and actual depth |
| src/Vessel.tsx | Voyage animation and reduced-motion handling |
| src/Headland.tsx | Day and night lighthouse scene |
| src/preferences.ts | Optional local settings and records |
| src/render.ts | Canvas layers and pointer coordinates |
| src/Chart.tsx | Map interaction, overlays and live readout |
| src/Game.tsx | Passage state and controls |
| src/main.tsx | Application shell, seed handling and help |
| tests/ | Simulation, inference, scoring and mission link tests |

The terrain generator rejects impossible crossings. Before commitment, the prediction function receives only the selected readings. Both ports are known at 7 m. The map uses a 41 by 25 grid and a squared-exponential kernel with length scale 5 cells, prior depth 4.5 m and standard deviation 2 m. Because impossible maps are rejected, model uncertainty is approximate. It is not a probability of completing the route.

The ship moves one column east per step and may change rows by at most one. The course and the grounding check use the same 41 grid points. The smooth shading between cells is visual interpolation. Land in the unreachable corners is decorative. This is a game with synthetic terrain.

## Verify and build

```sh
npm test
npm run build
npm run preview
```

The build runs the TypeScript checker and creates a static site in `dist/`. Relative asset URLs support GitHub Pages project subpaths. Publish the contents of the build output through a Pages build workflow. No automatic deployment is configured. Commit the source and package-lock.json, and keep node_modules and dist out of Git.

## Standalone build

Run `npm run standalone` to rebuild the game and create `dist/eight-pings.html` with scripts, styles, fonts and third-party notices embedded. Copy that file out of `dist/` before the next production build clears the directory.
