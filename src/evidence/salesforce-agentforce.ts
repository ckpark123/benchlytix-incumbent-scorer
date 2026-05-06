/**
 * Salesforce Agentforce — incumbent evidence object.
 *
 * Source: Specs/p3-agentforce-scoring-exercise.md (calibration baseline).
 *
 * This is the canonical regression test for the canonical-scorer. The
 * scorer's output for this evidence MUST be:
 *   R=70, L=60, C=80, S=90, composite=73
 * If the scorer returns different values, EITHER (a) the scorer has a bug,
 * OR (b) the P3 calibration was non-canonical itself. Both cases require
 * explicit reconciliation in the PR description; do NOT silently update
 * either side to make the test pass.
 *
 * Per the strict-reading policy in lib/incumbent/types.ts:
 *   - SOC 2 embedded pentest scope does NOT count for
 *     `publicPentestNamedThirdParty` — only standalone third-party
 *     pentest attestations qualify. Salesforce does pentest as part of
 *     SOC 2 audits but doesn't publish a separate attestation, so this
 *     sub-component is FALSE here.
 *
 * Methodology version: v1.0.
 */

import type { VendorEvidence } from '../types'

export const salesforceAgentforce: VendorEvidence = {
  slug: 'salesforce-agentforce',
  name: 'Salesforce Agentforce',
  capturedAt: '2026-04-30',
  methodologyVersion: 'v1.0',
  analystReasoning: [
    'SLA tier classified as "99_5_to_99_9" because Salesforce default ',
    'contractual SLA is ~99.0-99.5%; enterprise tier reaches 99.9% but ',
    'is not the published default. Conservative classification per ',
    'BOUNDARY CASE #1 in lib/incumbent/types.ts.',
    '',
    'Status page classified as "with_history" — trust.salesforce.com ',
    'shows per-instance availability >12 months back.',
    '',
    'Incident history: trust.salesforce.com shows 2-4 P1/P2 incidents ',
    'in trailing 12 months depending on instance. Conservative ',
    'classification "three_to_five_p1".',
    '',
    'Reliability case study: multiple cases reference uptime/scale ',
    '(Wiley 40% deflection, Accenture deployment).',
    '',
    'Latency vendor benchmark: Salesforce Engineering blog documents ',
    'P90 end-to-end latency 15s→11s, sub-second TTFA for voice. Counts.',
    '',
    'Latency third-party benchmark: NONE found for Agentforce specifically.',
    '',
    'Cost: $0.10/conversation public, transparent unit pricing. Free trial ',
    'requires Salesforce org setup but no sales call — qualifies under ',
    'BOUNDARY CASE #6.',
    '',
    'Security: SOC 2 Type II, ISO 27001, GDPR via DPA, HIPAA via BAA, ',
    'trust.salesforce.com, Salesforce HackerOne bug bounty. Pentest is ',
    'embedded in SOC 2 scope but no STANDALONE third-party attestation ',
    'is published — FALSE per strict-reading policy.',
  ].join('\n'),

  reliability: {
    slaTier: '99_5_to_99_9',
    slaUrl: 'https://trust.salesforce.com/',

    statusPage: 'with_history',
    statusPageUrl: 'https://trust.salesforce.com/',

    incidentHistory: 'three_to_five_p1',
    incidentHistoryUrl: 'https://trust.salesforce.com/',

    changelogQuarterlyOrBetter: true,
    changelogUrl: 'https://help.salesforce.com/s/articleView?id=release-notes',

    reliabilityCaseStudy: true,
    reliabilityCaseStudyUrl:
      'https://www.salesforce.com/customer-success-stories/',
  },

  latency: {
    vendorBenchmark: true,
    vendorBenchmarkUrl:
      'https://engineering.salesforce.com/how-agentforce-achieved-3-5x-faster-response-times-while-solving-enterprise-scale-architectural-complexity/',

    thirdPartyBenchmark: false,
    thirdPartyBenchmarkUrl: null,

    streamingDocumented: true,
    streamingUrl:
      'https://engineering.salesforce.com/how-ai-driven-testing-enabled-sub-second-latency-for-agentforce-voice/',

    edgeOrCdn: true,
    edgeOrCdnUrl:
      'https://engineering.salesforce.com/inside-data-clouds-new-high-throughput-low-latency-service-powering-agentforce/',

    responseTimeSla: false,
    responseTimeSlaUrl: null,

    insufficientEvidence: false,
  },

  cost: {
    pricingPubliclyListed: true,
    pricingUrl: 'https://www.salesforce.com/agentforce/pricing/',

    perActionPricing: true,
    perActionPricingUrl: 'https://www.salesforce.com/agentforce/pricing/',

    perSeatOnlyPricing: false,

    sufficientToEstimate100: true,

    freeTierOrSelfServeTrial: true,
    freeTierUrl: 'https://www.salesforce.com/agentforce/',

    roiCalculatorOrCostCaseStudy: true,
    roiCaseStudyUrl: 'https://www.salesforce.com/customer-success-stories/',

    insufficientEvidence: false,
  },

  security: {
    soc2TypeIICurrent: true,
    soc2Url: 'https://trust.salesforce.com/en/compliance/',

    iso27001Current: true,
    iso27001Url: 'https://trust.salesforce.com/en/compliance/',

    gdprDpa: true,
    gdprDpaUrl: 'https://www.salesforce.com/company/privacy/',

    hipaaBaa: true,
    hipaaBaaUrl: 'https://compliance.salesforce.com/en/services/healthcloud',

    trustCenter: true,
    trustCenterUrl: 'https://trust.salesforce.com/',

    bugBountyVdp: true,
    bugBountyVdpUrl: 'https://hackerone.com/salesforce',

    // STRICT READING: SOC 2 embedded pentest does not qualify.
    // Salesforce does not publish a STANDALONE third-party named
    // pentest attestation outside of the SOC 2 scope.
    publicPentestNamedThirdParty: false,
    publicPentestUrl: null,
  },
}
