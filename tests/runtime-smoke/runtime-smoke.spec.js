// @ts-check
const { test, expect } = require("@playwright/test");
const path = require("path");
const fs = require("fs");

function latestRuntime() {
  const dir = path.join(__dirname, "..", "..", "v-0-6-XXX");
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^KEPLER-REACH_v0\.\d+\.\d+\.js$/.test(f))
    .sort();
  if (!files.length) throw new Error("No KEPLER-REACH_vX.Y.Z.js in v-0-6-XXX");
  return files[files.length - 1];
}

test.describe("Kepler Reach runtime smoke", () => {
  test("loads without ENGINE ERROR, armory built, inspect spawn near porch", async ({ page }) => {
    const runtimeFile = latestRuntime();
    const versionMatch = runtimeFile.match(/v(\d+\.\d+\.\d+)/);
    const expectedVersion = versionMatch ? versionMatch[1] : null;

    const errors = [];
    page.on("pageerror", (err) => errors.push(String(err)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    // Serve from repo root so /v-0-6-XXX/... resolves
    await page.goto(`/tests/runtime-smoke/harness.html?script=/v-0-6-XXX/${runtimeFile}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // Wait for KeplerReach + armory anchor (world gen can take a bit)
    await page.waitForFunction(
      () => {
        const kr = window.KeplerReach;
        return !!(kr && kr.version && window.__SANCHOS_ARMORY_BUILT__ && window.__SANCHOS_SPAWN_WORLD__);
      },
      { timeout: 90000 }
    );

    const report = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      // Give inspect-spawn retries time (0 / 500 / 1500)
      await sleep(2000);
      if (typeof window.__KR_INSPECT_SPAWN__ === "function") {
        try {
          window.__KR_INSPECT_SPAWN__("smoke");
        } catch (e) {}
        await sleep(500);
      }

      const kr = window.KeplerReach;
      const statusEl = document.getElementById("kr-status");
      const status = statusEl ? statusEl.textContent : "";
      const spawn = window.__SANCHOS_SPAWN_WORLD__;
      let player = null;
      try {
        const geo = kr && kr.agent && typeof kr.agent.state === "function" ? kr.agent.state() : kr && kr.agent && kr.agent.state;
        const st = typeof geo === "function" ? geo() : geo;
        if (st && st.geography && st.geography.worldPositionM) {
          player = st.geography.worldPositionM;
        }
      } catch (e) {}

      let dist = null;
      if (player && spawn) {
        const dx = player.x - spawn.x;
        const dy = player.y - spawn.y;
        const dz = player.z - spawn.z;
        dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      }

      const smoke = window.__KR_SMOKE__ || { errors: [] };
      const engineError =
        /ENGINE ERROR/i.test(status || "") ||
        (smoke.errors || []).some((e) => /ENGINE ERROR|already registered/i.test(String(e)));

      return {
        version: kr && kr.version,
        armory: !!window.__SANCHOS_ARMORY_BUILT__,
        hasInspectSpawn: typeof window.__KR_INSPECT_SPAWN__ === "function",
        spawn: spawn ? { x: spawn.x, y: spawn.y, z: spawn.z } : null,
        player,
        dist,
        status,
        smokeErrors: smoke.errors || [],
        engineError,
      };
    });

    // Core assertions
    expect(report.engineError, `ENGINE ERROR present: ${JSON.stringify(report)}`).toBe(false);
    if (expectedVersion) {
      expect(String(report.version)).toContain(expectedVersion);
    }
    expect(report.armory, "Sancho armory should be built").toBe(true);
    expect(report.spawn, "porch spawn anchor missing").toBeTruthy();

    // Soft-ish spawn distance: hard fail if we can measure and it's clearly wrong
    if (report.dist != null) {
      expect(
        report.dist,
        `player too far from Sancho porch (dist=${report.dist}m). report=${JSON.stringify(report)}`
      ).toBeLessThan(25);
    }

    // No fatal page errors mentioning registration
    const fatal = errors.filter((e) => /already registered|ENGINE ERROR|Initialization failed/i.test(e));
    expect(fatal, `console/page errors: ${fatal.join(" | ")}`).toEqual([]);
  });
});
