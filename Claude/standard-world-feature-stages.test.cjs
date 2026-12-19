"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { createWorldFeatureLifecycleAdapter } = require("../tools/world-feature/transactional-lifecycle.cjs");
const RELEASE = path.join(__dirname, "../v-0-6-XXX/KEPLER-REACH_v0.6.204.js");
const source = fs.readFileSync(RELEASE, "utf8");
const BEGIN = "// BEGIN STANDARD_WORLD_FEATURE_STAGES", END = "// END STANDARD_WORLD_FEATURE_STAGES";
const block = source.slice(source.indexOf(BEGIN), source.indexOf(END) + END.length);
const createStandardWorldFeatureStages = new Function(block + "\nreturn createStandardWorldFeatureStages;")();
const rulesBlock = source.slice(source.indexOf("// BEGIN BUILDING_DESIGN_RULES"), source.indexOf("// END BUILDING_DESIGN_RULES"));
const validateBuildingDesign = new Function(rulesBlock + "\nreturn validateBuildingDesign;")();
const { goodBuilding, definitionFor } = require("./helpers/building-fixture.cjs");

class Obj {
  constructor(name) { this.name = name || ""; this.children = []; this.parent = null; this.userData = {}; this.isObject3D = true;
    this.position = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    this.quaternion = { x: 0, y: 0, z: 0, w: 1, set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; } };
    this.scale = { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; } }; }
  add(o) { if (o.parent) o.parent.remove(o); o.parent = this; this.children.push(o); return this; }
  remove(o) { const i = this.children.indexOf(o); if (i >= 0) { this.children.splice(i, 1); o.parent = null; } return this; }
  traverse(fn) { fn(this); for (const c of this.children.slice()) c.traverse(fn); }
}
class Mesh extends Obj { constructor(name) { super(name); this.geometry = { disposed: 0, dispose() { this.disposed++; } }; this.material = { visible: true, disposed: 0, dispose() { this.disposed++; } }; } }

function makeWorld(opts = {}) {
  const scene = new Obj("scene"), entities = new Map(), sets = { collider: new Set(), support: new Set(), navigation: new Set(), interaction: new Set() }, log = [], meshes = [];
  const body = new Obj("haven-body"); scene.add(body);
  const world = {
    register(object, profile) { entities.set(profile.id, { object, profile }); object.userData.krWorldId = profile.id; return entities.get(profile.id); },
    remove(id) { log.push("remove:" + id); if (opts.failWorldRemove === id) throw new Error("injected world.remove " + id); const e = entities.get(id); if (!e) return false; for (const s of Object.values(sets)) s.delete(e.object); entities.delete(id); return true; },
    render: {
      createGroup: name => new Obj(name),
      createBoxMesh(name) { const m = new Mesh(name); meshes.push(m); return m; },
      attachToEntity(object, parentId) { const e = entities.get(parentId); if (!e) throw new Error("no active parent " + parentId); e.object.add(object); return true; },
      add(object) { scene.add(object); return object; },
      remove(object) { if (object.parent) object.parent.remove(object); return true; }
    },
    roles: {
      collider: { register(m, p) { if (opts.failRegister === p.id) throw new Error("injected register " + p.id); world.register(m, p); sets.collider.add(m); } },
      support: { register(m, id) { if (!entities.has(id)) throw new Error("support needs a registered entity"); if (opts.failRegister === id) throw new Error("injected register " + id); sets.support.add(m); } },
      navigation: { register(m, p) { if (opts.failRegister === p.id) throw new Error("injected register " + p.id); world.register(m, p); sets.navigation.add(m); } },
      interaction: { register(m, p) { if (opts.failRegister === p.id) throw new Error("injected register " + p.id); world.register(m, p); sets.interaction.add(m); } }
    }
  };
  world.register(body, { id: "haven.body.root" });
  return { world, scene, body, entities, sets, log, meshes };
}

const ID = "haven.building.hall";
function hall(over = {}) {
  const owner = ID;
  return { schema: "kepler-world-feature/1", id: ID, name: "Test Hall", kind: "building", version: 1, parentId: "haven.body.root", bodyId: "haven", coordinateFrame: "body-local", units: "m",
    transform: { frame: "body-local", positionM: [10, 0, 20], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] },
    bounds: { frame: "body-local", aabb: { min: [-6, 0, -6], max: [6, 6, 6] } },
    physical: {
      collision: [{ id: ID + ".wall-n", role: "collider", ownerId: owner }, { id: ID + ".wall-s", role: "collider", ownerId: owner }],
      support: [{ id: ID + ".floor", role: "support-surface", ownerId: owner }],
      navigation: [{ id: ID + ".nav-door", role: "navigation-obstacle", ownerId: owner }],
      interactions: [{ id: ID + ".use-door", role: "interaction-volume", ownerId: owner }]
    },
    lifecycle: { state: "defined", removalPolicy: "cascade" },
    metadata: { design: "a", geometry: {
      [ID + ".wall-n"]: { positionM: [0, 2, -5], sizeM: [10, 4, 0.3] },
      [ID + ".wall-s"]: { positionM: [0, 2, 5], sizeM: [10, 4, 0.3] },
      [ID + ".floor"]: { positionM: [0, 0, 0], sizeM: [10, 0.3, 10] },
      [ID + ".nav-door"]: { positionM: [0, 1.1, 5], sizeM: [1.2, 2.2, 0.4] },
      [ID + ".use-door"]: { positionM: [0, 1, 5.5], sizeM: [2, 2, 1] } } },
    ...over };
}
function harness(opts = {}) {
  const fw = makeWorld(opts), records = new Map(), stages = createStandardWorldFeatureStages({ world: fw.world, onStage: opts.onStage, visuals: opts.visuals, validateDesign: definition => validateBuildingDesign(definition) });
  const identityAdapter = {
    reserve(spec) { return { id: "haven.building." + spec.authoredKey, ...spec }; },
    registerFeature({ definition, object }) { fw.world.register(object, { id: definition.id }); return { entity: { id: definition.id, object } }; },
    markReserved() {}, markRetired() {}, updateDefinition() {}, reparent() { return () => {}; }
  };
  const journal = { write(r) { records.set(r.id, r); }, get(id) { return records.get(id); }, remove(id) { records.delete(id); } };
  const adapter = createWorldFeatureLifecycleAdapter({ identityAdapter, world: { remove: id => fw.world.remove(id) }, journal, stages, now: () => 1 });
  return { fw, adapter, stages, records };
}
function proxies(fw) { const out = []; for (const [id, e] of fw.entities) if (e.object.userData.krStandardProxyOf) out.push(id + "|" + [e.object.position.x, e.object.position.y, e.object.position.z] + "|" + [e.object.scale.x, e.object.scale.y, e.object.scale.z]); return out.sort(); }
function assertClean(fw) {
  assert.deepEqual([...fw.entities.keys()], ["haven.body.root"], "only the body entity may remain");
  for (const [name, set] of Object.entries(fw.sets)) assert.equal(set.size, 0, name + " consumer registrations must be empty");
  assert.equal(fw.body.children.length, 0, "no feature render root may remain attached");
  assert.equal(fw.scene.children.length, 1);
}
const build = h => h.adapter.build({ definition: hall(), authoredKey: "hall" });

test("the standard stage block is self-contained and ships in 0.6.204", () => {
  assert.ok(block.includes("function createStandardWorldFeatureStages"));
  assert.ok(!/\bTHREE\b/.test(block), "stages must depend only on the One World facade");
  assert.ok(source.includes("createStandardStages(options = {}) { return createStandardWorldFeatureStages("));
  assert.ok(source.includes("KEPLER REACH 0.6.204") && source.includes('version: "0.6.204"') && source.includes("BUILD 0.6.204"));
  assert.doesNotThrow(() => new vm.Script(source, { filename: "KEPLER-REACH_v0.6.204.js" }));
});
test("build registers every declared role with its real consumer and hides proxies", () => {
  const h = harness(); const r = build(h);
  assert.equal(r.reused, false);
  assert.equal(h.fw.sets.collider.size, 2); assert.equal(h.fw.sets.support.size, 1); assert.equal(h.fw.sets.navigation.size, 1); assert.equal(h.fw.sets.interaction.size, 1);
  const root = h.fw.entities.get(ID).object; assert.equal(root.parent, h.fw.body); assert.deepEqual([root.position.x, root.position.y, root.position.z], [10, 0, 20]);
  for (const m of h.fw.meshes) { assert.equal(m.material.visible, false); assert.equal(m.parent, root); }
});
test("retire clears every consumer, detaches the root, disposes proxies, and repeated retire is safe", () => {
  const h = harness(); build(h);
  assert.equal(h.adapter.retire(ID).retired, true); assertClean(h.fw);
  for (const m of h.fw.meshes) { assert.equal(m.geometry.disposed, 1); assert.equal(m.material.disposed, 1); }
  assert.doesNotThrow(() => h.adapter.retire(ID));
});
test("a failure injected at every construction stage leaves nothing behind", () => {
  for (const stage of ["render", "physical", "support", "navigation", "interactions"]) {
    const h = harness({ onStage(s, phase) { if (s === stage && phase === "create") throw new Error("injected " + stage); } });
    assert.throws(() => build(h), new RegExp("injected " + stage)); assertClean(h.fw);
  }
});
test("a registration failure part-way through a stage releases that stage's earlier proxies", () => {
  const h = harness({ failRegister: ID + ".wall-s" });
  assert.throws(() => build(h), /injected register/); assertClean(h.fw);
});
test("missing or invalid geometry for a required component is rejected before anything is allocated for that stage", () => {
  const noGeo = hall(); delete noGeo.metadata.geometry[ID + ".floor"];
  let h = harness(); assert.throws(() => h.adapter.build({ definition: noGeo, authoredKey: "hall" }), /No geometry declared/); assertClean(h.fw);
  const bad = hall(); bad.metadata.geometry[ID + ".wall-n"].sizeM = [10, 0, 0.3];
  h = harness(); assert.throws(() => h.adapter.build({ definition: bad, authoredKey: "hall" }), /sizeM/); assertClean(h.fw);
});
test("optional components without geometry are skipped", () => {
  const def = hall(); def.physical.navigation[0].required = false; delete def.metadata.geometry[ID + ".nav-door"];
  const h = harness(); build(h); h.adapter.retire(ID);
  const h2 = harness(); h2.adapter.build({ definition: def, authoredKey: "hall" }); assert.equal(h2.fw.sets.navigation.size, 0); assert.equal(h2.fw.sets.collider.size, 2);
});
test("rebuild swaps geometry and transform without duplicates or leaks", () => {
  const h = harness(); build(h);
  const next = hall(); next.transform.positionM = [30, 0, 40]; next.metadata.geometry[ID + ".wall-n"].sizeM = [14, 5, 0.3]; next.physical.collision.push({ id: ID + ".wall-e", role: "collider", ownerId: ID }); next.metadata.geometry[ID + ".wall-e"] = { positionM: [5, 2, 0], sizeM: [0.3, 4, 10] };
  const r = h.adapter.build({ definition: next, authoredKey: "hall" }); assert.equal(r.rebuilt, true);
  assert.equal(h.fw.sets.collider.size, 3); assert.equal(h.fw.sets.support.size, 1);
  const root = h.fw.entities.get(ID).object; assert.deepEqual([root.position.x, root.position.z], [30, 40]);
  assert.ok(proxies(h.fw).includes(ID + ".wall-n|0,2,-5|14,5,0.3"));
  h.adapter.retire(ID); assertClean(h.fw);
});
test("a rebuild failure at any stage restores the previous feature exactly", () => {
  for (const stage of ["render", "physical", "support", "navigation", "interactions"]) {
    let failing = false; const h = harness({ onStage(s, phase) { if (failing && s === stage && phase === "rebuild") throw new Error("injected rebuild " + stage); } });
    build(h); const before = proxies(h.fw), counts = Object.values(h.fw.sets).map(s => s.size), rootBefore = h.fw.entities.get(ID).object.position.x;
    const next = hall(); next.transform.positionM = [99, 0, 99]; next.metadata.geometry[ID + ".wall-n"].sizeM = [20, 9, 0.3]; next.metadata.geometry[ID + ".floor"].sizeM = [20, 0.3, 20];
    failing = true; assert.throws(() => h.adapter.build({ definition: next, authoredKey: "hall" }), new RegExp("injected rebuild " + stage));
    failing = false;
    assert.deepEqual(proxies(h.fw), before, "proxies restored after failure at " + stage);
    assert.deepEqual(Object.values(h.fw.sets).map(s => s.size), counts);
    assert.equal(h.fw.entities.get(ID).object.position.x, rootBefore);
    h.adapter.retire(ID); assertClean(h.fw);
  }
});
test("stage removal is idempotent and does not repeat world removals", () => {
  const h = harness(); const r = build(h); const handles = r.handles.support;
  h.stages.support.remove(handles, { definition: hall() }); const n = h.fw.log.length;
  assert.doesNotThrow(() => h.stages.support.remove(handles, { definition: hall() })); assert.equal(h.fw.log.length, n);
});
test("a failed world removal is reported and can be retried to completion", () => {
  const h = harness({ failWorldRemove: ID + ".floor" }); const r = build(h);
  assert.throws(() => h.stages.support.remove(r.handles.support, { definition: hall() }), /incomplete/);
  h.fw.log.length = 0; const opts = h.fw; opts.world.remove = id => { h.fw.log.push("remove:" + id); const e = h.fw.entities.get(id); if (!e) return false; for (const s of Object.values(h.fw.sets)) s.delete(e.object); h.fw.entities.delete(id); return true; };
  assert.doesNotThrow(() => h.stages.support.remove(r.handles.support, { definition: hall() })); assert.equal(h.fw.sets.support.size, 0);
});
test("visuals hook output is disposed on retire and swapped transactionally on rebuild", () => {
  const made = [];
  const visuals = ({ definition, root, own }) => { const m = own(new Mesh("visual-" + definition.metadata.design)); made.push(m); root.add(m); };
  let h = harness({ visuals }); build(h);
  const root = () => h.fw.entities.get(ID).object, visualNames = () => root().children.filter(c => !c.userData.krStandardProxyOf).map(c => c.name);
  assert.deepEqual(visualNames(), ["visual-a"]);
  const next = hall(); next.metadata.design = "b";
  h.adapter.build({ definition: next, authoredKey: "hall" }); assert.deepEqual(visualNames(), ["visual-b"]);
  h.adapter.retire(ID); assertClean(h.fw); for (const m of made) assert.equal(m.geometry.disposed, 1, m.name + " geometry disposed");
  made.length = 0; let fail = false; h = harness({ visuals, onStage(s, p) { if (fail && s === "navigation" && p === "rebuild") throw new Error("injected"); } }); build(h);
  fail = true; assert.throws(() => h.adapter.build({ definition: next, authoredKey: "hall" }), /injected/); fail = false;
  assert.deepEqual(visualNames(), ["visual-a"]); assert.equal(made[1].geometry.disposed, 1, "failed new visual disposed");
});

test("a rule-abiding building builds with real collision, floor and doorway, then retires cleanly", () => {
  const h = harness(); const r = h.adapter.build({ definition: definitionFor(), authoredKey: "hall" });
  assert.equal(r.reused, false); assert.equal(h.fw.sets.collider.size, 7); assert.equal(h.fw.sets.support.size, 1);
  h.adapter.retire(ID); assertClean(h.fw);
});
test("a building that breaks the design rules is rejected before anything is allocated", () => {
  const b = goodBuilding(); b.design.doors[1].widthM = 0.8; b.design.rooms[0].heightM = 2.5;
  const h = harness(); assert.throws(() => h.adapter.build({ definition: definitionFor(b), authoredKey: "hall" }), /Building design rules failed.*DOOR_TOO_NARROW.*CEILING_TOO_LOW|Building design rules failed.*CEILING_TOO_LOW.*DOOR_TOO_NARROW/);
  assertClean(h.fw);
});
test("a rebuild that breaks the design rules fails and keeps the previous building intact", () => {
  const h = harness(); h.adapter.build({ definition: definitionFor(), authoredKey: "hall" });
  const before = proxies(h.fw), counts = Object.values(h.fw.sets).map(s => s.size);
  const b = goodBuilding(); b.design.furniture.push({ id: "wardrobe", kind: "cabinet", roomId: "hall", centerM: [0, -5.0], sizeM: [1.5, 0.6, 2] });
  assert.throws(() => h.adapter.build({ definition: definitionFor(b, { transform: { frame: "body-local", positionM: [50, 0, 50], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] } }), authoredKey: "hall" }), /DOOR_APPROACH_BLOCKED/);
  assert.deepEqual(proxies(h.fw), before); assert.deepEqual(Object.values(h.fw.sets).map(s => s.size), counts); assert.equal(h.fw.entities.get(ID).object.position.x, 10);
  h.adapter.retire(ID); assertClean(h.fw);
});
