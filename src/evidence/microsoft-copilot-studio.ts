/**
 * Microsoft Copilot Studio — incumbent evidence object.
 * Methodology: addendum v1.0. URL-verified 2026-05-04.
 * Boundary cases per lib/incumbent/types.ts + lib/incumbent/README.md.
 */

import type { VendorEvidence } from '../types'

export const microsoftCopilotStudio: VendorEvidence = {
  slug: 'microsoft-copilot-studio',
  name: 'Microsoft Copilot Studio',
  capturedAt: '2026-05-04',
  methodologyVersion: 'v1.0',
  analystReasoning: [
    'SLA: Azure default contractual SLA is 99.9% across most services. Copilot Studio runs on Azure with this SLA tier.',
    'Status page: status.cloud.microsoft and status.azure.com both show historical data >12 months back.',
    'Incident history: Azure status shows 3-5 P1-class incidents trailing 12mo (typical for hyperscaler scale).',
    'Changelog: Microsoft publishes monthly+ release notes for Copilot Studio + Power Platform.',
    'Reliability case study: not specifically a "reliability/uptime claim" case study — generic enterprise customer studies exist but are feature-focused. Conservative: FALSE.',
    'Pillar 2: no formal Copilot-Studio-specific latency benchmark from Microsoft or third party. Streaming + edge documented (Azure regions). No response-time SLA. → L = 30.',
    'Pillar 3: $0.01/credit pricing public, sufficient to estimate, limited free trial via M365 — qualifies under boundary case #6 (no sales contact required).',
    'Pillar 4: canonical 90 (per Pillar 4 audit 2026-05-04). Pentest false per strict reading.',
  ].join(' '),
  reliability: {
    slaTier: 'gte_99_9',
    slaUrl: 'https://learn.microsoft.com/en-us/azure/availability-zones/availability-zones-service-support',
    statusPage: 'with_history',
    statusPageUrl: 'https://status.cloud.microsoft/',
    incidentHistory: 'three_to_five_p1',
    incidentHistoryUrl: 'https://status.cloud.microsoft/',
    changelogQuarterlyOrBetter: true,
    changelogUrl: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/whats-new',
    reliabilityCaseStudy: false,
    reliabilityCaseStudyUrl: null,
  },
  latency: {
    vendorBenchmark: false,
    vendorBenchmarkUrl: null,
    thirdPartyBenchmark: false,
    thirdPartyBenchmarkUrl: null,
    streamingDocumented: true,
    streamingUrl: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/',
    edgeOrCdn: true,
    edgeOrCdnUrl: 'https://azure.microsoft.com/en-us/explore/global-infrastructure/geographies/',
    responseTimeSla: false,
    responseTimeSlaUrl: null,
    insufficientEvidence: false,
  },
  cost: {
    pricingPubliclyListed: true,
    pricingUrl: 'https://www.microsoft.com/en-us/microsoft-copilot/microsoft-copilot-studio/pricing',
    perActionPricing: true,
    perActionPricingUrl: 'https://www.microsoft.com/en-us/microsoft-copilot/microsoft-copilot-studio/pricing',
    perSeatOnlyPricing: false,
    sufficientToEstimate100: true,
    freeTierOrSelfServeTrial: true,
    freeTierUrl: 'https://www.microsoft.com/en-us/microsoft-copilot/microsoft-copilot-studio',
    roiCalculatorOrCostCaseStudy: true,
    roiCaseStudyUrl: 'https://www.microsoft.com/en-us/microsoft-copilot/microsoft-copilot-studio/customers',
    insufficientEvidence: false,
  },
  security: {
    soc2TypeIICurrent: true,
    soc2Url: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-certification',
    iso27001Current: true,
    iso27001Url: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/admin-certification',
    gdprDpa: true,
    gdprDpaUrl: 'https://www.microsoft.com/en-us/trust-center/privacy/gdpr-overview',
    hipaaBaa: true,
    hipaaBaaUrl: 'https://learn.microsoft.com/en-us/compliance/regulatory/offering-hipaa-hitech',
    trustCenter: true,
    trustCenterUrl: 'https://www.microsoft.com/en-us/trust-center',
    bugBountyVdp: true,
    bugBountyVdpUrl: 'https://www.microsoft.com/en-us/msrc/bounty',
    publicPentestNamedThirdParty: false,
    publicPentestUrl: null,
  },
}
