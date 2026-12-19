"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { ID, goodBuilding, definitionFor } = require("./helpers/building-fixture.cjs");
const source = fs.readFileSync(path.join(__dirname, "../v-0-6-XXX/KEPLER-REACH_v0.6.204.js"), "utf8");
const BEGIN = "// BEGIN BUILDING_DESIGN_RULES", END = "// END BUILDING_DESIGN_RULES";
const block = source.slice(source.indexOf(BEGIN), source.indexOf(END) + END.length);
const validate = new Function(block + "\nreturn validateBuildingDesign;")();
const run = mutate => { const b = goodBuilding(); if (mutate) mutate(b); return validate(definitionFor(b)); };
const errors = issues => issues.filter(i => i.severity === "error").map(i => i.ruleId);

test("the rules block is self-contained and uses the real avatar defaults", () => {
  assert.ok(block.includes("function validateBuildingDesign") && !/\bTHREE\b/.test(block));
  assert.ok(source.includes("height:PLAYER_CAPSULE.height,radius:PLAYER_CAPSULE.radius,doorwayHeight:WORLD_SCALE.doorwayHeight,cameraClearance:WORLD_SCALE.cameraClearance"));
});
test("a well-designed building passes with no errors", () => { assert.deepEqual(run(), []); });
test("a missing design is an error", () => { assert.deepEqual(errors(validate(definitionFor(goodBuilding(), { metadata: {} }))), ["DESIGN_REQUIRED"]); });

const bad = [
  ["narrow interior door", b => { b.design.doors[1].widthM = 0.9; }, "DOOR_TOO_NARROW"],
  ["low door", b => { b.design.doors[1].heightM = 2.2; }, "DOOR_TOO_LOW"],
  ["tall step at the door", b => { b.design.doors[0].sillM = 0.4; }, "DOOR_SILL"],
  ["no exterior door", b => { b.design.doors.shift(); }, "NO_EXTERIOR_DOOR"],
  ["entrance too small for a main door", b => { b.design.doors[0].widthM = 1.6; }, "MAIN_ENTRANCE_TOO_SMALL"],
  ["door jammed against a corner", b => { b.design.doors[1].positionM = [-7.4, 6]; }, "DOOR_IN_CORNER"],
  ["door not on a wall", b => { b.design.doors[1].positionM = [-4, 5]; }, "DOOR_OFF_WALL"],
  ["unreachable room", b => { b.design.doors.pop(); }, "ROOM_UNREACHABLE"],
  ["low ceiling", b => { b.design.rooms[0].heightM = 2.6; }, "CEILING_TOO_LOW"],
  ["closet-sized room", b => { b.design.rooms[1].sizeM = [2, 2]; b.design.doors[1].widthM = 1.5; }, "ROOM_TOO_SMALL"],
  ["furniture blocking a door", b => { b.design.furniture.push({ id: "wardrobe", kind: "cabinet", roomId: "hall", centerM: [0, -5.0], sizeM: [1.5, 0.6, 2] }); }, "DOOR_APPROACH_BLOCKED"],
  ["overlapping furniture", b => { b.design.furniture[1].centerM = [3.8, 0]; }, "FURNITURE_OVERLAP"],
  ["furniture through a wall", b => { b.design.furniture[3].centerM = [-7.9, 2]; }, "FURNITURE_OUTSIDE_ROOM"],
  ["a giant chair", b => { b.design.furniture[1].sizeM = [2.4, 2.4, 3]; }, "FURNITURE_SCALE"],
  ["cramped room", b => { for (let i = 0; i < 32; i++) b.design.furniture.push({ id: "crate" + i, kind: "crate", roomId: "hall", centerM: [-7 + (i % 8) * 1.7, -3.4 + Math.floor(i / 8) * 1.7], sizeM: [1.5, 1.5, 1.0] }); }, "ROOM_CRAMPED"],
  ["interactable walled in", b => { const w = (id, c, s) => b.design.furniture.push({ id, kind: "counter", roomId: "hall", centerM: c, sizeM: s }); w("n", [-4, -4.6], [4, 0.9, 1]); w("s", [-4, -1.4], [4, 0.9, 1]); w("w", [-6.2, -3], [0.9, 3.2, 1]); w("e", [-1.8, -3], [0.9, 3.2, 1]); b.design.furniture.push({ id: "vault", kind: "cabinet", roomId: "hall", centerM: [-4, -3], sizeM: [0.8, 0.6, 1.0], interactable: true }); }, "FURNITURE_UNREACHABLE"],
  ["tiny NPC", b => { b.design.npcs[0].heightM = 1.0; }, "NPC_SCALE"],
  ["NPC with no look", b => { delete b.design.npcs[0].appearance; }, "NPC_APPEARANCE"],
  ["NPC inside furniture", b => { b.design.npcs[0].positionM = [4, 0]; }, "NPC_PLACEMENT"],
  ["NPC crowd", b => { b.design.rooms[1].sizeM = [3, 3]; b.design.doors[1].widthM = 1.5; for (let i = 0; i < 3; i++) b.design.npcs.push({ id: "extra" + i, roomId: "office", positionM: [-6.5, 7.5], heightM: 2, role: "x", appearance: { preset: "p" + i, seed: i } }); }, "NPC_CROWDED"],
  ["wall proxy closing the doorway", b => { b.design.doors[0].positionM = [0, -6]; b.geometry[ID + ".front-r"] = { positionM: [0, 2, -6], sizeM: [6.8, 4, 0.3] }; }, "DOOR_BLOCKED_BY_COLLISION"],
  ["room with no floor", b => { b.physical.support = []; }, "ROOM_NO_FLOOR_SUPPORT"],
  ["rooms at different heights", b => { b.design.rooms[1].floorY = 3; }, "STAIRS_NOT_MODELLED"]
];
for (const [name, mutate, rule] of bad) test("rejects: " + name, () => { const issues = run(mutate); assert.ok(errors(issues).includes(rule), "expected " + rule + ", got " + JSON.stringify(errors(issues))); });

test("a duplicated NPC look is only a warning", () => {
  const issues = run(b => { b.design.npcs[1].appearance = { ...b.design.npcs[0].appearance }; });
  assert.deepEqual(errors(issues), []); assert.ok(issues.some(i => i.ruleId === "NPC_DUPLICATE_APPEARANCE" && i.severity === "warning"));
});
test("a door lower than the game's doorway standard is a warning, not an error", () => {
  const issues = run(b => { b.design.doors[1].heightM = 2.8; });
  assert.deepEqual(errors(issues), []); assert.ok(issues.some(i => i.ruleId === "DOOR_BELOW_STANDARD"));
});
test("rules follow the avatar: a larger avatar needs bigger doors and rooms", () => {
  const issues = validate(definitionFor(goodBuilding()), { avatar: { height: 3.0, radius: 0.7 } });
  assert.ok(errors(issues).includes("DOOR_TOO_NARROW") || errors(issues).includes("DOOR_TOO_LOW") || errors(issues).includes("CEILING_TOO_LOW"));
});
