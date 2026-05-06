/**
 * Workday Illuminate — incumbent evidence object.
 * Methodology: addendum v1.0. URL-verified 2026-05-04.
 *
 * Note: Workday Illuminate is bundled with Workday Enterprise Products
 * and Illuminate-specific pricing is not separately published. Pillar 3
 * triggers the mandatory floor (insufficient evidence) per the rubric.
 */

import type { VendorEvidence } from '../types'

export const workdayIlluminate: VendorEvidence = {
  slug: 'workday-illuminate',
  name: 'Workday Illuminate',
  capturedAt: '2026-05-04',
  methodologyVersion: 'v1.0',
  analystReasoning: [
    'SLA: Workday publishes 99.5%+ uptime SLA for cloud services.',
    'Status page: status.workday.com with historical data.',
    'Incident history: Workday cloud is highly reliable; minimal P1 visibility — conservative two_or_fewer.',
    'Changelog: Workday ships 2 major releases/year (Spring/Fall) + monthly patch updates — quarterly+.',
    'Reliability case study: Workday case studies focus on HCM transformation, not specifically Illuminate reliability — FALSE.',
    'Pillar 2: no formal Illuminate-specific latency benchmark. Streaming docs and multi-region edge documented.',
    'Pillar 3: Illuminate is bundled with Workday HCM/Financial subscription. NO separately-published Illuminate pricing. Buyer cannot estimate Illuminate-specific cost from public docs — INSUFFICIENT EVIDENCE per Pillar 3 mandatory floor (rubric: "pricing is contact-sales-only with no public hint of pricing structure").',
    'Pillar 4: canonical 90 (SOC2, ISO since 2010, GDPR, HIPAA per Workday third-party attestation, Workday Trust + Conveyor, Workday HackerOne bug bounty).',
  ].join(' '),
  reliability: {
    slaTier: '99_5_to_99_9',
    slaUrl: 'https://www.workday.com/en-us/why-workday/trust/overview.html',
    statusPage: 'with_history',
    statusPageUrl: 'https://status.workday.com/',
    incidentHistory: 'two_or_fewer_p1',
    incidentHistoryUrl: 'https://status.workday.com/',
    changelogQuarterlyOrBetter: true,
    changelogUrl: 'https://www.workday.com/en-us/why-workday/customers/release-notes.html',
    reliabilityCaseStudy: false,
    reliabilityCaseStudyUrl: null,
  },
  latency: {
    vendorBenchmark: false,
    vendorBenchmarkUrl: null,
    thirdPartyBenchmark: false,
    thirdPartyBenchmarkUrl: null,
    streamingDocumented: true,
    streamingUrl: 'https://www.workday.com/en-us/products/illuminate/overview.html',
    edgeOrCdn: true,
    edgeOrCdnUrl: 'https://www.workday.com/en-us/why-workday/global-presence.html',
    responseTimeSla: false,
    responseTimeSlaUrl: null,
    insufficientEvidence: false,
  },
  cost: {
    // Mandatory floor: pricing is contact-sales-only with no public hint
    // of Illuminate-specific pricing structure. Bundled with Workday
    // subscription, no per-action / per-credit / per-seat decomposition
    // visible to a buyer.
    pricingPubliclyListed: false,
    pricingUrl: null,
    perActionPricing: false,
    perActionPricingUrl: null,
    perSeatOnlyPricing: false,
    sufficientToEstimate100: false,
    freeTierOrSelfServeTrial: false,
    freeTierUrl: null,
    roiCalculatorOrCostCaseStudy: false,
    roiCaseStudyUrl: null,
    insufficientEvidence: true,
  },
  security: {
    soc2TypeIICurrent: true,
    soc2Url: 'https://compliance.workday.com/',
    iso27001Current: true,
    iso27001Url: 'https://www.workday.com/en-us/why-workday/trust/compliance.html',
    gdprDpa: true,
    gdprDpaUrl: 'https://www.workday.com/en-us/why-workday/trust/privacy.html',
    hipaaBaa: true,
    hipaaBaaUrl: 'https://www.workday.com/en-us/why-workday/trust/compliance.html',
    trustCenter: true,
    trustCenterUrl: 'https://compliance.workday.com/',
    bugBountyVdp: true,
    bugBountyVdpUrl: 'https://hackerone.com/workday',
    publicPentestNamedThirdParty: false,
    publicPentestUrl: null,
  },
}
