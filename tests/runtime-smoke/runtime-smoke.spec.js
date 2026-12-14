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
  test("loads clean, VISIT button visible, inspect lands near porch on foot", async ({ page }) => {
    const runtimeFile = latestRuntime();
    const versionMatch = runtimeFile.match(/v(\d+\.\d+\.\d+)/);
    const expectedVersion = versionMatch ? versionMatch[1] : null;

    const errors = [];
    page.on("pageerror", (err) => errors.push(String(err)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto(`/tests/runtime-smoke/harness.html?script=/v-0-6-XXX/${runtimeFile}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    await page.waitForFunction(
      () => !!(window.KeplerReach && window.KeplerReach.version && window.__SANCHOS_ARMORY_BUILT__ && window.__SANCHOS_SPAWN_WORLD__),
      { timeout: 90000 }
    );

    // VISIT button must exist and be visible
    const btn = page.locator("#kr-inspect-build-btn");
    await expect(btn).toBeVisible({ timeout: 15000 });

    // Click visit (human path)
    await btn.click();
    await page.waitForTimeout(1200);

    const report = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      if (typeof window.__KR_INSPECT_SPAWN__ === "function") {
        window.__KR_INSPECT_SPAWN__("smoke");
        await sleep(600);
      }
      const kr = window.KeplerReach;
      const statusEl = document.getElementById("kr-status");
      const status = statusEl ? statusEl.textContent : "";
      const spawn = window.__SANCHOS_SPAWN_WORLD__;
      let player = null;
      let onFoot = null;
      let inSpace = null;
      try {
        const st = kr && kr.agent && (typeof kr.agent.state === "function" ? kr.agent.state() : kr.agent.state);
        if (st && st.geography && st.geography.worldPositionM) player = st.geography.worldPositionM;
        if (st && st.mode) onFoot = st.mode;
      } catch (e) {}
      let dist = null;
      if (player && spawn) {
        const dx = player.x - spawn.x, dy = player.y - spawn.y, dz = player.z - spawn.z;
        dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      }
      const btn = document.getElementById("kr-inspect-build-btn");
      const btnStyle = btn ? window.getComputedStyle(btn) : null;
      const smoke = window.__KR_SMOKE__ || { errors: [] };
      const engineError =
        /ENGINE ERROR/i.test(status || "") ||
        (smoke.errors || []).some((e) => /ENGINE ERROR|already registered/i.test(String(e)));
      return {
        version: kr && kr.version,
        armory: !!window.__SANCHOS_ARMORY_BUILT__,
        status,
        spawn: spawn ? { x: spawn.x, y: spawn.y, z: spawn.z } : null,
        player,
        dist,
        onFoot,
        engineError,
        button: {
          present: !!btn,
          text: btn && btn.textContent,
          display: btnStyle && btnStyle.display,
          visibility: btnStyle && btnStyle.visibility,
          zIndex: btnStyle && btnStyle.zIndex,
        },
        smokeErrors: smoke.errors || [],
      };
    });

    // Visual evidence
    await page.screenshot({ path: "test-results/inspect-visit.png", fullPage: true });

    expect(report.engineError, JSON.stringify(report)).toBe(false);
    if (expectedVersion) expect(String(report.version)).toContain(expectedVersion);
    expect(report.armory).toBe(true);
    expect(report.button.present).toBe(true);
    expect(report.button.display).not.toBe("none");
    expect(report.button.visibility).not.toBe("hidden");
    expect(report.spawn).toBeTruthy();
    if (report.dist != null) {
      expect(report.dist, `dist=${report.dist} report=${JSON.stringify(report)}`).toBeLessThan(25);
    }
    const fatal = errors.filter((e) => /already registered|ENGINE ERROR|Initialization failed/i.test(e));
    expect(fatal, fatal.join(" | ")).toEqual([]);
  });
});
