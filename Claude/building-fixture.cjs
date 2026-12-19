"use strict";
// A known-good two-room building in feature-local metres, with matching physical proxies.
const ID = "haven.building.hall";
function goodBuilding() {
  const o = ID;
  const design = {
    rooms: [{ id: "hall", minM: [-8, -6], sizeM: [16, 12], floorY: 0, heightM: 4 }, { id: "office", minM: [-8, 6], sizeM: [8, 6], floorY: 0, heightM: 4 }],
    doors: [
      { id: "front", from: "outside", to: "hall", axis: "z", positionM: [0, -6], widthM: 2.4, heightM: 3.2, sillM: 0.05 },
      { id: "office-door", from: "hall", to: "office", axis: "z", positionM: [-4, 6], widthM: 1.6, heightM: 3.2, sillM: 0 }
    ],
    furniture: [
      { id: "table", kind: "table", roomId: "hall", centerM: [4, 0], sizeM: [2.4, 1.2, 0.8], interactable: true },
      { id: "chair-1", kind: "chair", roomId: "hall", centerM: [2.4, 0], sizeM: [0.5, 0.5, 0.9] },
      { id: "chair-2", kind: "chair", roomId: "hall", centerM: [5.6, 0], sizeM: [0.5, 0.5, 0.9] },
      { id: "couch", kind: "couch", roomId: "hall", centerM: [-5, 2], sizeM: [2.0, 0.9, 0.9], interactable: true },
      { id: "counter", kind: "counter", roomId: "hall", centerM: [5, -4.5], sizeM: [3, 0.7, 1.0], interactable: true },
      { id: "desk", kind: "desk", roomId: "office", centerM: [-4, 9], sizeM: [1.6, 0.8, 0.78], interactable: true }
    ],
    npcs: [
      { id: "keeper", roomId: "hall", positionM: [3, 3], heightM: 2.0, role: "shopkeeper", appearance: { preset: "keeper", seed: 11 } },
      { id: "visitor", roomId: "hall", positionM: [-5, -2], heightM: 1.9, role: "visitor", appearance: { preset: "traveller", seed: 7 } }
    ]
  };
  const box = (cx, cy, cz, sx, sy, sz) => ({ positionM: [cx, cy, cz], sizeM: [sx, sy, sz] });
  const geometry = {
    [o + ".floor"]: box(0, -0.15, 3, 16, 0.3, 18),
    [o + ".wall-n"]: box(0, 2, 12, 16, 4, 0.3), [o + ".wall-w"]: box(-8, 2, 3, 0.3, 4, 18), [o + ".wall-e"]: box(8, 2, 3, 0.3, 4, 18),
    [o + ".front-l"]: box(-4.6, 2, -6, 6.8, 4, 0.3), [o + ".front-r"]: box(4.6, 2, -6, 6.8, 4, 0.3),
    [o + ".mid-l"]: box(-6.4, 2, 6, 3.2, 4, 0.3), [o + ".mid-r"]: box(2.4, 2, 6, 11.2, 4, 0.3)
  };
  const c = id => ({ id: o + "." + id, role: "collider", ownerId: o });
  const physical = { collision: ["wall-n", "wall-w", "wall-e", "front-l", "front-r", "mid-l", "mid-r"].map(c), support: [{ id: o + ".floor", role: "support-surface", ownerId: o }], navigation: [], interactions: [] };
  return { design, geometry, physical };
}
function definitionFor(building = goodBuilding(), over = {}) {
  return { schema: "kepler-world-feature/1", id: ID, name: "Test Hall", kind: "building", version: 1, parentId: "haven.body.root", bodyId: "haven", coordinateFrame: "body-local", units: "m",
    transform: { frame: "body-local", positionM: [10, 0, 20], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] },
    bounds: { frame: "body-local", aabb: { min: [-8, 0, -6], max: [8, 4, 12] } }, physical: building.physical,
    lifecycle: { state: "defined", removalPolicy: "cascade" }, metadata: { design: building.design, geometry: building.geometry }, ...over };
}
module.exports = { ID, goodBuilding, definitionFor };
