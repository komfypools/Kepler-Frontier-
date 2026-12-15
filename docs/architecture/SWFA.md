# Space Western Frontier Architecture (SWFA)

**Schema version:** `swfa-building/1`  
**Status:** active contract for playable Main Street buildings  
**Runtime consumer:** `buildFromSpec(spec)` in KEPLER-REACH (v0.6.210+)

## Goals

- Buildings are **walkable stories**, not façade billboards.
- Topology is a **room graph**; meshes are a projection.
- Metrics match the explorer capsule (`height ≈ 2.0`, `radius ≈ 0.42`).
- Philosophy updates via **schema / pattern / JSON**, not one-off mesh snowflakes.

## Non-goals (for now)

- Unconstrained BSP as the source of Main Street plans
- Full mission/space double grammars
- Exterior-only shape grammars without an access graph

## Metrics (`swfa/1`)

| Token | Value | Notes |
|-------|-------|--------|
| `doorW` | 1.6 m | Clear opening width |
| `doorH` | 2.8 m | Clear opening height |
| `wallT` | 0.35 m | Single shell; avoid coplanar stacks |
| `storeyH` | 4.0 m | Interior wall height |
| `aisleMin` | 2.5 m | Primary circulation clear width |

## Patterns

### `false-front-mixed-use` (default)

Enfilade circulation:

```text
porch --front--> shop --door--> kitchen --door--> bedroom
                                              \--door--> wet
```

- Street: false front, boardwalk/porch, public shop
- Rear: private living
- Optional loft above shop
- Dress: counter + gun display **entry-left** (left when facing into the building); center aisle open to rear door

### Future patterns

- `saloon` — long hall + back room
- `bunkhouse` — common room + bunks
- `general-store` — shop + stock + optional rear office

## BuildingSpec shape

See `schemas/swfa-building.schema.json` and examples under `buildings/`.

Required ideas:

- `graph.nodes` — id, type, optional target area
- `graph.edges` — `a`, `b`, `opening` (`door` | `none`), optional `role` (`front` | `back`)
- `metrics` — door/wall/storey (defaults from schema)
- `dress` — per-room prop rules (`entry-left`, etc.)
- `spawnLocal` — inspect/VISIT spawn in building local space

## Validation gates

1. Access graph connected from the node reached by the `front` edge
2. Every `opening: door` has clear volume ≥ door metrics
3. No solid prop intersects primary aisle or door volumes
4. Single exterior shell (no coplanar double walls)
5. Live CyTube walk: porch → every player room

## Update policy

- Philosophy / metrics change → bump `swfa-building/N`, update this doc, migrate patterns
- One building tweak → edit that building JSON only
- Engine capability change → runtime `buildFromSpec` + new KEPLER-REACH version

## Golden instance

- `buildings/sanchos-armory.json` — Sancho’s Armory (shop + kitchen + bedroom + wet + loft)

## Added compounds (v0.6.211)

### BlackHole's Gas-Mart (`buildings/blackholes-gas-mart.json`)
Forecourt pumps, neon sign, space seahorses, space wagon team, cashier + dancers + driver NPCs.

### Moon Mans Rx Gadgets and Ice (`buildings/moon-mans-rx.json`)
Ice-block + sheet-metal shop, fence, bathroom, detached dungeon with bounty prisoners; Moon Man pig-humanoid proprietor.
