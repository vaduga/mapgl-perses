# Mapgl for Perses

Mapgl turns one Perses `JsonQuery` into an interactive node graph. It lays out the graph with MSAGL, draws direct and multi-hop connections, and lets you inspect the JSON behind each node and edge.

![Mapgl graph panel running in Perses](src/img/screenshot_0.png)

## Run the demo with Docker

You need Git and Docker with Compose. Docker installs the JavaScript dependencies and runs Perses. You can skip the local npm steps below.

From a directory where you keep projects, clone both repositories side by side. Skip either clone command if you already have that checkout.

```sh
git clone https://github.com/vaduga/mapgl.git
git clone https://github.com/vaduga/mapgl-perses.git
cd mapgl-perses
docker compose up -d --build
docker compose logs -f dev
```

When the logs show `Demo:`, open the [demo dashboard](http://localhost:8090/projects/mapgl/dashboards/mapgl-demo). Press Ctrl+C to stop following the logs. The demo keeps running until you run `docker compose down`.

The [JSON fixture](fixtures/graph.json) contains 10 nodes and 12 logical edges. Hover over the Worker → Metrics segment to highlight the entire Gateway → API → Queue → Worker → Metrics route.

The dev service runs Perses and Rsbuild together. It registers the plugin and CUE schema, provisions the JSON datasource, and restores the [demo dashboard](provisioning/dashboard.json) on each start. Save experiments in a separate dashboard.

## Updating an existing Docker setup

The default stack watches local sources and mounts the core source and package manifest read-only. Named volumes hold dependencies and Perses data. **After every frontend rebuild, run `docker compose restart dev` before browser validation** to refresh the federation manifest. Wait for registration, then reload the dashboard.

After dependency changes, refresh the container’s installed packages.

```sh
docker compose stop dev
docker compose run --rm --no-deps dev npm install --no-audit --no-fund
docker compose up -d --build
```

Use the same host to check the built bundle or return to live development.

```sh
# Build and serve the optimized bundle
MAPGL_PERSES_BUILT=true docker compose up -d --force-recreate dev

# Return to live rebuilding
docker compose up -d --force-recreate dev

# Stop the stack and retain volumes
docker compose down
```

## Prepare a query

Choose the Mapgl panel and configure exactly one JSON query. Return an array of objects. Use JSONata in the query to reshape nested responses. This example draws one route from Browser through API to Database, plus an isolated node.

```json
[
  { "id": 0, "target": ["api", "db"], "label": "Browser", "durationMs": 42 },
  { "id": "api", "target": null, "label": "API" },
  { "id": "db", "target": null, "label": "Database" },
  { "id": "isolated", "target": null }
]
```

- **Node IDs** accept nonblank strings and finite numbers, including zero. Repeat a source ID on separate rows to connect it to several targets. The first row supplies the node properties.
- **Targets** accept a single ID or an array of at least two IDs. Mapgl prepends the source when omitted. Supply a node row for every ID on the route. An unresolved intermediate node is skipped. An unresolved final target drops the connection. Graph diagnostics identify these problems.
- **Terminal and isolated nodes** can have a missing, null or empty-string target. At least one row in a nonempty result must contain the mapped target field.
- **Invalid input** such as a target object or an array with invalid IDs fails validation. Input and layout failures retain the previous graph. A successful empty array clears it.

## Configure the Graph editor

Field names refer to literal top-level JSON keys, including keys containing dots. For the example above, set **Middle edge label field** to `durationMs` and focus the route to see `42`.

| Setting | Saved key | Behavior |
| --- | --- | --- |
| Node ID field | `nodeIdField` | Required. Defaults to `id`. |
| Target field | `targetField` | Required. Defaults to `target`. |
| Label field | `labelField` | Defaults to `label`. Use strings. Missing, null or blank labels fall back to the node ID. |
| Middle edge label field | `edgeLabelField` | Optional label along the connection. |
| Side A label field (source) | `sideALabelField` | Optional label at the source. |
| Side B label field (target) | `sideBLabelField` | Optional label at the target. |
| Edge routing | `edgeRouting` | `Splines` by default, or `Rectilinear`. |
| Node cards | `nodeCards` | Reserves space for cards in the layout. Off by default. |
| Arrow | `arrow` | Forward (`1`, default), Reverse (`-1`), Both (`2`) or None (`0`). |
| Edge labels and animation always on | `edgeLabels` | Shows labels and animates eligible edges while idle. Off by default. |

Edge labels accept strings and finite numbers. Focus reveals configured labels and limits animation to focused edges. Animation follows the arrow direction. **Both** animates outward from the midpoint and **None** keeps edges static.

## Explore the graph

- **Inspect** a node or edge by hovering. Click to pin its tooltip. Expand incoming or outgoing connections and select a connection to inspect its fields. Hover elsewhere for a temporary preview, then move away to restore the pin.
- **Focus** a node to highlight its immediate neighbors and connecting edges. Clicking a route selects its source and focuses the whole connection. Closing the tooltip preserves selection. Clicking blank canvas clears it.
- **Change visibility** in **Graph display**. Toggle **Nodes**, **Labels** and **Edges** independently. **Routed** switches between routed connections and arcs. Legend buttons toggle node groups. Clearing the last group restores all groups.
- **Pan and zoom** to explore. The viewport fits again when topology changes. Refreshes with unchanged topology preserve the camera. Display choices persist across refreshes and reset on remount.

The panel supports one abstract graph layer. Geographic maps, search, multiple layers and field overrides are outside the current editor.

## Local development with npm (optional)

The [Perses shell](src/panels/mapgl/MapglComponent.tsx) hosts the editor, canvas and controls. The local `@vaduga/mapgl-perses-adapter` workspace [binds JSON rows](perses-adapter/src/input.ts) and [owns the panel session](perses-adapter/src/session.ts), including the controller, layout worker and renderer. The shell reads frames through `useRenderFrame`. The OSS core owns topology, rendering, highlighting and shared UI.

The `@vaduga/mapgl-core` dependency points to the sibling checkout at `../mapgl/panel-core` using `file:../mapgl/panel-core`. Keep the Perses shell’s Deck.gl dependencies on the same release as the shared core so source imports use one WebGL shader runtime. TypeScript, Vitest and Rsbuild resolve public source entry points through the `development` export condition. Rsbuild prefers the shell’s dependencies and Vitest deduplicates shared runtimes. This setup also builds optimized bundles directly from source.

```sh
npm install --no-audit --no-fund
npm test
npm run typecheck
npm run check:boundary
npm run build
```

Use `npm install` to reconcile package metadata from the sibling core checkout when it advances. The boundary check verifies the direct core checkout and checks for Grafana and private dependencies. The build writes the federation bundle and layout worker to `dist/`. See the [Dockerfile](docker/Dockerfile) for pinned tool versions.
