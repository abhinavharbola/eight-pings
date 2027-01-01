# Eight Pings

Survey a fictional channel with eight sonar readings. Plot a course and find out whether your ship has at least 4 m of water at every point.

Eight Pings runs entirely in the browser. It uses React, TypeScript, Canvas, SVG and Vite. No server-side inference, API keys or GPU are required.

## Run locally

Use Node 22.12 or newer with npm. From the directory containing package.json, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Append `?seed=3` to replay the starting map or `?seed=4` for a chart where the straight crossing succeeds. The seed reproduces terrain only. Reloading starts a fresh attempt.

## Play

1. Select **Ping** and choose a point inside the dotted boundary. A duplicate or invalid measurement costs nothing.
2. Compare **Depth** and **Uncertainty**. The chart estimates the depth between measurements. SD is the standard deviation in metres. The shaded band shows one SD around the estimated route depth. Watch for places where it reaches above the dashed 4 m line.
3. Select **Plot route** to add waypoints. Tap a waypoint again to delete it. A different point in the same column moves it. Undo edit reverses a route change, including clearing the route. Pings are permanent for the attempt.
4. Select **Set sail** to watch the boat attempt your route. The boat stops at the first grounding or at the flag. Compare the revealed course with a safe path in mint. Choose **Retry chart** to experiment with the same terrain.

Use Tab to focus the map, arrow keys to move and Enter to apply the current tool.

## Stars and preferences

Each chart offers three stars. Arrive safely to earn one. Earn another for using at most six pings, and another for staying within two extra diagonal moves of the shortest safe crossing. Grounding earns zero. You can improve your rating on a retry.

The sun or moon button switches themes. Your system preference sets the initial theme. Local storage remembers manual theme choices and the best rating per seed when available. The crossing animation respects reduced motion and can also be skipped.

## Project structure

| File | Responsibility |
| --- | --- |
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
| src/Game.tsx | Round state and game controls |
| src/main.tsx | Application shell, seed handling and help |
| tests/engine.test.ts, tests/rating.test.ts | Simulation, rules and scoring tests |

The terrain generator rejects impossible crossings. Before commitment, the prediction function receives only the selected readings. Both ports are known at 7 m. The map uses a 41 by 25 grid and a squared-exponential kernel with length scale 5 cells, prior depth 4.5 m and standard deviation 2 m. Because impossible maps are rejected, model uncertainty is approximate. It is not a probability of completing the route.

The ship moves one column east per step and may change rows by at most one. The course and the grounding check use the same 41 grid points. The smooth shading between cells is visual interpolation. Land in the unreachable corners is decorative. This is a game with synthetic terrain.

## Verify and build

```sh
npm test
npm run build
npm run preview
```

The build runs the TypeScript checker and creates a static site in `dist/`. Relative asset URLs support GitHub Pages project subpaths. Publish the contents of the build output through a Pages build workflow. No automatic deployment is configured. Commit the source and package-lock.json, and keep node_modules and dist out of Git.

## Next playtest

Watch whether players use uncertainty to decide where to ping. Ask them to explain the first grounding before showing a hint. The next iteration can compare their survey choices with automatic sampling on the same seed.
