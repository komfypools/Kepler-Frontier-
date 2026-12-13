# District plan and parcels

## Context

Upstream **v0.6.181** cleared the Haven town buildings. Pre-clear SpaceTool positions (2026-12-12) remain useful as **railhead neighborhood anchors**:

| Legacy ID | Name | Approx world position M |
|-----------|------|-------------------------|
| `haven:building:moon-man-s-rx` | Moon Man's Rx | `[-216.6, 89.9, -715.5]` |
| `haven:building:sancho-s-armory` | Sancho's Armory | `[-227.1, 31.8, -742.9]` |
| `haven:building:whizz-dance-house` | Whizz (legacy) | `[-218.8, 52.3, -791.8]` |

Related infrastructure still in the wider world: coastal shipping dock, orbital station, railway stations.

## Proposed district

**District ID:** `haven:district:frontier-railhead`

| Parcel ID | Occupant | Footprint (m) | Stories | Notes |
|-----------|----------|---------------|---------|-------|
| `parcel:main-01` | Sancho's Armory | 14 × 12 | 2 + roof | Anchor false-front |
| `parcel:main-02` | Moon Man's Rx | 12 × 10 | 1 + loft + roof | Clinic |
| `parcel:main-03` | Whizz Waffle Hut | 16 × 14 | 2 + roof | Food + seating |
| `parcel:main-04` | Gadget Shoppe | 12 × 11 | 1 + roof | New; alley door |
| `parcel:street` | Boardwalk | ~80 × 6 | — | Shared walkable |
| `parcel:station` | Rail station | 40 × 20 | 1 + platform | On rail spine |
| `parcel:rail-corridor` | Track clearance | centerline ±8 m | — | No building mass |
| `parcel:ranch` | Lemmy's Ranch | 60 × 50 yard | house 2 / shed 1 | Off-street trail |
| `parcel:spacedock` | Orbital spacedock | apron + pad | decks | Hard surface |
| `parcel:sea-dock` | Sea-spacedock | pier + yard | decks | Shore logistics |
