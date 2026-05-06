/**
 * Incumbent vendor evidence index.
 *
 * Living source of truth: the array exported here is what the canonical
 * scorer iterates. Adding a new vendor: drop a file in this directory,
 * import here, append to ALL_INCUMBENTS.
 *
 * Re-validation cadence: quarterly. Each evidence object's `capturedAt`
 * field tracks the last review date. URLs may go stale — staleness is
 * surfaced by the quarterly re-audit, not at scorer-run time.
 */

import type { VendorEvidence } from '../types'

import { salesforceAgentforce } from './salesforce-agentforce'
import { microsoftCopilotStudio } from './microsoft-copilot-studio'
import { servicenowNowAssist } from './servicenow-now-assist'
import { googleGeminiEnterprise } from './google-gemini-enterprise'
import { awsBedrockAgents } from './aws-bedrock-agents'
import { openaiEnterprise } from './openai-enterprise'
import { ibmWatsonxAssistant } from './ibm-watsonx-assistant'
import { oracleAiAgents } from './oracle-ai-agents'
import { sapJoule } from './sap-joule'
import { workdayIlluminate } from './workday-illuminate'

export const ALL_INCUMBENTS: ReadonlyArray<VendorEvidence> = [
  salesforceAgentforce,
  microsoftCopilotStudio,
  servicenowNowAssist,
  googleGeminiEnterprise,
  awsBedrockAgents,
  openaiEnterprise,
  ibmWatsonxAssistant,
  oracleAiAgents,
  sapJoule,
  workdayIlluminate,
] as const
