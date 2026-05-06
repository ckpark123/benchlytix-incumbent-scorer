/**
 * VendorEvidence — typed evidence object for an incumbent vendor.
 *
 * Mirrors the Specs/scoring-methodology-incumbent-addendum.md §3 rubric
 * EXACTLY. Every sub-component in the rubric appears as a field here;
 * no extra fields permitted (a non-rubric field would silently re-introduce
 * the kind of drift this scorer was built to eliminate).
 *
 * BOUNDARY CASES — when classifying evidence:
 * 1. SLA tiers ("gte_99_9" / "99_5_to_99_9" / "any" / "none"): apply only
 *    to the published DEFAULT contract tier, not the highest negotiable
 *    enterprise tier. If the public-facing default is 99.5% but enterprise
 *    contracts can reach 99.99%, classify as "99_5_to_99_9".
 * 2. Status page "with_history" requires ≥90 days of historical incident
 *    data visible publicly. "without_history" applies when a status page
 *    exists but only shows current state.
 * 3. Incident history ("two_or_fewer_p1" vs "three_to_five_p1") refers
 *    to P1-severity events visible in the trailing 12 months. Vendor
 *    severity classification trumps third-party news reports.
 * 4. "publicPentest.namedThirdParty" requires a STANDALONE third-party
 *    pentest attestation. SOC 2 Type II reports include pentest scope
 *    with named auditor (KPMG/EY/Deloitte/PwC) — these do NOT qualify
 *    under the strict reading. This is a methodology v1.0 policy
 *    decision; relaxing it requires methodology v1.1.
 * 5. "bugBountyVdp.type": HackerOne/Bugcrowd/self-hosted all qualify.
 *    "Self-hosted" requires a published policy with researcher submission
 *    channel; merely accepting CVE reports as a CNA does not qualify.
 * 6. "freeTierOrSelfServeTrial": requires no contract negotiation. If a
 *    Salesforce account is required but no sales contact, that qualifies.
 *    If a sales call is required to begin trial, it does not.
 * 7. Pillar 2 mandatory floor: if NO public latency data exists from any
 *    source (no vendor benchmark, no third-party benchmark, no streaming
 *    docs, no edge/CDN docs, no response-time SLA), set
 *    `latency.insufficientEvidence: true`. Scorer returns 0 + "Insufficient
 *    Evidence" flag for the pillar regardless of other claims.
 * 8. Pillar 3 mandatory floor: if pricing is contact-sales-only with no
 *    public hint, set `cost.insufficientEvidence: true`. Same behavior as
 *    #7 for the cost pillar.
 *
 * All citation URLs are captured next to claims so future audits can
 * re-verify in one click. URLs may go stale; the scorer doesn't verify
 * URL liveness — that's a separate quarterly audit job.
 */

/* ============================================================ */
/* Pillar 1 — Reliability (Proxy)                               */
/* Max raw 90; ceiling 80.                                       */
/* ============================================================ */

export type SlaTier = 'gte_99_9' | '99_5_to_99_9' | 'any' | 'none'
export type StatusPageState = 'with_history' | 'without_history' | 'none'
export type IncidentHistoryBucket =
  | 'two_or_fewer_p1'
  | 'three_to_five_p1'
  | 'none'

export interface ReliabilityEvidence {
  /** Vendor's published default-contract uptime SLA tier. Mutually exclusive scoring. */
  slaTier: SlaTier
  slaUrl: string | null

  /** Vendor's public status page maturity. Mutually exclusive scoring. */
  statusPage: StatusPageState
  statusPageUrl: string | null

  /** P1 incidents visible in trailing 12 months on the public status page.
   *  Mutually exclusive scoring. */
  incidentHistory: IncidentHistoryBucket
  incidentHistoryUrl: string | null

  /** Public changelog / release notes / What's New page updated quarterly or better. */
  changelogQuarterlyOrBetter: boolean
  changelogUrl: string | null

  /** Customer case study with a specific uptime/reliability claim. */
  reliabilityCaseStudy: boolean
  reliabilityCaseStudyUrl: string | null
}

/* ============================================================ */
/* Pillar 2 — Latency (Proxy)                                   */
/* Max raw 100; ceiling 65; mandatory floor for "Insufficient   */
/* Evidence."                                                    */
/* ============================================================ */

export interface LatencyEvidence {
  /** Vendor publishes response-time benchmarks or performance SLA. */
  vendorBenchmark: boolean
  vendorBenchmarkUrl: string | null

  /** Independent third-party benchmark (analyst, conference, academic). */
  thirdPartyBenchmark: boolean
  thirdPartyBenchmarkUrl: string | null

  /** Streaming output / real-time delivery documented in dev docs. */
  streamingDocumented: boolean
  streamingUrl: string | null

  /** Edge deployment, CDN, or multi-region data residency documented. */
  edgeOrCdn: boolean
  edgeOrCdnUrl: string | null

  /** Response-time SLA (latency, not just uptime) in MSA / appendix. */
  responseTimeSla: boolean
  responseTimeSlaUrl: string | null

  /** Mandatory floor: NO public latency evidence from any source. When
   *  true, scorer returns L=0 with "Insufficient Evidence" flag regardless
   *  of other fields. Set when ALL of the above are false. */
  insufficientEvidence: boolean
}

/* ============================================================ */
/* Pillar 3 — Cost Efficiency (Proxy)                           */
/* Max raw 100; ceiling 80; mandatory floor.                    */
/* ============================================================ */

export interface CostEvidence {
  /** Pricing publicly listed on vendor website (any tier visible). */
  pricingPubliclyListed: boolean
  pricingUrl: string | null

  /** Per-action / per-resolution / per-credit pricing model. Mutually
   *  exclusive with `perSeatOnlyPricing`. */
  perActionPricing: boolean
  perActionPricingUrl: string | null

  /** Per-seat-only pricing (no unit economics). Mutually exclusive with
   *  `perActionPricing`. Awards 5 pts when true. */
  perSeatOnlyPricing: boolean

  /** Public pricing detail sufficient to estimate 100-resolution cost. */
  sufficientToEstimate100: boolean

  /** Free tier or self-serve trial (no sales contact required). */
  freeTierOrSelfServeTrial: boolean
  freeTierUrl: string | null

  /** Vendor-published ROI calculator or third-party cost case study. */
  roiCalculatorOrCostCaseStudy: boolean
  roiCaseStudyUrl: string | null

  /** Mandatory floor: pricing is contact-sales-only with no public hint.
   *  When true, scorer returns C=0 with "Insufficient Evidence" flag. */
  insufficientEvidence: boolean
}

/* ============================================================ */
/* Pillar 4 — Security Posture (Proxy)                          */
/* Max 100; no ceiling.                                         */
/* ============================================================ */

export interface SecurityEvidence {
  /** SOC 2 Type II current (within last 12 months). */
  soc2TypeIICurrent: boolean
  soc2Url: string | null

  /** ISO 27001 current (within last 24 months / surveillance audited annually). */
  iso27001Current: boolean
  iso27001Url: string | null

  /** GDPR via published Data Processing Agreement. */
  gdprDpa: boolean
  gdprDpaUrl: string | null

  /** HIPAA via available Business Associate Agreement. */
  hipaaBaa: boolean
  hipaaBaaUrl: string | null

  /** Trust center or security white paper (technical security architecture). */
  trustCenter: boolean
  trustCenterUrl: string | null

  /** Bug bounty or VDP — HackerOne, Bugcrowd, or self-hosted policy. */
  bugBountyVdp: boolean
  bugBountyVdpUrl: string | null

  /** Standalone third-party pentest attestation with named auditor.
   *  STRICT READING (methodology v1.0): SOC 2 embedded pentest scope
   *  does NOT qualify even though SOC 2 names its auditor. Only
   *  standalone pentest reports count. See lib/incumbent/README.md. */
  publicPentestNamedThirdParty: boolean
  publicPentestUrl: string | null
}

/* ============================================================ */
/* Top-level VendorEvidence + scorer output                     */
/* ============================================================ */

export interface VendorEvidence {
  slug: string
  name: string

  /** ISO 8601 date the evidence object was last researched. URLs and claims
   *  are valid as of this date. Re-validate quarterly. */
  capturedAt: string

  /** Methodology version this evidence was classified against. */
  methodologyVersion: 'v1.0'

  /** Free-form notes from the analyst about boundary-case judgment calls
   *  made when classifying this vendor's evidence. Required for any
   *  sub-component where the rubric's wording was ambiguous. */
  analystReasoning: string

  reliability: ReliabilityEvidence
  latency: LatencyEvidence
  cost: CostEvidence
  security: SecurityEvidence
}

/* ============================================================ */
/* Scorer output shape                                           */
/* ============================================================ */

export interface PillarBreakdown {
  pillar: 'reliability' | 'latency' | 'cost' | 'security'
  rawScore: number
  cappedScore: number
  cap: number
  insufficientEvidence: boolean
  subComponents: Array<{
    name: string
    points: number
    awarded: boolean
  }>
}

export interface ScorerOutput {
  /** Pillar 1 capped score (0-80). */
  reliability: number
  /** Pillar 2 capped score (0-65). 0 with insufficientEvidence flag = "N/E". */
  latency: number
  /** Pillar 3 capped score (0-80). 0 with insufficientEvidence flag = "N/E". */
  cost: number
  /** Pillar 4 capped score (0-100). No ceiling; cap at 100 only. */
  security: number
  /** ROUND((R+L+C+S) / 325 * 79). Range: 0-79. */
  composite: number
  /** Per-pillar breakdown for UI rendering and audit trail. */
  breakdown: PillarBreakdown[]
  /** "Insufficient Evidence" flags. UI renders "N/E" instead of "0". */
  insufficientEvidence: {
    reliability: false /* Pillar 1 has no floor — non-evidence is just 0 */
    latency: boolean
    cost: boolean
    security: false /* Pillar 4 has no floor */
  }
}
