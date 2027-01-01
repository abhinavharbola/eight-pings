# Eight Pings

Survey a fictional channel with eight sonar readings. Plot a course and find out whether your ship has at least 4 m of water at every point.

This first playable build runs entirely in the browser. It uses React, TypeScript, Canvas, SVG and Vite. No server-side inference, API keys or GPU are required.

## Run locally

Use Node 22.12 or newer with npm. From the directory containing package.json, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Append `?seed=3` to replay the starting map or `?seed=4` for a chart where the straight crossing succeeds. The seed reproduces terrain only. Reloading starts a fresh attempt.

## Play

1. Select **Ping** and choose a point inside the dotted boundary. A duplicate or invalid measurement costs nothing.
2. Compare **Depth** and **Uncertainty**. The chart estimates the depth between measurements. SD is the standard deviation in metres.
3. Select **Plot route** to add waypoints. Tap a waypoint again to delete it. A different point in the same column moves it. You can return to surveying while pings remain.
4. Select **Set sail** to reveal the seabed and compare your course with a known safe path. Choose **Retry chart** to experiment with the same terrain.

Use Tab to focus the map, arrow keys to move and Enter to apply the current tool.

## Project structure

| File | Responsibility |
| --- | --- |
| src/engine/grid.ts | Geometry, movement bounds and model constants |
| src/engine/terrain.ts | Seeded Gaussian field conditioned on two ports |
| src/engine/model.ts | Gaussian process posterior from port depths and player readings |
| src/engine/course.ts | Waypoints, route interpolation and full-information feasibility check |
| src/engine/survey.ts | Measurement and crossing rules |
| src/render.ts | Canvas layers and pointer coordinates |
| src/Chart.tsx | Map interaction, overlays and live readout |
| src/Game.tsx | Round state and game controls |
| src/main.tsx | Application shell, seed handling and help |
| tests/engine.test.ts | Regression and rules tests |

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
