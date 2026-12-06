import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate, nominalRates, DEFAULTS, VERSION } from "../calc.js";

const byYear = (rows) => Object.fromEntries(rows.map((r) => [r.year, r]));

test("2026 is a test year: 0.9% CBS, 0.1% IBS, no added burden", () => {
  const r = byYear(simulate({ amount: 1000, regime: "geral", pisCofins: 9.25 }))[2026];
  assert.equal(r.cbsRate, 0.9);
  assert.equal(r.ibsRate, 0.1);
  assert.equal(r.totalRate, 9.25);
});

test("2027-2028: CBS is reference minus 0.1 p.p., IBS 0.1%, PIS/Cofins extinct", () => {
  const rows = byYear(simulate({ amount: 1000, regime: "geral", pisCofins: 9.25 }));
  for (const y of [2027, 2028]) {
    assert.equal(rows[y].cbsRate, 11.2);
    assert.equal(rows[y].ibsRate, 0.1);
    assert.equal(rows[y].pisCofinsRate, 0);
  }
});

test("ICMS/ISS phase-out follows ADCT art. 128 and ends in 2033", () => {
  const rows = byYear(simulate({ amount: 100, regime: "geral", icmsIss: 10 }));
  assert.deepEqual([2029, 2030, 2031, 2032, 2033].map((y) => rows[y].icmsIssRate), [9, 8, 7, 6, 0]);
});

test("IBS phases in to the full estimate in 2033", () => {
  assert.equal(nominalRates(2029).ibs.toFixed(2), (DEFAULTS.ibsFull * 0.1).toFixed(2));
  assert.equal(nominalRates(2033).ibs, DEFAULTS.ibsFull);
  const r = byYear(simulate({ amount: 100, regime: "geral" }))[2033];
  assert.equal(r.totalRate, 27.91);
  assert.equal(r.total, 27.91);
});

test("regime reductions apply from 2027", () => {
  const r60 = byYear(simulate({ amount: 100, regime: "reducao60" }))[2033];
  assert.equal(r60.totalRate, 11.16);
  const r0 = byYear(simulate({ amount: 100, regime: "zero" }))[2033];
  assert.equal(r0.totalRate, 0);
  const t = byYear(simulate({ amount: 100, regime: "zero" }))[2026];
  assert.equal(t.cbsRate, 0.9);
});

test("invalid input is clamped, never NaN", () => {
  const rows = simulate({ amount: "abc", regime: "<script>", pisCofins: -5, icmsIss: 1e9 });
  for (const r of rows) {
    for (const v of Object.values(r)) {
      if (typeof v === "number") assert.ok(Number.isFinite(v));
    }
  }
  assert.equal(rows[0].icmsIssRate, 100);
});

test("delta vs today only when current burden is given", () => {
  assert.equal(simulate({ amount: 100, regime: "geral" })[7].deltaVsToday, null);
  assert.equal(simulate({ amount: 100, regime: "geral", icmsIss: 18, pisCofins: 9.25 })[7].deltaVsToday, 0.66);
});

test("prototype keys fall back to the general regime", () => {
  const r = simulate({ amount: 100, regime: "__proto__" })[7];
  assert.equal(r.totalRate, 27.91);
});

test("VERSION is semver with an ISO date", () => {
  assert.match(VERSION.id, /^\d+\.\d+\.\d+$/);
  assert.match(VERSION.date, /^\d{4}-\d{2}-\d{2}$/);
});
