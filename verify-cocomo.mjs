import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("./loan-desk-estimator.html", import.meta.url), "utf8");
const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.ok(scriptMatches.length >= 2, "Expected FOUC theme script and main app <script>");

const appScript = scriptMatches[scriptMatches.length - 1][1];
// Syntax-check entire inline application script
new vm.Script(appScript);

// Extract pure constants, computeModels, and computeNiceMax from the page script
const pureCode = appScript.split("let moduleSeq")[0] +
  "\n" +
  appScript.match(/function computeModels\([\s\S]*?\n\}/)[0] +
  "\n" +
  appScript.match(/function computeNiceMax\([\s\S]*?\n\}/)[0] +
  "\n({ COCOMO_I_MODES, SCALE_FACTORS, EARLY_MULTIPLIERS, BASELINE_MODULES, PRESETS, computeModels, computeNiceMax })";

const api = vm.runInContext(pureCode, vm.createContext({}));

// 1. Nominal scale factors sum & exponent
const nominalSfSum = api.SCALE_FACTORS.reduce((s, sf) => s + sf.options[sf.defaultIdx][1], 0);
assert.equal(Number(nominalSfSum.toFixed(2)), 18.97, "Nominal SF sum must equal 18.97");

// 2. Baseline preset (4.8 KLOC, Organic, Nominal)
const baselineLoc = api.PRESETS.baseline.modules.reduce((s, m) => s + m.loc, 0);
assert.equal(baselineLoc, 4800);
const baseline = api.computeModels({
  kloc: baselineLoc / 1000,
  rate: api.PRESETS.baseline.rate,
  modeKey: api.PRESETS.baseline.mode,
  prex: Number(api.PRESETS.baseline.experience),
  scaleSum: nominalSfSum,
  eafNoSced: 1.0,
  scedEm: 1.0,
  scedPct: 1.0
});
assert.ok(Math.abs(baseline.basic.effort - 2.4 * 4.8 ** 1.05) < 1e-9);
assert.ok(Math.abs(baseline.basic.duration - 2.5 * baseline.basic.effort ** 0.38) < 1e-9);
assert.ok(Math.abs(baseline.exponent - 1.0997) < 1e-9);
assert.ok(Math.abs(baseline.early.effort - 2.94 * 4.8 ** 1.0997) < 1e-9);
assert.ok(Math.abs(baseline.early.duration - 3.67 * baseline.early.effort ** (0.28 + 0.2 * (1.0997 - 0.91))) < 1e-9);
assert.ok(Math.abs(baseline.early.cost - baseline.early.effort * 14000) < 1e-9);

// 3. Tight & Complex preset (6.5 KLOC, Semi-detached, Low PREX 1.12, 85% SCED)
const tightPreset = api.PRESETS.tight;
const tightLoc = tightPreset.modules.reduce((s, m) => s + m.loc, 0);
assert.equal(tightLoc, 6500);
const tightSfSum = api.SCALE_FACTORS.reduce((s, sf) => s + sf.options[tightPreset.sf[sf.id]][1], 0);
let tightEafNoSced = 1;
for (const em of api.EARLY_MULTIPLIERS) {
  if (em.id !== "SCED") tightEafNoSced *= em.options[tightPreset.em[em.id]][1];
}
const tightScedOpt = api.EARLY_MULTIPLIERS.find(e => e.id === "SCED").options[tightPreset.em.SCED];
const tightRes = api.computeModels({
  kloc: tightLoc / 1000,
  rate: tightPreset.rate,
  modeKey: tightPreset.mode,
  prex: Number(tightPreset.experience),
  scaleSum: tightSfSum,
  eafNoSced: tightEafNoSced,
  scedEm: tightScedOpt[1],
  scedPct: tightScedOpt[2]
});
assert.ok(Math.abs(tightRes.basic.effort - 3.0 * 6.5 ** 1.12) < 1e-9);
assert.ok(Math.abs(tightRes.early.effort - tightRes.early.effortNs * 1.14) < 1e-9);
assert.ok(Math.abs(tightRes.early.duration - 3.67 * tightRes.early.effortNs ** tightRes.scheduleExponent * 0.85) < 1e-9);

// 4. Large Scale preset (20 KLOC, Embedded, High PREX 0.87)
const largePreset = api.PRESETS.large;
const largeLoc = largePreset.modules.reduce((s, m) => s + m.loc, 0);
assert.equal(largeLoc, 20000);
const largeSfSum = api.SCALE_FACTORS.reduce((s, sf) => s + sf.options[largePreset.sf[sf.id]][1], 0);
let largeEafNoSced = 1;
for (const em of api.EARLY_MULTIPLIERS) {
  if (em.id !== "SCED") largeEafNoSced *= em.options[largePreset.em[em.id]][1];
}
const largeRes = api.computeModels({
  kloc: largeLoc / 1000,
  rate: largePreset.rate,
  modeKey: largePreset.mode,
  prex: Number(largePreset.experience),
  scaleSum: largeSfSum,
  eafNoSced: largeEafNoSced,
  scedEm: 1.0,
  scedPct: 1.0
});
assert.ok(Math.abs(largeRes.basic.effort - 3.6 * 20 ** 1.2) < 1e-9);
assert.ok(Math.abs(largeRes.basic.staff - largeRes.basic.effort / largeRes.basic.duration) < 1e-9);
assert.ok(Math.abs(largeRes.early.cost - largeRes.early.effort * 15000) < 1e-9);

// 5. Chart axis scaling & small KLOC boundary checks
assert.equal(api.computeNiceMax(16.2), 20);
assert.equal(api.computeNiceMax(105), 120);
assert.equal(api.computeNiceMax(0), 10);
const smallProj = api.computeModels({
  kloc: 0.2,
  rate: 14000,
  modeKey: "organic",
  prex: 1.0,
  scaleSum: nominalSfSum,
  eafNoSced: 1.0,
  scedEm: 1.0,
  scedPct: 1.0
});
assert.ok(smallProj.basic.effort > 0 && smallProj.early.effort > 0);
assert.ok(smallProj.basic.effort < baseline.basic.effort);

// 6. Required DOM structure checks for UI, analytics band & print integrity
const requiredIds = [
  "case-form", "module-list", "add-module", "rate", "mode", "experience",
  "sf-grid", "em-grid", "error", "values", "analytics", "placeholder",
  "kpi-effort1", "kpi-effort2", "kpi-time1", "kpi-time2",
  "kpi-staff1", "kpi-staff2", "kpi-cost1", "kpi-cost2",
  "bar1", "bar2", "timebar1", "timebar2", "costbar1", "costbar2",
  "table-effort1", "table-effort2", "diff-effort", "higher-effort",
  "sensitivity-svg", "svg-tooltip", "finding", "eaf-breakdown", "equations", "substitutions",
  "print-btn", "theme-toggle", "copy-summary", "custom-badge",
  "placeholder-msg", "placeholder-restore", "icon-moon", "icon-sun",
  "other-em-readout", "active-params-pill",
  // UX layer: scenario radios, why-panel, staffing bars, feedback & recovery affordances
  "scenario-section", "module-total", "staffbar1", "staffbar2", "why-grid", "why-notes", "impact",
  "confirm-dialog", "toast-region", "toast-undo", "placeholder-fix", "reset-drivers", "adv-changed", "sr-status", "live-bar"
];
for (const preset of Object.keys(api.PRESETS)) {
  assert.ok(html.includes(`data-preset="${preset}"`), `Missing scenario control for preset "${preset}"`);
}
for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `Missing expected DOM id="${id}"`);
}

console.log("All COCOMO I, COCOMO II Early Design, preset, and DOM integrity checks passed.");
