# Kepler-Frontier-

Independent **Grok-led** design and implementation track for KEPLER REACH / Haven Equatorial Frontier.

This repository is intentionally separate from [`komfypools/KPR_Frontier`](https://github.com/komfypools/KPR_Frontier) so experiments, town redesign, and tooling here are not bound to that repo’s milestone gates or parallel LLM workstreams.

## Relationship to KPR_Frontier

| | KPR_Frontier | **This repo** |
|--|--------------|---------------|
| Role | Upstream live client history, CyTube packaging, shared SpaceTool CI | Design lab + optional implementation sandbox |
| Runtime authority | Versioned `KEPLER-REACH_*.js` releases | Analyzed as reference; pin copies only when needed |
| Town content | **Cleared in v0.6.181** for redesign | Plan and rebuild direction live here |

## Current baseline

- **Analyzed runtime:** v0.6.192 (see [docs/analysis/RUNTIME_v0.6.192_ANALYSIS.md](docs/analysis/RUNTIME_v0.6.192_ANALYSIS.md))
- **Town site:** empty by design since 0.6.181 — favorable for a coherent frontier railhead rebuild
- **District plan:** [docs/town/](docs/town/)

## Directory map

```text
docs/analysis/     Runtime and API findings
docs/town/         Frontier town concept, parcels, building contract, jump bookmarks
tools/             Automation (jump checks, capture helpers) — grow as needed
v-0-6-XXX/         Optional vendored runtime snapshots
experiments/       Disposable building slices (future)
```

## Camera jumps (live game)

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-190, 110, -680],
  targetM:   [-216.6, 90, -715.5],
  durationMs: 1200,
  easing: "linear"
});
```

Full list: [docs/town/04_JUMP_BOOKMARKS.md](docs/town/04_JUMP_BOOKMARKS.md)

## Rules

- Prefer evidence over aspiration.
- Do not delete Git history or release artifacts without explicit owner approval.
- One World remains the identity/physics authority when implementing built content.
- Real buildings require doors, interiors, and registered walkable floors/roofs.

## Status

**Seeded** with runtime analysis + town design package. First building slice is next when green-lit.
