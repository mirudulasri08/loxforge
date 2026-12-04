export type JurisdictionCode = 'US' | 'EU' | 'GB' | 'CN' | 'BR' | 'IN' | 'CA' | 'SG';

export interface Jurisdiction {
  code: JurisdictionCode;
  name: string;
  flag: string;
  region: string;
}

export type DomainId =
  | 'data_privacy'
  | 'data_localization'
  | 'breach_notification'
  | 'erasure_rights'
  | 'cross_border_transfers'
  | 'consumer_protection'
  | 'ai_regulation'
  | 'content_moderation';

export interface Domain {
  id: DomainId;
  label: string;
  description: string;
}

export interface Citation {
  jurisdiction: JurisdictionCode;
  instrument: string;
  section: string;
  quotation: string;
  sourceId: string;
  verified: boolean;
}

export interface Obligation {
  id: string;
  jurisdiction: JurisdictionCode;
  domain: DomainId;
  instrument: string;
  section: string;
  obligation: string;
  quotation: string;
  sourceId: string;
  verified: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface ConflictPair {
  id: string;
  domain: DomainId;
  severity: 'medium' | 'high' | 'critical';
  title: string;
  partyA: {
    jurisdiction: JurisdictionCode;
    instrument: string;
    section: string;
    quotation: string;
    obligation: string;
    sourceId: string;
  };
  partyB: {
    jurisdiction: JurisdictionCode;
    instrument: string;
    section: string;
    quotation: string;
    obligation: string;
    sourceId: string;
  };
  explanation: string;
  resolutionPath: string;
  humanReviewRequired: boolean;
  verified: boolean;
}

export interface ArchitectureSolution {
  id: string;
  title: string;
  category:
    | 'Data Localization'
    | 'Encryption'
    | 'Access Control'
    | 'Audit Trails'
    | 'Cross-Border Governance'
    | 'Privacy Engineering'
    | 'Incident Response';
  description: string;
  addresses: string[];
  priority: 'P0' | 'P1' | 'P2';
  humanReviewRequired: boolean;
}

export interface GuardianNote {
  id: string;
  level: 'info' | 'warning' | 'blocked';
  title: string;
  detail: string;
  sourceIds: string[];
}

export interface AmendmentRecord {
  id: string;
  jurisdiction: JurisdictionCode;
  title: string;
  createdAt: string;
  oldClause: string;
  newClause: string;
  affectedObligations: string[];
  updatedConflicts: ConflictPair[];
  updatedArchitecture: ArchitectureSolution[];
}

export interface AnalysisRecord {
  id: string;
  featureName: string;
  featureDescription: string;
  jurisdictions: JurisdictionCode[];
  domains: DomainId[];
  status: 'analyzing' | 'complete' | 'failed';
  riskLevel: 'low' | 'medium' | 'high' | 'critical' | null;
  obligations: Obligation[];
  conflicts: ConflictPair[];
  architecture: ArchitectureSolution[];
  humanReviewRequired: boolean;
  guardianNotes: GuardianNote[];
  createdAt: string;
  amendments?: AmendmentRecord[];
}
