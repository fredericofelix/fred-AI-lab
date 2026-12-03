# fred-AI-lab

Legal AI and privacy engineering projects by Fred Gomes.

Open-source experiments for legal work that a legal team can defend:
auditable criteria, measured evals and guardrails. Brazilian law first
(content in PT-BR, code in English).

## Projects

| Project | Area | Description |
| --- | --- | --- |
| [dpa-analyzer](projects/dpa-analyzer/) | Privacy · contract review | AI assistant to analyze Data Processing Agreements (DPA) |
| [secrecy-guardrail](projects/secrecy-guardrail/) | Legal AI · professional secrecy | Flags what may breach professional secrecy before text goes to an AI tool, local models only ([demo](https://huggingface.co/spaces/fred-ai-lab/guardrail-sigilo)) |
| [legal-intake-triage](projects/legal-intake-triage/) | Legal Ops · intake | Triage of in-house legal requests with an auditable rubric and a small open model ([demo](https://huggingface.co/spaces/fred-ai-lab/triagem-juridica)) |
| [calculadora-reforma](projects/calculadora-reforma/) | Tax · reform transition | Educational CBS/IBS transition simulator (2026–2033), static and client-side, sourced to EC 132/2023 and LC 214/2025 ([demo](https://lexseed-calculadora.vercel.app)) |

## Build in public: "Jurídico AI-native em 60 dias"

From October to December 2026, this lab builds, in the open, the
operation of an AI-native legal department: one module every week or
two, each with a demo, a PT-BR README and an artifact a legal team can
copy. Follow along on [LinkedIn](https://www.linkedin.com/in/fredfelix/).

| Weeks | Module | Status |
| --- | --- | --- |
| 1 | Opening: the thesis and the plan | planned |
| 2–3 | Legal intake triage with an auditable rubric ([`legal-intake-triage`](projects/legal-intake-triage/); [demo](https://huggingface.co/spaces/fred-ai-lab/triagem-juridica)) | released (v0) |
| 4–5 | Personal data detector for PT-BR text ([`privacyseed-lgpd`](https://github.com/fredericofelix/privacyseed-lgpd), own repo by Privacy Seed; [demo](https://huggingface.co/spaces/fred-ai-lab/detector-lgpd)) | released (v0.1.0) |
| 6–7 | Professional-secrecy guardrail before the prompt ([`secrecy-guardrail`](projects/secrecy-guardrail/); [demo](https://huggingface.co/spaces/fred-ai-lab/guardrail-sigilo)) | released (v0) |
| 8 | NDA playbook reviewer | planned |
| 9 | Open AI maturity framework for legal teams | planned |

Synthetic or public data only. Want to apply this to your legal team?
Talk to [Lex Seed](https://www.lexseed.com.br) (Legal Ops and Legal AI)
or [Privacy Seed](https://www.privacyseed.com.br) (privacy engineering
and AI governance).

## License

Code under Apache-2.0 (see [LICENSE](LICENSE)); datasets and playbooks under CC-BY-4.0, unless a project says otherwise.
