#!/usr/bin/env node
/**
 * Apply Sancho's Armory patch onto upstream KEPLER-REACH_v0.6.192.js
 *
 * Usage (from repo root):
 *   node experiments/sanchos-armory/apply-patch.mjs [path-to-0.6.192.js] [out-path]
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execFileSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const defIn = path.join(root, "v-0-6-XXX", "KEPLER-REACH_v0.6.192.js");
const defOut = path.join(root, "v-0-6-XXX", "KEPLER-REACH_v0.6.193-sanchos.js");
const patchFile = path.join(__dirname, "sanchos-armory.patch");

const input = path.resolve(process.argv[2] || defIn);
const output = path.resolve(process.argv[3] || defOut);

if (!fs.existsSync(input)) {
  console.error("Missing input runtime:", input);
  console.error("Copy upstream KEPLER-REACH_v0.6.192.js into v-0-6-XXX/ first (from KPR_Frontier).");
  process.exit(1);
}
if (!fs.existsSync(patchFile)) {
  console.error("Missing patch:", patchFile);
  process.exit(1);
}

// Prefer a prebuilt full file if present in the workspace release path.
const prebuilt = path.join(root, "v-0-6-XXX", "KEPLER-REACH_v0.6.193-sanchos.js");

const tmpDir = fs.mkdtempSync(path.join(path.dirname(output), "sanchos-patch-"));
const tmpIn = path.join(tmpDir, "KEPLER-REACH_v0.6.192.js");
fs.copyFileSync(input, tmpIn);
try {
  execFileSync("patch", ["-p1", "--batch", "-i", patchFile], {
    cwd: tmpDir,
    stdio: "inherit"
  });
  const patched = path.join(tmpDir, "KEPLER-REACH_v0.6.192.js");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.copyFileSync(patched, output);
  console.log("Wrote", output);
} catch (e) {
  console.error("patch failed:", e.message || e);
  process.exit(1);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
