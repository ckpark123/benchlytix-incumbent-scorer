# benchlytix-incumbent-scorer

Canonical 4-pillar Public-Evidence Proxy scorer for enterprise AI vendors. Used in production by [BenchLytix](https://benchlytix.com) to rank Salesforce Agentforce, ServiceNow Now Assist, Microsoft Copilot Studio, and the rest of the enterprise vendor cohort. MIT licensed.

> Pure function. No I/O. No LLM calls. Deterministic output.

## Why this exists

BenchLytix scores are only credible if the scoring code is public and forkable. Vendors disputing a score should be able to clone this repo, plug their own evidence into the typed `VendorEvidence` shape, and reproduce the published score before opening a takedown thread. Open-source code closes that loop.

For the full open-source roadmap and per-repo status, see [benchlytix.com/docs/open-source](https://benchlytix.com/docs/open-source).

## Quickstart

```ts
import { scoreIncumbent } from 'benchlytix-incumbent-scorer'
import { salesforceAgentforce } from 'benchlytix-incumbent-scorer/evidence'

const result = scoreIncumbent(salesforceAgentforce)
console.log(result)
// {
//   reliability: 70,
//   latency: 60,
//   cost: 80,
//   security: 90,
//   composite: 73,   // bounded at 79 per the addendum
// }
```

## Methodology

Every line of code in this repo maps to a published rubric row at [benchlytix.com/docs/incumbent-methodology](https://benchlytix.com/docs/incumbent-methodology). The scorer's hardcoded point values are the authoritative implementation of the rubric tables.

Boundary-case policies (e.g. how to score a vendor with HackerOne instead of a paid pentest) live in this repo's source comments. They are versioned alongside the methodology.

## Repository structure

```
src/
  canonical-scorer.ts   # pure function applying the rubric
  types.ts              # VendorEvidence shape (one field per addendum sub-component)
  evidence/             # one file per scored vendor
```

## Contributing

This repo is the public mirror of `lib/incumbent/` in the BenchLytix application monorepo. The application is the source of truth; changes flow OUT to this repo, not in. If you spot a bug or want to propose a methodology change:

1. Open a GitHub issue here OR email legal@benchlytix.com
2. We mirror the fix into the application monorepo and re-extract here
3. Methodology changes (new sub-components, new vendors) follow the versioned rubric process at [benchlytix.com/docs/incumbent-methodology](https://benchlytix.com/docs/incumbent-methodology)

## License

MIT. See [LICENSE](./LICENSE).
