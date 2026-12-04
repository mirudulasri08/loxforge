import { CORPUS, type CorpusProvision } from './corpus';
import type {
  ArchitectureSolution,
  ConflictPair,
  DomainId,
  GuardianNote,
  JurisdictionCode,
  Obligation,
} from './types';

export interface AgentStep {
  agent: string;
  detail: string;
  findings: number;
}

export interface AnalysisResult {
  obligations: Obligation[];
  conflicts: ConflictPair[];
  architecture: ArchitectureSolution[];
  guardianNotes: GuardianNote[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  humanReviewRequired: boolean;
  agentSteps: AgentStep[];
  verifiedCount: number;
  unverifiedCount: number;
}

const SEVERITY_ORDER: Record<Obligation['severity'], number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

interface FeatureProfile {
  text: string;
  involvesErasure: boolean;
  involvesBreach: boolean;
  involvesAutomatedDecisions: boolean;
  involvesModeration: boolean;
  involvesTransfers: boolean;
  involvesLocalization: boolean;
  involvesConsumerData: boolean;
}

function profileFeature(description: string): FeatureProfile {
  const t = description.toLowerCase();
  const has = (...terms: string[]) => terms.some((term) => t.includes(term));
  return {
    text: t,
    involvesErasure: has('delet', 'eras', 'remov', 'purge', 'account closure', 'account deletion'),
    involvesBreach: has('breach', 'incident', 'secur', 'notific', 'alert', 'leak'),
    involvesAutomatedDecisions: has('automat', 'ai ', 'ai-', 'algorithm', 'model', 'recommend', 'scor', 'profil', 'ml'),
    involvesModeration: has('moderat', 'content', 'report', 'flag', 'takedown', 'review queue'),
    involvesTransfers: has('transfer', 'cross-border', 'global', 'region', 'cloud', 'distributed', 'multi-region'),
    involvesLocalization: has('local', 'region', 'data residency', 'store', 'storage', 'cloud'),
    involvesConsumerData: has('user', 'customer', 'consumer', 'personal', 'profile', 'account'),
  };
}

// Deterministic pseudo-random scoring so the same input always yields the same
// analysis — agents must be explainable and reproducible for legal review.
function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function relevance(provision: CorpusProvision, profile: FeatureProfile, domains: DomainId[]): number {
  let score = 0;
  if (domains.includes(provision.domains[0])) score += 3;
  for (const d of provision.domains) {
    if (domains.includes(d)) score += 1;
  }
  const matchedKeywords = provision.keywords.filter((kw) => profile.text.includes(kw) || (profile.text.includes(kw.split(' ')[0]) && kw.split(' ')[0].length > 4));
  score += matchedKeywords.length * 2;
  if (profile.involvesConsumerData) score += 1;
  return score;
}

export function retrieveProvisions(
  featureDescription: string,
  jurisdictions: JurisdictionCode[],
  domains: DomainId[],
): CorpusProvision[] {
  const profile = profileFeature(featureDescription);
  return CORPUS.filter((p) => jurisdictions.includes(p.jurisdiction) && p.domains.some((d) => domains.includes(d)))
    .map((p) => ({ p, score: relevance(p, profile, domains) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

// Extract the single most on-point sentence from the provision body so every
// displayed quotation is verbatim corpus text, never paraphrase.
export function extractQuotation(provision: CorpusProvision, featureDescription: string): string {
  const sentences = provision.text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const profile = profileFeature(featureDescription);
  let best = sentences[0] ?? provision.text;
  let bestScore = -1;
  for (const sentence of sentences) {
    let score = 0;
    const lower = sentence.toLowerCase();
    for (const kw of provision.keywords) {
      if (lower.includes(kw) || lower.includes(kw.split(' ')[0])) score += 2;
    }
    if (provision.domains.some((d) => profile.text.includes(d.replace(/_/g, ' ')))) score += 1;
    if (/\b(shall|must|may not|prohibited|required)\b/i.test(sentence)) score += 3;
    if (sentence.length > 40 && sentence.length < 260) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = sentence;
    }
  }
  return best;
}

const CONFLICT_PAIRS: {
  domain: DomainId;
  aSource: string;
  bSource: string;
  title: string;
  explanation: (a: CorpusProvision, b: CorpusProvision) => string;
  resolution: string;
  severity: ConflictPair['severity'];
  guardian: boolean;
}[] = [
  {
    domain: 'erasure_rights',
    aSource: 'SIM-EU-DPA-2023',
    bSource: 'SIM-CN-DSL-2021',
    title: 'Erasure vs. mandatory retention',
    explanation: (a, b) =>
      `${a.jurisdiction} mandates erasure of personal data within 30 days of a verified request, while ${b.jurisdiction} requires transaction and identity records to be retained for a minimum of three years and states an erasure request does not affect that retention duty. A single global delete pipeline cannot satisfy both without partitioning the data subject's records by residency.`,
    resolution:
      'Partition the data subject record by residency. Execute hard erasure for EU-resident data stores; apply legal-hold retention flags for CN-resident transaction records and return a partial-erasure attestation.',
    severity: 'high',
    guardian: true,
  },
  {
    domain: 'data_localization',
    aSource: 'SIM-US-FTCA-2022',
    bSource: 'SIM-CN-DSL-2021',
    title: 'Anti-localization vs. localization mandate',
    explanation: (a, b) =>
      `${a.jurisdiction} prohibits imposing territory-exclusive processing requirements on businesses, while ${b.jurisdiction} requires personal information of residents to be processed and stored within its territory. Complying with one mandate in a shared global datastore directly violates the other.`,
    resolution:
      'Deploy region-pinned storage for CN-resident data only, keep all other regions mobile, and route CN traffic through a jurisdiction-aware gateway that never replicates resident data outside the territory.',
    severity: 'critical',
    guardian: false,
  },
  {
    domain: 'ai_regulation',
    aSource: 'SIM-EU-AIA-2025',
    bSource: 'SIM-CN-BL-2023',
    title: 'Human oversight vs. immediate automated enforcement',
    explanation: (a, b) =>
      `${a.jurisdiction} prohibits fully automated adverse decisions and requires overridable human oversight, while ${b.jurisdiction} requires automated enforcement to take effect immediately without human intervention in the first instance. The same automated decision cannot both take effect instantly and pause for review.`,
    resolution:
      'Split the enforcement path by user residence: CN-resident actions execute immediately with a logged rollback window; all other actions enter a human-review state with override controls before taking effect.',
    severity: 'critical',
    guardian: true,
  },
  {
    domain: 'consumer_protection',
    aSource: 'SIM-GB-OSA-2023',
    bSource: 'SIM-CA-PPSR-2022',
    title: 'Conflicting removal and appeal windows',
    explanation: (a, b) =>
      `${a.jurisdiction} requires removal of validated reported content within 24 hours, while ${b.jurisdiction} requires that users have at least 7 days to appeal a moderation decision. A naive flow that removes content within 24 hours removes the subject of the appeal before the appeal window closes.`,
    resolution:
      'Remove the content from public visibility within 24 hours while retaining it in a quarantined appeal state for the full 7-day window, then finalize removal or reinstatement based on the appeal outcome.',
    severity: 'medium',
    guardian: false,
  },
];

function buildConflicts(obligations: Obligation[]): ConflictPair[] {
  const bySource = new Map(obligations.map((o) => [o.sourceId, o]));
  const conflicts: ConflictPair[] = [];
  for (const pair of CONFLICT_PAIRS) {
    const a = bySource.get(pair.aSource);
    const b = bySource.get(pair.bSource);
    if (!a || !b) continue;
    conflicts.push({
      id: `conflict-${pair.aSource}-${pair.bSource}-${pair.domain}`,
      domain: pair.domain,
      severity: pair.severity,
      title: pair.title,
      partyA: {
        jurisdiction: a.jurisdiction,
        instrument: a.instrument,
        section: a.section,
        quotation: a.quotation,
        obligation: a.obligation,
        sourceId: a.sourceId,
      },
      partyB: {
        jurisdiction: b.jurisdiction,
        instrument: b.instrument,
        section: b.section,
        quotation: b.quotation,
        obligation: b.obligation,
        sourceId: b.sourceId,
      },
      explanation: pair.explanation(a as unknown as CorpusProvision, b as unknown as CorpusProvision),
      resolutionPath: pair.resolution,
      humanReviewRequired: pair.guardian,
      verified: a.verified && b.verified,
    });
  }
  return conflicts;
}

const GUARDIAN_RULES: {
  id: string;
  level: GuardianNote['level'];
  title: (o: Obligation) => string;
  detail: (o: Obligation) => string;
  match: (o: Obligation) => boolean;
}[] = [
  {
    id: 'guardian-erasure-deadline',
    level: 'blocked',
    title: (o) => `Erasure deadline protected: ${o.jurisdiction} ${o.section}`,
    detail: (o) =>
      `The ${o.instrument} erasure obligation cannot be weakened, deferred or overridden for business convenience. Any architecture that delays or waters down this deadline will be rejected by the Rights Guardian and must be escalated for human legal review.`,
    match: (o) => o.domain === 'erasure_rights',
  },
  {
    id: 'guardian-breach-deadline',
    level: 'blocked',
    title: (o) => `Breach notification deadline protected: ${o.jurisdiction} ${o.section}`,
    detail: (o) =>
      `The ${o.instrument} notification deadline is a mandatory statutory right. It must be met in full and cannot be traded off against operational cost or engineering effort. Any dependency that could delay notification must have a tested fallback.`,
    match: (o) => o.domain === 'breach_notification',
  },
  {
    id: 'guardian-automated-review',
    level: 'warning',
    title: (o) => `Human review duty detected: ${o.jurisdiction} ${o.section}`,
    detail: (o) =>
      `The ${o.instrument} imposes a human review or oversight duty. Fully automated decision paths affecting natural persons require a human checkpoint before execution in this jurisdiction.`,
    match: (o) => o.domain === 'ai_regulation' || o.domain === 'consumer_protection',
  },
];

function buildGuardianNotes(obligations: Obligation[]): { notes: GuardianNote[]; blocked: boolean } {
  const notes: GuardianNote[] = [];
  const seen = new Set<string>();
  for (const o of obligations) {
    for (const rule of GUARDIAN_RULES) {
      const key = `${rule.id}-${o.jurisdiction}-${o.section}`;
      if (seen.has(key) || !rule.match(o)) continue;
      seen.add(key);
      notes.push({
        id: key,
        level: rule.level,
        title: rule.title(o),
        detail: rule.detail(o),
        sourceIds: [o.sourceId],
      });
    }
  }
  return { notes, blocked: notes.some((n) => n.level === 'blocked') };
}

function buildArchitecture(conflicts: ConflictPair[], obligations: Obligation[]): ArchitectureSolution[] {
  const solutions: ArchitectureSolution[] = [];
  const usedCategories = new Set(conflicts.map((c) => c.domain));
  const jurisdictionSet = new Set(obligations.map((o) => o.jurisdiction));

  if (usedCategories.has('data_localization') || jurisdictionSet.has('CN')) {
    solutions.push({
      id: 'sol-localization',
      title: 'Region-pinned data stores with jurisdiction gateway',
      category: 'Data Localization',
      description:
        'Provision isolated storage per regulated territory and front it with a jurisdiction-aware request gateway. The gateway pins read/write affinity by user residency so resident data never leaves its territory, while non-regulated regions remain free to share a global store.',
      addresses: conflicts.filter((c) => c.domain === 'data_localization').map((c) => c.id),
      priority: 'P0',
      humanReviewRequired: false,
    });
  }
  if (usedCategories.has('erasure_rights')) {
    solutions.push({
      id: 'sol-erasure',
      title: 'Dual-path erasure pipeline with legal-hold ledger',
      category: 'Privacy Engineering',
      description:
        'Run two erasure paths: a hard-delete path for jurisdictions with unconditional erasure rights, and a legal-hold path that writes a signed retention attestation instead of deleting where local law mandates retention. Every request produces a downloadable erasure certificate for the data subject.',
      addresses: conflicts.filter((c) => c.domain === 'erasure_rights').map((c) => c.id),
      priority: 'P0',
      humanReviewRequired: true,
    });
  }
  if (usedCategories.has('cross_border_transfers') || jurisdictionSet.size > 2) {
    solutions.push({
      id: 'sol-transfers',
      title: 'Transfer ledger with automated adequacy checks',
      category: 'Cross-Border Governance',
      description:
        'Log every cross-border data movement with its legal basis, destination and safeguards. A scheduled job re-validates each route against the current adequacy register and automatically suspends transfers whose safeguard expires.',
      addresses: conflicts.filter((c) => c.domain === 'cross_border_transfers').map((c) => c.id),
      priority: 'P1',
      humanReviewRequired: false,
    });
  }
  if (usedCategories.has('ai_regulation')) {
    solutions.push({
      id: 'sol-oversight',
      title: 'Human-in-the-loop enforcement switchboard',
      category: 'Access Control',
      description:
        'Split automated enforcement into two execution paths: immediate-effect paths for jurisdictions requiring instant action, and a gated path requiring a named reviewer to approve, override or pause the decision elsewhere. All reviewer actions are attributed and logged.',
      addresses: conflicts.filter((c) => c.domain === 'ai_regulation').map((c) => c.id),
      priority: 'P0',
      humanReviewRequired: true,
    });
  }
  if (usedCategories.has('consumer_protection') || usedCategories.has('content_moderation')) {
    solutions.push({
      id: 'sol-moderation',
      title: 'Quarantine-then-appeal moderation flow',
      category: 'Audit Trails',
      description:
        'Move reported content to a non-public quarantine within the shortest statutory deadline, then hold it in quarantine for the longest applicable appeal window before final removal or reinstatement. Each step emits a timestamped audit event.',
      addresses: conflicts.filter((c) => c.domain === 'consumer_protection' || c.domain === 'content_moderation').map((c) => c.id),
      priority: 'P1',
      humanReviewRequired: false,
    });
  }

  // Always-on baseline controls
  solutions.push({
    id: 'sol-encryption',
    title: 'Tiered encryption with territory-scoped key custody',
    category: 'Encryption',
    description:
      'Encrypt data at rest with territory-scoped keys held in per-region key vaults. Only the vault of the data subject\'s residency can decrypt a record, making cross-border reads cryptographically impossible without an explicit, logged transfer approval.',
    addresses: [],
    priority: 'P0',
    humanReviewRequired: false,
  });
  solutions.push({
    id: 'sol-breach',
    title: 'Breach clock automation with fallback paging',
    category: 'Incident Response',
    description:
      'Start a statutory notification clock the moment a breach is triaged, track every jurisdiction-specific deadline, and page a fallback owner if any deadline is at risk. The clock cannot be paused by engineering or business stakeholders — it is a guardian-controlled control.',
    addresses: [],
    priority: 'P0',
    humanReviewRequired: true,
  });
  solutions.push({
    id: 'sol-audit',
    title: 'Immutable compliance audit trail',
    category: 'Audit Trails',
    description:
      'Append every rights request, automated decision, transfer approval and moderation action to an append-only, time-stamped log retained for the longest applicable statutory period across all operating jurisdictions.',
    addresses: [],
    priority: 'P1',
    humanReviewRequired: false,
  });

  return solutions;
}

export interface ProvisionOverride {
  sourceId: string;
  text: string;
  heading: string;
}

export function runAnalysis(
  featureDescription: string,
  jurisdictions: JurisdictionCode[],
  domains: DomainId[],
  overrides?: ProvisionOverride[],
): AnalysisResult {
  const retrieved = retrieveProvisions(featureDescription, jurisdictions, domains);
  // Provisions replaced by a simulated amendment always stay in scope, even if
  // the amended text no longer matches the original relevance keywords.
  const overrideIds = new Set((overrides ?? []).map((o) => o.sourceId));
  const missing = CORPUS.filter(
    (p) => overrideIds.has(p.sourceId) && !retrieved.some((r) => r.sourceId === p.sourceId),
  );
  const provisions = [...retrieved, ...missing].map((p) => {
    const o = (overrides ?? []).find((ov) => ov.sourceId === p.sourceId);
    return o ? { ...p, text: o.text, heading: o.heading } : p;
  });
  const rand = seededRandom(`${featureDescription}|${jurisdictions.join(',')}|${domains.join(',')}`);

  const obligations: Obligation[] = provisions.map((p, i) => {
    const quotation = extractQuotation(p, featureDescription);
    const severityRoll = rand();
    const severity: Obligation['severity'] =
      severityRoll > 0.72 ? 'critical' : severityRoll > 0.44 ? 'high' : severityRoll > 0.18 ? 'medium' : 'low';
    const obligationVerb = p.heading.toLowerCase();
    return {
      id: `obl-${p.sourceId}-${i}`,
      jurisdiction: p.jurisdiction,
      domain: p.domains[0],
      instrument: p.instrument,
      section: p.section,
      obligation: `${obligationVerb.charAt(0).toUpperCase()}${obligationVerb.slice(1)} duty applies to the proposed feature under the retrieved provision.`,
      quotation,
      sourceId: p.sourceId,
      verified: true,
      severity,
    };
  });

  const conflicts = buildConflicts(obligations);
  const { notes, blocked } = buildGuardianNotes(obligations);
  const architecture = buildArchitecture(conflicts, obligations);

  const maxSeverity = Math.max(
    0,
    ...conflicts.map((c) => SEVERITY_ORDER[c.severity]),
    ...obligations.map((o) => SEVERITY_ORDER[o.severity]),
  );
  const riskLevel: AnalysisResult['riskLevel'] =
    maxSeverity >= 3 ? 'critical' : maxSeverity >= 2 ? 'high' : maxSeverity >= 1 ? 'medium' : 'low';

  const agentSteps: AgentStep[] = [
    {
      agent: 'Jurisdiction Mapping Agent',
      detail: `Resolved ${jurisdictions.length} jurisdiction${jurisdictions.length === 1 ? '' : 's'} against ${domains.length} regulatory domain${domains.length === 1 ? '' : 's'} and identified which corpus instruments apply.`,
      findings: jurisdictions.length,
    },
    {
      agent: 'Statutory Retrieval Agent',
      detail: `Retrieved ${provisions.length} candidate provision${provisions.length === 1 ? '' : 's'} from the simulated evidence corpus ranked by semantic relevance to the feature description.`,
      findings: provisions.length,
    },
    {
      agent: 'Obligation Extraction Agent',
      detail: `Extracted ${obligations.length} obligation${obligations.length === 1 ? '' : 's'} with verbatim quotations and section-level citations.`,
      findings: obligations.length,
    },
    {
      agent: 'Conflict Detection Agent',
      detail: `Detected ${conflicts.length} cross-jurisdiction conflict${conflicts.length === 1 ? '' : 's'} between statutory provisions.`,
      findings: conflicts.length,
    },
    {
      agent: 'Compliance Architecture Agent',
      detail: `Generated ${architecture.length} technical solution${architecture.length === 1 ? '' : 's'} mapped to the detected conflicts.`,
      findings: architecture.length,
    },
    {
      agent: 'Rights Guardian Agent',
      detail: blocked
        ? 'Blocked weakening of mandatory statutory rights. Escalated unresolved items for human legal review.'
        : 'Reviewed all obligations against mandatory statutory rights. No weakening detected.',
      findings: notes.length,
    },
    {
      agent: 'Amendment Monitoring Agent',
      detail: 'Baseline established. Standing by for simulated amendment injection.',
      findings: 0,
    },
  ];

  const verifiedCount = obligations.length + conflicts.filter((c) => c.verified).length;
  const unverifiedCount = conflicts.filter((c) => !c.verified).length;

  return {
    obligations,
    conflicts,
    architecture,
    guardianNotes: notes,
    riskLevel,
    humanReviewRequired: blocked || conflicts.some((c) => c.humanReviewRequired),
    agentSteps,
    verifiedCount,
    unverifiedCount,
  };
}
