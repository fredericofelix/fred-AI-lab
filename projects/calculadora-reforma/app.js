import { simulate, REGIMES, DEFAULTS, VERSION } from "./calc.js";

const $ = (id) => document.getElementById(id);
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const pct = (x) => `${x.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

function cell(text, className) {
  const td = document.createElement("td");
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function render() {
  const rows = simulate({
    amount: $("amount").value,
    regime: $("regime").value,
    pisCofins: $("pisCofins").value || 0,
    icmsIss: $("icmsIss").value || 0,
    assumptions: {
      cbs2027: $("cbs2027").value,
      cbsFull: $("cbsFull").value,
      ibsFull: $("ibsFull").value,
    },
  });
  const tbody = $("rows");
  tbody.replaceChildren();
  for (const r of rows) {
    const tr = document.createElement("tr");
    tr.append(
      cell(r.test ? `${r.year}*` : String(r.year)),
      cell(`${pct(r.cbsRate)} · ${brl.format(r.cbs)}`),
      cell(`${pct(r.ibsRate)} · ${brl.format(r.ibs)}`),
      cell(pct(r.pisCofinsRate)),
      cell(pct(r.icmsIssRate)),
      cell(pct(r.totalRate), "strong"),
      cell(brl.format(r.total), "strong"),
      cell(r.deltaVsToday === null ? "—" : `${r.deltaVsToday > 0 ? "+" : ""}${pct(r.deltaVsToday)}`,
        r.deltaVsToday > 0 ? "up" : r.deltaVsToday < 0 ? "down" : ""),
    );
    tbody.append(tr);
  }
}

function init() {
  const select = $("regime");
  for (const [key, { label }] of Object.entries(REGIMES)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = label;
    select.append(opt);
  }
  $("cbs2027").value = DEFAULTS.cbs2027;
  $("cbsFull").value = DEFAULTS.cbsFull;
  $("ibsFull").value = DEFAULTS.ibsFull;
  $("kind").addEventListener("change", () => {
    const name = $("kind").value === "servico" ? "ISS" : "ICMS";
    $("icmsLabel").textContent = name;
    $("icmsHead").textContent = name;
  });
  const [y, m, d] = VERSION.date.split("-");
  $("version").textContent = `Resultado gerado pela versão ${VERSION.id} do simulador (regras de ${d}/${m}/${y}).`;
  $("form").addEventListener("input", render);
  $("form").addEventListener("submit", (e) => e.preventDefault());
  render();
}

init();
