# KEPLER REACH v0.6.192 — Runtime analysis (Grok track)

**Source:** `https://github.com/komfypools/KPR_Frontier` → `v-0-6-XXX/KEPLER-REACH_v0.6.192.js`  
**Size:** ~1.28 MB · ~19 252 lines  
**Analyzed for:** independent frontier-town rebuild track in `Kepler-Frontier-`  
**Date:** 2026-12-13  

This document is **not** bound to KPR_Frontier milestone gates. It records what the live client script actually does so this repo can design and later implement built content deliberately.

---

## 1. Executive findings

1. **The Haven town site is intentionally empty.** Changelog and site constructor state that **v0.6.181 cleared buildings, streets, fixtures, and decor** ahead of a full redesign. The construction helper still defines `surfaceFrame` / `place` / `box` / `cylinder` with solid-collider tagging, then does nothing with them for town massing.

2. **Shop systems are residual UI, not architecture.** `moonRxRef`, `sanchosArmoryRef`, and `whizzDanceRef` are declared and remain `null`. HUD buttons and shop panels still exist and distance-check against those refs (so they never show). Catalog data is economy/UI, not geometry.

3. **One World is real and usable.** `registerWorldEntity` / `registerPhysicalWorldEntity` / `WorldService` provide identity, tags, transforms, spatial query, and removal. Physical colliders and walkable surfaces are separate registries bridged by tags and discovery.

4. **Camera navigation is production-ready for survey.** `CameraNavigationService.navigate({ positionM, targetM, upM?, durationMs?, easing })` with `linear` | `smooth` | `cubic-in-out`, hold-final-pose, cancel, snapshot. Exposed as `KeplerReach.cameraNavigation` and `KeplerReach.live.camera`.

5. **Surveyor + SpaceTool are the measurement layer.** In-page Surveyor (pick, measure, export) was heavily iterated through v0.6.181–0.6.192. `spatialInspection.inspect()` builds `kepler-spatial-inspection/2` reports including building-feature metadata when present.

6. **Lemmy’s Ranch is systems-deep, place-shallow.** Cultivation plots, market, NPC dialogue, and credits live under ranch systems with One World plot registration (`owner: "lemmy-ranch"`). Stronger than the cleared town shops — logic settlement more than built homestead district.

7. **Rail and docks still exist as infrastructure.** Railway stations register as `railway-station`. Coastal shipping dock and orbital station entities remain in the wider world. Town-site station platform was kept for train stops when the town was cleared.

8. **Implication for this repo:** We are not fighting dense legacy town meshes. We are designing into a **cleared pad** with working One World, camera, survey, rail spine, and ranch economy hooks.

---

## 2. One World surface (implementation hooks)

| API | Role |
|-----|------|
| `WorldService.registerEntity(object, profile)` | Logical identity + hierarchy + tags + state |
| `WorldService.registerPhysicalEntity(...)` | Semantic physical tagging then register |
| `WorldService.removeEntity(id)` | Lifecycle teardown |
| `WorldService.querySpatial` / `nearestSpatial` | Spatial queries |
| `WorldService.setEntityTransform` / `setEntityState` | Live updates |
| `physics.registerSupportSurface(mesh, id)` | Walkable registration |
| Collider path | `userData.krSolidCollider = true` on meshes, plus discovery publication |

**Building-feature audit (inspector):** when entity metadata includes a features inventory, missing `doors` / `windows` are warnings; missing `walls` / `roof` / `floor` / `interior` are errors. Absent metadata is **UNVERIFIED**, not proof of absence.

---

## 3. Camera jump contract

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [x, y, z],
  targetM:   [x, y, z],
  durationMs: 1200,
  easing: "smooth" // or "linear" | "cubic-in-out"
});
window.KeplerReach.live.camera.snapshot();
```

World space, metres. Camera-only. Max duration 60 s.

---

## 4. Settlement-related state in source

| System | Present? | Notes |
|--------|----------|-------|
| Town buildings mesh | **Cleared (0.6.181)** | Empty redesign site |
| Shop HUD / catalogs | Residual | Refs null; panels unused in play |
| Landing site helpers | Yes | `surfaceFrame`, `place`, `box`, `cylinder` ready |
| Railway | Yes | Stations + support surfaces |
| Lemmy ranch economy | Yes | Plots, market, NPC |
| Spaceport / docks | Yes (world) | Separate from cleared town pad |
| Spatial inspection | Yes | Full report pipeline |
| Surveyor | Yes | Field measure + export |

---

## 5. Design philosophy for this track

1. Treat the cleared town as a feature, not a temporary hole.
2. Construction contract before art: One World ID, solid, walkable floors/roof, doors as apertures, unique interiors.
3. One vertical slice first (e.g. Sancho’s shell), then stamp the street.
4. Attach Lemmy’s built homestead to existing cultivation/market IDs.
5. Automate survey loops here without requiring KPR_Frontier PR approval.

---

## 6. Next steps

1. Optional read-only pin of `KEPLER-REACH_v0.6.192.js` under `v-0-6-XXX/`.
2. Refresh town XYZ after a live 0.6.192 survey.
3. `tools/jump-check` against `docs/town/waypoints.json`.
4. `experiments/building-slice-01` data + implementation path.

## 7. Evidence limits

- Source/static analysis plus prior live sessions on older releases.
- Confirm CyTube serves 0.6.192 via live `runtimeRelease` before treating session data as current.
- Cleared town means pre-clear shop positions are planning anchors only.
