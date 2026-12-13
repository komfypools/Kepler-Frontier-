# Sancho's Armory (v0.6.193-sanchos)

First real building on the cleared Haven town pad (Grok / **Kepler-Frontier-** track).

## What's in the build

- Western **false-front** space-frontier armory (door, windows, interior, loft, **walkable roof**)
- **Gun wall** + expanded shop inventory (sidearms, carbines, scattergun, plasma machete, etc.)
- **Sancho** — original gruff armorer (sombrero, big mustache, bandolier). *Not* a Simpsons/licensed character.
- **Bounty hunters** (Vex Cord, Rook Nine) and **alien companions** (Zyra, Noxi) with dialogue hooks
- **One World** id `haven:building:sanchos-armory` + walkable support ids
- **Spawn** on the porch for `explorer` and `sancho` characters

## Runtime artifact

Full patched client (from upstream 0.6.192):

- **Filename:** `KEPLER-REACH_v0.6.193-sanchos.js`
- Built in the Grok project workspace under `artifacts/kepler-frontier-sanchos/`
- Also produce locally by applying `sanchos-armory.patch` onto `KEPLER-REACH_v0.6.192.js` when the full patch file is present

`CONFIG.version` becomes **`0.6.193-sanchos`**.

## Playtest / deploy

The live CyTube room only changes when this script is what the channel loads.

1. Host `KEPLER-REACH_v0.6.193-sanchos.js` (CDN, channel custom script, or inject via your Surveyor/Playwright flow).
2. Hard-refresh the room.
3. Confirm in console: `KeplerReach.version` → `0.6.193-sanchos`.
4. Spawn as **Explorer** (default) or character **Sancho** — you should appear on the armory porch.
5. Walk in, climb to loft/roof, open the shop UI near the building.

## Design notes

- Town pad was emptied in upstream v0.6.181; this fills the first parcel rather than deleting more world content.
- Next parcels: Moon Man's Rx, Whizz Waffle Hut, Gadget Shoppe, then rail/ranch/docks.
