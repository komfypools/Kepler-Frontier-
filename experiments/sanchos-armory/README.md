# Sancho's Armory (v0.6.193-sanchos)

First vertical slice of the frontier town rebuild on the **Kepler-Frontier-** track.

## What shipped in the patched runtime

- Full **Western / space-frontier** false-front building on the cleared town pad
- Open **door**, **windows**, **interior counter**, **gun wall**
- **Loft** + **walkable roof** + porch (registered walkable supports when APIs allow)
- **One World** registration: `haven:building:sanchos-armory`
- **Sancho** NPC — original gruff armorer (sombrero, mustache, bandolier); not a licensed cartoon character
- **Two bounty hunters** and **two alien companions** with dialogue hooks
- Expanded **gun shop** inventory via existing Sancho shop panel
- **Player spawn** at the porch for `explorer` and `sancho` characters

## Runtime file

`v-0-6-XXX/KEPLER-REACH_v0.6.193-sanchos.js`

Derived from upstream `KEPLER-REACH_v0.6.192.js` with town-site rebuild inserted where v0.6.181 left the pad empty.

## How to playtest

1. Point CyTube channel script (or Surveyor inject) at this file instead of stock 0.6.192.
2. Load Haven on foot as **Explorer** (or character **Sancho**) — spawn should place you on the armory porch.
3. Walk in the front door; climb stairs to loft; get on the roof.
4. Approach the building for the **SANCHO'S ARMORY** shop button (existing proximity UI).
5. Confirm `KeplerReach.version === "0.6.193-sanchos"`.

## Deploy note

This repo does not automatically replace the live CyTube CDN script. Owner must publish/inject this build for the room to change.
