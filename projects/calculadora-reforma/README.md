# calculadora-reforma

Educational simulator of Brazil's consumption tax reform transition (CBS and IBS), year by year from 2026 to 2033. Static HTML and JavaScript, no build, no backend, no dependencies. UI in Portuguese.

It is **not** the official engine. In November 2026 the Receita Federal published its official CBS/IBS/IS calculator as open source ([`calculadora-rtc-regime-regular`](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular), MIT, Java/Spring Boot), with version hashes listed in Portaria Cotec nº 342/2026. This project is a quick sample; running the official engine (NCM/NBS lookup, DF-e XML, batch/API, hash check) is the full version.

## What it computes

Inputs: operation value, good or service, item regime (general, 30% reduction, 60% reduction, zero rate), optional current PIS/Cofins and ICMS/ISS burden, and adjustable reference-rate assumptions.

Output: CBS, IBS, residual PIS/Cofins and ICMS/ISS per year, total burden and delta vs. today.

| Rule | Source |
|---|---|
| 2026 test year: CBS 0.9%, IBS 0.1%, offset against PIS/Cofins | EC 132/2023, ADCT art. 125 |
| 2027–2028: PIS/Cofins extinct; IBS 0.05% + 0.05%; CBS reference minus 0.1 p.p. | ADCT arts. 126 and 127 |
| 2029–2032: ICMS/ISS at 9/10, 8/10, 7/10, 6/10; extinct from 2033 | ADCT arts. 128 and 129 |
| Reductions: zero (basic food basket), 30% (regulated intellectual professions), 60% (education, health, medicines etc.) | EC 132/2023, art. 9; LC 214/2025, arts. 125, 127, 128 |
| Default CBS 2027: 11.3% (TCU calculation of 28/10/2026, pending Senate resolution) | [summary](https://garciacont.com.br/artigos/aliquota-cbs-2027-tcu-11-3-ibs-o-que-muda) |
| Default long-run rates: CBS 9.21% + IBS 18.70% = 27.91% (methodological estimate) | [Resolução CGIBS nº 14/2026](https://www.cgibs.gov.br/upload/arquivos/202607/31144942-resoluc-ao-cgibs-n-14-de-29-de-julho-de-2026-proposta-percentual-ibs-cgibs-2027.pdf) |

Simplifications: rates are applied to the value entered; IBS phases in at the same proportion ICMS/ISS phases out; CBS moves from the 2027 reference to the long-run estimate in 2029; IPI, Imposto Seletivo and specific regimes are out of scope.

## Run and test

```bash
python3 -m http.server 8765   # open http://localhost:8765
node --test tests/*.test.js   # Node 20+
```

Live: <https://lexseed-calculadora.vercel.app>. Deploy: Vercel project with Root Directory `projects/calculadora-reforma`, no build command. Security headers are in `vercel.json`.

## Security & Privacy by Design

**Classification.** Code: yes (static site). LLM: no. Personal data: none processed by the app; only Vercel's default access logs (IP, user agent), with Vercel as processor and servers outside Brazil. Exposure: public internet.

**Threat model (on the planned architecture).**

| Risk | Mitigation |
|---|---|
| Wrong figures reused as fact (main risk, reputational) | Every constant cites its provision; sources listed on the page; fixed disclaimer next to the inputs; unit tests for the rules |
| XSS through inputs | Output written only with `textContent`; numeric inputs clamped (no negatives, no NaN, capped) |
| Supply chain | Zero dependencies, no CDN, no remote fonts |
| Clickjacking / embedding | CSP `default-src 'self'; frame-ancestors 'none'`, `nosniff`, `no-referrer`, HSTS |
| Tabnabbing via external links | `rel="noopener noreferrer"` on every external link |
| Read as tax advice | Disclaimer above the form and simplifications listed under the sources |

**Controls → legal basis.**

| Control | Basis |
|---|---|
| No collection, computation in the browser, no analytics | LGPD art. 6, III (necessity); GDPR art. 25(2) (by default) |
| Security headers, zero dependencies, review before deploy | LGPD art. 46, §2 (from design to execution); GDPR art. 32 |
| Vercel access logs | Minimal processing by a processor with international transfer (LGPD art. 33); no material divergence between LGPD and GDPR here |

**Evidence.** This section, `node --test` output, and a `security-review` pass before deploy.

**Residual risks (accepted by the author).** Vercel default access logs; reference rates not yet final, so defaults are estimates; simplified model, not a substitute for the official engine.
