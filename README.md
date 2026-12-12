# Bits Collector

**First Light** is the playable first stage of a desktop incremental game. Ignite the signal, choose which of three colors to learn first, combine pairs, then record a build and start another one alongside it. Build around that recording to produce white light and reach 10¹⁷ current bits with an echo playing. Victory unlocks free play.

## Run locally

```sh
docker --context rootless compose up -d preview
```

Open [the local preview](http://127.0.0.1:18532/). Vite updates the page as files change. This development service binds to loopback. A private Tailscale Serve proxy can forward HTTPS to that port. The allowed hostname lives in [vite.config.ts](vite.config.ts).

```sh
docker --context rootless compose exec preview bun test
docker --context rootless compose exec preview bun --bun run check
docker --context rootless compose exec preview bun --bun run build
docker --context rootless compose exec preview bun scripts/strategy.ts
docker --context rootless compose exec preview bun run balance --focus
```

The build targets Cloudflare. Deploying is a separate step.

## Play and test

- Press Space to ignite and to collect the first core. Use P for subsequent manual resets. The first color makes collection automatic.
- Use 0 for Collection, R G B Y C M for open colors and E for Echoes. Press ? for help. New branches require a deliberate click.
- The browser stores progress locally, including up to eight hours of offline production. Export a save from Settings before testing a different build. A private browser window starts a separate game on the same origin.
- [Stage design and implementation](docs/first-light.md) covers choices, interactions, and the reset contract.
- [Prestige Tree analysis](docs/prestige-tree.md) examines progression, resets, and strategy across all seven rows, with [reproducible experiments](docs/prestige-tree-experiments.md). Both documents are in French.
- [Pacing simulations](docs/simulation.md) describes the 36 routes and decision profiles.
- [Rendering and time](docs/rendering.md) explains the display loop and timing checks.
