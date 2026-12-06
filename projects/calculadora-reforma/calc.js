// Bump on every change to a rule, rate or default, and add a CHANGELOG.md entry.
export const VERSION = { id: "1.1.0", date: "2026-12-07" };

// Transition simulator for Brazil's consumption tax reform (CBS/IBS), 2026-2033.
// Educational simplification. Not the official Receita Federal engine.
// Every constant below cites the provision it comes from.

export const YEARS = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033];

// Rate reductions by item regime.
// EC 132/2023, art. 9, §1 (60%) and §12 (30%); LC 214/2025, arts. 125 (zero), 127 (30%), 128 (60%).
export const REGIMES = {
  geral: { label: "Regime geral", factor: 1 },
  reducao30: { label: "Redução de 30% (profissões intelectuais regulamentadas)", factor: 0.7 },
  reducao60: { label: "Redução de 60% (educação, saúde, medicamentos etc.)", factor: 0.4 },
  zero: { label: "Alíquota zero (Cesta Básica Nacional)", factor: 0 },
};

// Default assumptions (percent). Adjustable in the UI.
export const DEFAULTS = {
  // CBS reference rate for 2027 calculated by TCU (pending Senate resolution).
  cbs2027: 11.3,
  // Long-run reference rates estimated in Resolução CGIBS nº 14/2026 (methodological, not applicable rates).
  cbsFull: 9.21,
  ibsFull: 18.7,
};

// ADCT art. 128 (EC 132/2023): ICMS/ISS kept at 9/10, 8/10, 7/10, 6/10 in 2029-2032; extinct from 2033 (art. 129).
const ICMS_ISS_SHARE = { 2026: 1, 2027: 1, 2028: 1, 2029: 0.9, 2030: 0.8, 2031: 0.7, 2032: 0.6, 2033: 0 };

// IBS phases in as ICMS/ISS phases out (simplifying assumption: IBS share = 1 - ICMS/ISS share).
const IBS_SHARE = { 2029: 0.1, 2030: 0.2, 2031: 0.3, 2032: 0.4, 2033: 1 };

function clampPercent(x) {
  const n = Number(x);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, 100);
}

function clampAmount(x) {
  const n = Number(x);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, 1e12);
}

/** Nominal CBS and IBS rates (percent) for a year, before regime reductions. */
export function nominalRates(year, a = DEFAULTS) {
  // ADCT art. 125: 2026 test year, CBS 0.9% and IBS 0.1%, offset against PIS/Cofins.
  if (year === 2026) return { cbs: 0.9, ibs: 0.1, test: true };
  // ADCT art. 127: 2027-2028 IBS 0.05% state + 0.05% municipal; CBS reduced by 0.1 p.p.
  if (year === 2027 || year === 2028) return { cbs: Math.max(a.cbs2027 - 0.1, 0), ibs: 0.1, test: false };
  // 2029-2033: CBS at the long-run estimate; IBS phased in (LC 214/2025, art. 18, II).
  return { cbs: a.cbsFull, ibs: a.ibsFull * IBS_SHARE[year], test: false };
}

/**
 * Year-by-year simulation.
 * @param {object} input
 * @param {number} input.amount       operation value (R$), tax base before taxes
 * @param {string} input.regime       key of REGIMES
 * @param {number} [input.pisCofins]  current effective PIS/Cofins burden (%), optional
 * @param {number} [input.icmsIss]    current effective ICMS or ISS burden (%), optional
 * @param {object} [input.assumptions] overrides for DEFAULTS
 */
export function simulate(input) {
  const amount = clampAmount(input.amount);
  const regime = Object.hasOwn(REGIMES, input.regime) ? input.regime : "geral";
  const factor = REGIMES[regime].factor;
  const pisCofins = clampPercent(input.pisCofins ?? 0);
  const icmsIss = clampPercent(input.icmsIss ?? 0);
  const a = {
    cbs2027: clampPercent(input.assumptions?.cbs2027 ?? DEFAULTS.cbs2027),
    cbsFull: clampPercent(input.assumptions?.cbsFull ?? DEFAULTS.cbsFull),
    ibsFull: clampPercent(input.assumptions?.ibsFull ?? DEFAULTS.ibsFull),
  };
  const today = pisCofins + icmsIss;

  return YEARS.map((year) => {
    const r = nominalRates(year, a);
    // 2026 test rates are shown as nominal; regime reductions apply from 2027.
    const f = r.test ? 1 : factor;
    const cbsRate = r.cbs * f;
    const ibsRate = r.ibs * f;
    // ADCT art. 126: PIS/Cofins extinct from 2027.
    const pisCofinsRate = year === 2026 ? pisCofins : 0;
    const icmsIssRate = icmsIss * ICMS_ISS_SHARE[year];
    // In 2026 CBS/IBS are offset against PIS/Cofins (ADCT art. 125), so they add no burden.
    const total = (r.test ? 0 : cbsRate + ibsRate) + pisCofinsRate + icmsIssRate;
    return {
      year,
      test: r.test,
      cbsRate: round(cbsRate),
      ibsRate: round(ibsRate),
      cbs: money(amount * cbsRate / 100),
      ibs: money(amount * ibsRate / 100),
      pisCofinsRate: round(pisCofinsRate),
      icmsIssRate: round(icmsIssRate),
      totalRate: round(total),
      total: money(amount * total / 100),
      deltaVsToday: today > 0 ? round(total - today) : null,
    };
  });
}

function round(x) {
  return Math.round(x * 100) / 100;
}

function money(x) {
  return Math.round(x * 100) / 100;
}
