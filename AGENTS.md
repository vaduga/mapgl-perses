# Mapgl for Perses

Read [README.md](README.md) before making changes. This public panel renders one `JsonQuery` as one abstract graph layer with MSAGL layout.

## Code ownership

- Keep Perses plugin registration, React UI, settings and host theme integration in `src/panels/mapgl/`.
- Keep JSON validation, source bindings, visual channels, tooltip data, session lifecycle and viewport policy in `perses-adapter/src/`.
- Use the public exports of `@vaduga/mapgl-core` for topology, layout, rendering, focus, visibility and shared controls. Make shared behavior changes in `../mapgl/panel-core` and follow that checkout’s instructions.
- When changing saved options, keep the editor, initial options, adapter types and defaults, [CUE schema](schemas/panels/mapgl/mapgl.cue), tests and README in sync. Keep runtime display choices local to each mounted panel.
- Keep Grafana imports, private packages and compatibility shims out of this repository. Never search for WASM sources. Use only explicitly supplied generated interfaces for any future integration.

## Development and validation

- Use npm and the existing Rsbuild module federation configuration. Preserve the `panel-core -> ../mapgl/panel-core` symlink, `file:./panel-core` dependency, adapter workspace and sibling checkout layout in Docker.
- Resolve public source exports through the `development` condition. Avoid package aliases, vendor sync and tarball generation.
- Run `npm test`, `npm run typecheck` and `npm run check:boundary` for code changes. Use `npm run build` to verify the federation bundle and worker.
- **After every frontend rebuild, run `docker compose restart dev` before browser validation.** Perses can cache the previous federation manifest. Wait for plugin registration and provisioning before opening the demo. Startup resets the demo dashboard, so use a separate dashboard for persistent edits.
