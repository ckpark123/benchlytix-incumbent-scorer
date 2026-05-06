/**
 * canonical-scorer.ts — pure function applying the addendum's rubric to
 * a typed VendorEvidence object.
 *
 * Single source of truth for incumbent vendor scoring math. NO ad-hoc
 * sub-components; if the rubric doesn't list it, the scorer can't
 * award points for it. The Specs/scoring-methodology-incumbent-addendum.md
 * §3 rubric tables are the spec; this file is the implementation.
 *
 * Methodology version: v1.0 (matches addendum v1.0). Future addendum
 * revisions REQUIRE a corresponding scorer revision in the same PR; the
 * rubric-parity test enforces that the scorer's hard-coded points match
 * the rubric tables in the markdown.
 *
 * Composite formula: ROUND((R + L + C + S) / 325 * 79) where 325 is the
 * sum of CAPPED pillar maxes (R≤80 + L≤65 + C≤80 + S≤100) and 79 is the
 * incumbent ceiling chosen so incumbent scores never exceed indie scores
 * (which range 0-100). See addendum §4.
 *
 * Storage convention (per migration 0031 docstring): the existing
 * benchlytix_scores table predates the 4-pillar incumbent rubric. The
 * scorer outputs the standard 4-pillar shape (R, L, C, S, composite);
 * the incumbent seed migrations map onto existing columns by raw score:
 *   task_success_rate    ← Reliability raw (0-80)
 *   latency_percentile   ← Latency raw     (0-65)
 *   cost_efficiency_score← Cost raw        (0-80)
 *   reliability_score    ← Security raw    (0-100)  [name conflict — see UI relabel in S4]
 *   overall_score        ← Composite       (0-79)
 * The scorer is methodology-pure; storage trickery happens in migrations.
 */

import type {
  VendorEvidence,
  ScorerOutput,
  PillarBreakdown,
  ReliabilityEvidence,
  LatencyEvidence,
  CostEvidence,
  SecurityEvidence,
} from './types'

/* ============================================================ */
/* Pillar 1 — Reliability                                       */
/* Max raw 90; ceiling 80.                                      */
/* ============================================================ */

const PILLAR_1_CAP = 80

function scoreReliability(e: ReliabilityEvidence): PillarBreakdown {
  const subComponents: PillarBreakdown['subComponents'] = []
  let raw = 0

  // SLA tier — mutually exclusive
  if (e.slaTier === 'gte_99_9') {
    raw += 30
    subComponents.push({ name: 'SLA ≥ 99.9% uptime', points: 30, awarded: true })
  } else if (e.slaTier === '99_5_to_99_9') {
    raw += 20
    subComponents.push({
      name: 'SLA ≥ 99.5% to < 99.9%',
      points: 20,
      awarded: true,
    })
  } else if (e.slaTier === 'any') {
    raw += 10
    subComponents.push({
      name: 'SLA published (any uptime, any tier)',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({ name: 'SLA tier (none)', points: 0, awarded: false })
  }

  // Status page — mutually exclusive
  if (e.statusPage === 'with_history') {
    raw += 25
    subComponents.push({
      name: 'Public status page with historical data',
      points: 25,
      awarded: true,
    })
  } else if (e.statusPage === 'without_history') {
    raw += 15
    subComponents.push({
      name: 'Public status page (no history)',
      points: 15,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Public status page',
      points: 0,
      awarded: false,
    })
  }

  // Incident history — mutually exclusive
  if (e.incidentHistory === 'two_or_fewer_p1') {
    raw += 20
    subComponents.push({
      name: 'Documented incident history (≤2 P1 in 12mo)',
      points: 20,
      awarded: true,
    })
  } else if (e.incidentHistory === 'three_to_five_p1') {
    raw += 10
    subComponents.push({
      name: 'Documented incident history (3-5 P1 in 12mo)',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Documented incident history',
      points: 0,
      awarded: false,
    })
  }

  // Changelog — additive
  if (e.changelogQuarterlyOrBetter) {
    raw += 10
    subComponents.push({
      name: 'Public changelog (≥quarterly)',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Public changelog (≥quarterly)',
      points: 0,
      awarded: false,
    })
  }

  // Reliability case study — additive
  if (e.reliabilityCaseStudy) {
    raw += 5
    subComponents.push({
      name: 'Customer reliability case study',
      points: 5,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Customer reliability case study',
      points: 0,
      awarded: false,
    })
  }

  return {
    pillar: 'reliability',
    rawScore: raw,
    cappedScore: Math.min(raw, PILLAR_1_CAP),
    cap: PILLAR_1_CAP,
    insufficientEvidence: false,
    subComponents,
  }
}

/* ============================================================ */
/* Pillar 2 — Latency                                           */
/* Max raw 100; ceiling 65; mandatory floor.                    */
/* ============================================================ */

const PILLAR_2_CAP = 65

function scoreLatency(e: LatencyEvidence): PillarBreakdown {
  const subComponents: PillarBreakdown['subComponents'] = []

  // Mandatory floor: ANY public latency evidence required.
  // The flag is the analyst's authoritative claim. We additionally
  // verify by checking that NO sub-component is true; if the analyst
  // sets `insufficientEvidence: true` but ANY sub-component is also true,
  // we trust the sub-components and ignore the flag (analyst error).
  const anyEvidence =
    e.vendorBenchmark ||
    e.thirdPartyBenchmark ||
    e.streamingDocumented ||
    e.edgeOrCdn ||
    e.responseTimeSla
  const insufficient = e.insufficientEvidence && !anyEvidence

  if (insufficient) {
    return {
      pillar: 'latency',
      rawScore: 0,
      cappedScore: 0,
      cap: PILLAR_2_CAP,
      insufficientEvidence: true,
      subComponents: [
        {
          name: 'Insufficient evidence — no public latency data from any source',
          points: 0,
          awarded: false,
        },
      ],
    }
  }

  let raw = 0

  if (e.vendorBenchmark) {
    raw += 30
    subComponents.push({
      name: 'Vendor publishes response-time benchmarks/SLA',
      points: 30,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Vendor publishes response-time benchmarks/SLA',
      points: 0,
      awarded: false,
    })
  }

  if (e.thirdPartyBenchmark) {
    raw += 20
    subComponents.push({
      name: 'Third-party independent benchmark',
      points: 20,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Third-party independent benchmark',
      points: 0,
      awarded: false,
    })
  }

  if (e.streamingDocumented) {
    raw += 15
    subComponents.push({
      name: 'Streaming output documented',
      points: 15,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Streaming output documented',
      points: 0,
      awarded: false,
    })
  }

  if (e.edgeOrCdn) {
    raw += 15
    subComponents.push({
      name: 'Edge deployment / CDN documented',
      points: 15,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Edge deployment / CDN documented',
      points: 0,
      awarded: false,
    })
  }

  if (e.responseTimeSla) {
    raw += 20
    subComponents.push({
      name: 'Response-time SLA contractually specified',
      points: 20,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Response-time SLA contractually specified',
      points: 0,
      awarded: false,
    })
  }

  return {
    pillar: 'latency',
    rawScore: raw,
    cappedScore: Math.min(raw, PILLAR_2_CAP),
    cap: PILLAR_2_CAP,
    insufficientEvidence: false,
    subComponents,
  }
}

/* ============================================================ */
/* Pillar 3 — Cost Efficiency                                   */
/* Max raw 100; ceiling 80; mandatory floor.                    */
/* ============================================================ */

const PILLAR_3_CAP = 80

function scoreCost(e: CostEvidence): PillarBreakdown {
  const subComponents: PillarBreakdown['subComponents'] = []

  if (e.insufficientEvidence) {
    return {
      pillar: 'cost',
      rawScore: 0,
      cappedScore: 0,
      cap: PILLAR_3_CAP,
      insufficientEvidence: true,
      subComponents: [
        {
          name: 'Insufficient evidence — pricing is contact-sales-only',
          points: 0,
          awarded: false,
        },
      ],
    }
  }

  let raw = 0

  if (e.pricingPubliclyListed) {
    raw += 30
    subComponents.push({
      name: 'Pricing publicly listed',
      points: 30,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Pricing publicly listed',
      points: 0,
      awarded: false,
    })
  }

  // Per-action vs per-seat-only — mutually exclusive
  if (e.perActionPricing) {
    raw += 20
    subComponents.push({
      name: 'Per-action / per-resolution / per-credit pricing',
      points: 20,
      awarded: true,
    })
    subComponents.push({
      name: 'Per-seat-only pricing (mutually excluded)',
      points: 0,
      awarded: false,
    })
  } else if (e.perSeatOnlyPricing) {
    raw += 5
    subComponents.push({
      name: 'Per-action / per-resolution / per-credit pricing',
      points: 0,
      awarded: false,
    })
    subComponents.push({
      name: 'Per-seat-only pricing',
      points: 5,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Per-action / per-resolution / per-credit pricing',
      points: 0,
      awarded: false,
    })
    subComponents.push({
      name: 'Per-seat-only pricing',
      points: 0,
      awarded: false,
    })
  }

  if (e.sufficientToEstimate100) {
    raw += 25
    subComponents.push({
      name: 'Sufficient to estimate 100-resolution cost',
      points: 25,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Sufficient to estimate 100-resolution cost',
      points: 0,
      awarded: false,
    })
  }

  if (e.freeTierOrSelfServeTrial) {
    raw += 10
    subComponents.push({
      name: 'Free tier or self-serve trial',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Free tier or self-serve trial',
      points: 0,
      awarded: false,
    })
  }

  if (e.roiCalculatorOrCostCaseStudy) {
    raw += 10
    subComponents.push({
      name: 'ROI calculator or cost case study',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'ROI calculator or cost case study',
      points: 0,
      awarded: false,
    })
  }

  return {
    pillar: 'cost',
    rawScore: raw,
    cappedScore: Math.min(raw, PILLAR_3_CAP),
    cap: PILLAR_3_CAP,
    insufficientEvidence: false,
    subComponents,
  }
}

/* ============================================================ */
/* Pillar 4 — Security Posture                                  */
/* Max 100; no ceiling.                                         */
/* ============================================================ */

const PILLAR_4_CAP = 100

function scoreSecurity(e: SecurityEvidence): PillarBreakdown {
  const subComponents: PillarBreakdown['subComponents'] = []
  let raw = 0

  if (e.soc2TypeIICurrent) {
    raw += 30
    subComponents.push({
      name: 'SOC 2 Type II current',
      points: 30,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'SOC 2 Type II current',
      points: 0,
      awarded: false,
    })
  }

  if (e.iso27001Current) {
    raw += 20
    subComponents.push({
      name: 'ISO 27001 current',
      points: 20,
      awarded: true,
    })
  } else {
    subComponents.push({ name: 'ISO 27001 current', points: 0, awarded: false })
  }

  if (e.gdprDpa) {
    raw += 10
    subComponents.push({ name: 'GDPR via DPA', points: 10, awarded: true })
  } else {
    subComponents.push({ name: 'GDPR via DPA', points: 0, awarded: false })
  }

  if (e.hipaaBaa) {
    raw += 10
    subComponents.push({ name: 'HIPAA via BAA', points: 10, awarded: true })
  } else {
    subComponents.push({ name: 'HIPAA via BAA', points: 0, awarded: false })
  }

  if (e.trustCenter) {
    raw += 10
    subComponents.push({
      name: 'Trust center / security white paper',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Trust center / security white paper',
      points: 0,
      awarded: false,
    })
  }

  if (e.bugBountyVdp) {
    raw += 10
    subComponents.push({
      name: 'Bug bounty / VDP',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Bug bounty / VDP',
      points: 0,
      awarded: false,
    })
  }

  if (e.publicPentestNamedThirdParty) {
    raw += 10
    subComponents.push({
      name: 'Standalone third-party pentest attestation (named auditor)',
      points: 10,
      awarded: true,
    })
  } else {
    subComponents.push({
      name: 'Standalone third-party pentest attestation (named auditor)',
      points: 0,
      awarded: false,
    })
  }

  return {
    pillar: 'security',
    rawScore: raw,
    cappedScore: Math.min(raw, PILLAR_4_CAP),
    cap: PILLAR_4_CAP,
    insufficientEvidence: false,
    subComponents,
  }
}

/* ============================================================ */
/* Composite + main scorer entry point                          */
/* ============================================================ */

/** Sum of capped pillar maxes per addendum §4. */
const SUM_OF_CAPPED_MAXES =
  PILLAR_1_CAP + PILLAR_2_CAP + PILLAR_3_CAP + PILLAR_4_CAP // 80+65+80+100=325

/** Incumbent ceiling per addendum §4. Composite tops out at 79 even
 *  when all pillars max out at their caps. */
const INCUMBENT_COMPOSITE_CEILING = 79

/**
 * Mechanically apply the addendum v1.0 rubric to a vendor's evidence.
 * Pure function. Same input → same output. No external calls.
 */
export function scoreIncumbent(evidence: VendorEvidence): ScorerOutput {
  if (evidence.methodologyVersion !== 'v1.0') {
    throw new Error(
      `scoreIncumbent: unsupported methodology version ${
        evidence.methodologyVersion as string
      } — scorer is pinned to v1.0. Update the scorer in the same PR as the methodology revision.`
    )
  }

  const reliability = scoreReliability(evidence.reliability)
  const latency = scoreLatency(evidence.latency)
  const cost = scoreCost(evidence.cost)
  const security = scoreSecurity(evidence.security)

  const sumCapped =
    reliability.cappedScore +
    latency.cappedScore +
    cost.cappedScore +
    security.cappedScore

  // ROUND half-up (matches Postgres NUMERIC ROUND() and JS Math.round
  // for non-negative values). Avoids the banker's-rounding edge case
  // that would otherwise affect x.5 cases.
  const compositeRaw = (sumCapped / SUM_OF_CAPPED_MAXES) * INCUMBENT_COMPOSITE_CEILING
  const composite = Math.round(compositeRaw)

  return {
    reliability: reliability.cappedScore,
    latency: latency.cappedScore,
    cost: cost.cappedScore,
    security: security.cappedScore,
    composite,
    breakdown: [reliability, latency, cost, security],
    insufficientEvidence: {
      reliability: false,
      latency: latency.insufficientEvidence,
      cost: cost.insufficientEvidence,
      security: false,
    },
  }
}

/** Exported for tests + the rubric-parity check. */
export const SCORER_CONSTANTS = {
  PILLAR_1_CAP,
  PILLAR_2_CAP,
  PILLAR_3_CAP,
  PILLAR_4_CAP,
  SUM_OF_CAPPED_MAXES,
  INCUMBENT_COMPOSITE_CEILING,
} as const
