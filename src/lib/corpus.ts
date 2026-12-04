import type { DomainId, JurisdictionCode } from './types';

export interface CorpusProvision {
  sourceId: string;
  jurisdiction: JurisdictionCode;
  instrument: string;
  section: string;
  heading: string;
  text: string;
  domains: DomainId[];
  keywords: string[];
}

/*
SIMULATED DEMONSTRATION CORPUS.
Every instrument below is fictional and labelled "Simulated" at the instrument
level and via the SIM- source-id prefix. These are not real statutes.
*/

export const CORPUS: CorpusProvision[] = [
  {
    sourceId: 'SIM-EU-DPA-2023',
    jurisdiction: 'EU',
    instrument: 'Simulated European Data Protection Act (Demo Corpus)',
    section: 'Art. 14(1)',
    heading: 'Right to erasure',
    domains: ['erasure_rights', 'data_privacy'],
    keywords: ['erasure', 'deletion', 'personal data', 'without undue delay'],
    text:
      'Simulated European Data Protection Act, Article 14. Right to erasure. ' +
      'The controller shall erase personal data without undue delay upon a verified request from the data subject. ' +
      'Erasure must be completed within thirty calendar days of request verification. ' +
      'The controller shall inform the data subject of the outcome of the erasure request in writing. ' +
      'No commercial justification may override a validated erasure request.',
  },
  {
    sourceId: 'SIM-EU-DPA-2023',
    jurisdiction: 'EU',
    instrument: 'Simulated European Data Protection Act (Demo Corpus)',
    section: 'Art. 22(2)',
    heading: 'Solely automated decisions',
    domains: ['ai_regulation', 'data_privacy'],
    keywords: ['automated decision', 'human review', 'profiling', 'right to object'],
    text:
      'Simulated European Data Protection Act, Article 22. Automated decision-making. ' +
      'The data subject shall have the right not to be subject to a decision based solely on automated processing which produces legal effects concerning them. ' +
      'Where such a decision is made, the controller shall provide meaningful human review on request. ' +
      'The data subject may object to automated profiling at any time.',
  },
  {
    sourceId: 'SIM-EU-GDTR-2024',
    jurisdiction: 'EU',
    instrument: 'Simulated European Cross-Border Data Regulation (Demo Corpus)',
    section: 'Art. 5(1)',
    heading: 'Restricted transfers',
    domains: ['cross_border_transfers', 'data_privacy'],
    keywords: ['transfer', 'third country', 'adequacy', 'safeguards'],
    text:
      'Simulated European Cross-Border Data Regulation, Article 5. Transfers of personal data to third countries. ' +
      'Personal data may be transferred to a third country only where an adequacy determination is in force or appropriate safeguards have been documented. ' +
      'A record of every transfer, its legal basis and its destination shall be retained for five years. ' +
      'Transfers lacking documented safeguards are prohibited.',
  },
  {
    sourceId: 'SIM-EU-AIA-2025',
    jurisdiction: 'EU',
    instrument: 'Simulated European High-Risk AI Ordinance (Demo Corpus)',
    section: 'Art. 9(3)',
    heading: 'Human oversight of high-risk systems',
    domains: ['ai_regulation', 'consumer_protection'],
    keywords: ['high-risk', 'human oversight', 'automated', 'override'],
    text:
      'Simulated European High-Risk AI Ordinance, Article 9. Human oversight. ' +
      'A high-risk artificial intelligence system shall be designed to allow effective human oversight before any decision with legal effect is executed. ' +
      'Natural persons shall be able to override, pause or reverse an automated output at any stage. ' +
      'Fully automated adverse decisions against a natural person are prohibited.',
  },
  {
    sourceId: 'SIM-US-CCPA-2020',
    jurisdiction: 'US',
    instrument: 'Simulated US Consumer Data Freedom Act (Demo Corpus)',
    section: '§ 1798.105(a)',
    heading: 'Consumer right to delete',
    domains: ['erasure_rights', 'data_privacy'],
    keywords: ['delete', 'consumer request', 'service provider', 'forty-five days'],
    text:
      'Simulated US Consumer Data Freedom Act, Section 1798.105. Right to delete. ' +
      'A business shall delete personal information upon receipt of a verifiable consumer request within forty-five days. ' +
      'The business shall direct its service providers to delete the personal information from their records as well. ' +
      'A business may deny a deletion request where the information is necessary to complete a transaction, but must explain the denial in writing.',
  },
  {
    sourceId: 'SIM-US-FTCA-2022',
    jurisdiction: 'US',
    instrument: 'Simulated US Fair Trade in Computing Act (Demo Corpus)',
    section: '§ 4(a)',
    heading: 'Free flow and prohibition of localization',
    domains: ['data_localization', 'cross_border_transfers'],
    keywords: ['localization', 'free flow', 'processing within', 'prohibited'],
    text:
      'Simulated US Fair Trade in Computing Act, Section 4. Cross-border data flows. ' +
      'No requirement that personal information be processed or stored exclusively within a specific territory shall be imposed on a business operating in interstate commerce. ' +
      'Localization mandates that prevent the free flow of data are contrary to the policy of this Act. ' +
      'Businesses remain free to choose their processing locations based on operational needs.',
  },
  {
    sourceId: 'SIM-US-BNA-2021',
    jurisdiction: 'US',
    instrument: 'Simulated US Breach Notification Act (Demo Corpus)',
    section: '§ 5(b)',
    heading: 'Breach notification timing',
    domains: ['breach_notification', 'data_privacy'],
    keywords: ['breach', 'notify', 'expedient', 'law enforcement'],
    text:
      'Simulated US Breach Notification Act, Section 5. Notification of security breaches. ' +
      'A business shall notify each affected individual without unreasonable delay following discovery of a breach of security. ' +
      'Notification may be delayed if a law enforcement agency determines that notification would impede a criminal investigation. ' +
      'The content of the notification shall describe the categories of information involved and remedial measures taken.',
  },
  {
    sourceId: 'SIM-CN-DSL-2021',
    jurisdiction: 'CN',
    instrument: 'Simulated Chinese Data Security Statute (Demo Corpus)',
    section: 'Art. 31',
    heading: 'Important data localization',
    domains: ['data_localization', 'cross_border_transfers'],
    keywords: ['localization', 'within the territory', 'processing within', 'residents'],
    text:
      'Simulated Chinese Data Security Statute, Article 31. Localization of important data. ' +
      'Personal information of residents collected within the territory shall be processed and stored within the territory. ' +
      'Where processing outside the territory is unavoidable, a security assessment by the competent authority is required before any transfer. ' +
      'Operators shall maintain a complete inventory of resident data and its processing locations.',
  },
  {
    sourceId: 'SIM-CN-DSL-2021',
    jurisdiction: 'CN',
    instrument: 'Simulated Chinese Data Security Statute (Demo Corpus)',
    section: 'Art. 44',
    heading: 'Retention of transaction records',
    domains: ['erasure_rights', 'data_privacy'],
    keywords: ['retain', 'three years', 'transaction', 'erasure request'],
    text:
      'Simulated Chinese Data Security Statute, Article 44. Record retention. ' +
      'Network operators shall retain transaction and identity verification records for a minimum of three years from the date of the transaction. ' +
      'An erasure request shall not affect the retention obligation imposed by this Article. ' +
      'Retention records shall be produced to the competent authority upon request.',
  },
  {
    sourceId: 'SIM-CN-BL-2023',
    jurisdiction: 'CN',
    instrument: 'Simulated Chinese Generative Platforms Law (Demo Corpus)',
    section: 'Art. 7',
    heading: 'Automated content decisions',
    domains: ['ai_regulation', 'content_moderation'],
    keywords: ['automated', 'content', 'enforcement', 'platform responsibility'],
    text:
      'Simulated Chinese Generative Platforms Law, Article 7. Platform responsibility for generated content. ' +
      'Platforms shall enforce content rules through automated systems operating without human intervention in the first instance. ' +
      'Automated enforcement decisions shall take effect immediately upon issuance. ' +
      'A record of every enforcement action shall be logged and retained for six months.',
  },
  {
    sourceId: 'SIM-GB-OSA-2023',
    jurisdiction: 'GB',
    instrument: 'Simulated UK Online Safety Ordinance (Demo Corpus)',
    section: 's. 24(2)',
    heading: 'Content removal timelines',
    domains: ['content_moderation', 'consumer_protection'],
    keywords: ['remove', 'twenty-four hours', 'reported content', 'duty of care'],
    text:
      'Simulated UK Online Safety Ordinance, Section 24. Duty of care regarding reported content. ' +
      'A regulated service shall remove reported content within twenty-four hours of a validated user report. ' +
      'The service shall publish transparency metrics on removal volumes and timings each quarter. ' +
      'Systems and processes used for removal shall be documented and made available to the regulator on request.',
  },
  {
    sourceId: 'SIM-GB-UKGDPR-2021',
    jurisdiction: 'GB',
    instrument: 'Simulated UK Data Protection Ordinance (Demo Corpus)',
    section: 'Art. 17(1)',
    heading: 'Erasure of personal data',
    domains: ['erasure_rights', 'data_privacy'],
    keywords: ['erasure', 'without undue delay', 'personal data', 'request'],
    text:
      'Simulated UK Data Protection Ordinance, Article 17. Right to erasure. ' +
      'The controller shall erase personal data without undue delay where one of the grounds listed in this Article applies. ' +
      'The controller shall communicate the erasure to each recipient of the personal data. ' +
      'Erasure requests from children must be given priority handling.',
  },
  {
    sourceId: 'SIM-BR-LGPD-2020',
    jurisdiction: 'BR',
    instrument: 'Simulated Brazilian Data Protection Framework (Demo Corpus)',
    section: 'Art. 18-VI',
    heading: 'Deletion of personal data',
    domains: ['erasure_rights', 'data_privacy'],
    keywords: ['deletion', 'anonymization', 'blocking', 'request'],
    text:
      'Simulated Brazilian Data Protection Framework, Article 18. Rights of the data subject. ' +
      'The data subject may request the deletion, anonymization or blocking of unnecessary or excessive personal data. ' +
      'The controller shall respond to the request in a simplified and prompt format. ' +
      'Deletion shall not apply where the data is necessary for compliance with a legal obligation.',
  },
  {
    sourceId: 'SIM-BR-PLD-2022',
    jurisdiction: 'BR',
    instrument: 'Simulated Brazilian Consumer Digital Statute (Demo Corpus)',
    section: 'Art. 12',
    heading: 'Transparent automated decisions',
    domains: ['ai_regulation', 'consumer_protection'],
    keywords: ['automated', 'criteria', 'transparency', 'review'],
    text:
      'Simulated Brazilian Consumer Digital Statute, Article 12. Automated decisions affecting consumers. ' +
      'The consumer shall have the right to request a review of decisions produced by automated criteria affecting their interests. ' +
      'The controller shall provide clear and adequate information about the criteria and procedures used. ' +
      'A named natural person shall be responsible for each automated review decision.',
  },
  {
    sourceId: 'SIM-IN-DPDP-2023',
    jurisdiction: 'IN',
    instrument: 'Simulated Indian Digital Personal Data Code (Demo Corpus)',
    section: 's. 12(1)',
    heading: 'Erasure and grievance redressal',
    domains: ['erasure_rights', 'data_privacy'],
    keywords: ['erasure', 'grievance', 'thirty days', 'redressal'],
    text:
      'Simulated Indian Digital Personal Data Code, Section 12. Erasure and grievance redressal. ' +
      'A Data Fiduciary shall, upon request, erase personal data of a Data Principal after the applicable retention period expires. ' +
      'A grievance related to erasure shall be redressed within thirty days of publication of grievance redressal mechanisms. ' +
      'The Data Fiduciary shall publish the contact details of its grievance officer.',
  },
  {
    sourceId: 'SIM-CA-PIPEDA-2021',
    jurisdiction: 'CA',
    instrument: 'Simulated Canadian Personal Information Act (Demo Corpus)',
    section: 's. 8.3',
    heading: 'Access and correction requests',
    domains: ['data_privacy', 'erasure_rights'],
    keywords: ['access', 'correction', 'thirty days', 'personal information'],
    text:
      'Simulated Canadian Personal Information Act, Section 8. Access to personal information. ' +
      'An organization shall respond to a request for access to personal information no later than thirty days after receipt. ' +
      'The individual may request correction of their personal information where accuracy is contested. ' +
      'The organization shall attach a statement of disagreement to any record it declines to correct.',
  },
  {
    sourceId: 'SIM-CA-PPSR-2022',
    jurisdiction: 'CA',
    instrument: 'Simulated Canadian Platform Safety Regulation (Demo Corpus)',
    section: 's. 19',
    heading: 'Moderation transparency and appeals',
    domains: ['content_moderation', 'consumer_protection'],
    keywords: ['moderation', 'appeal', 'seven days', 'transparency'],
    text:
      'Simulated Canadian Platform Safety Regulation, Section 19. Moderation transparency. ' +
      'A platform shall provide an appeals process allowing a minimum of seven days for a user to appeal a moderation decision. ' +
      'The platform shall report annually on the outcomes of appeals. ' +
      'Decisions to remove content shall include a statement of reasons provided to the affected user.',
  },
  {
    sourceId: 'SIM-SG-PDPA-2020',
    jurisdiction: 'SG',
    instrument: 'Simulated Singapore Data Protection Statute (Demo Corpus)',
    section: 's. 26E',
    heading: 'Data portability and transfer limits',
    domains: ['cross_border_transfers', 'data_privacy'],
    keywords: ['transfer', 'comparable standard', 'portability', 'protection'],
    text:
      'Simulated Singapore Data Protection Statute, Section 26E. Transfer limitation. ' +
      'An organization shall not transfer personal data to a country unless that country affords a standard of protection comparable to this Statute. ' +
      'The organization shall ensure the recipient is bound by legally enforceable obligations to protect the data. ' +
      'A transfer impact assessment shall be completed before the first transfer to each recipient.',
  },
  {
    sourceId: 'SIM-SG-CSA-2022',
    jurisdiction: 'SG',
    instrument: 'Simulated Singapore Cybersecurity Statute (Demo Corpus)',
    section: 's. 30B',
    heading: 'Breach notification to authority',
    domains: ['breach_notification', 'data_privacy'],
    keywords: ['notify', 'three calendar days', 'authority', 'incident'],
    text:
      'Simulated Singapore Cybersecurity Statute, Section 30B. Notification of notifiable incidents. ' +
      'An organization shall notify the Commissioner within three calendar days of assessing that a notifiable incident has occurred. ' +
      'The notification shall include the nature of the incident, the data affected and the containment measures taken. ' +
      'Failure to notify within the prescribed period is an offence under this section.',
  },
];

export const JURISDICTIONS: { code: JurisdictionCode; name: string; flag: string; region: string }[] = [
  { code: 'US', name: 'United States', flag: 'US', region: 'North America' },
  { code: 'EU', name: 'European Union', flag: 'EU', region: 'Europe' },
  { code: 'GB', name: 'United Kingdom', flag: 'GB', region: 'Europe' },
  { code: 'CN', name: 'China', flag: 'CN', region: 'Asia-Pacific' },
  { code: 'BR', name: 'Brazil', flag: 'BR', region: 'South America' },
  { code: 'IN', name: 'India', flag: 'IN', region: 'Asia-Pacific' },
  { code: 'CA', name: 'Canada', flag: 'CA', region: 'North America' },
  { code: 'SG', name: 'Singapore', flag: 'SG', region: 'Asia-Pacific' },
];

export const DOMAINS: { id: DomainId; label: string; description: string }[] = [
  { id: 'data_privacy', label: 'Data Privacy', description: 'Core processing, consent and rights handling' },
  { id: 'data_localization', label: 'Data Localization', description: 'Where data must be processed and stored' },
  { id: 'cross_border_transfers', label: 'Cross-Border Transfers', description: 'Moving data between jurisdictions' },
  { id: 'breach_notification', label: 'Breach Notification', description: 'Incident detection and notification deadlines' },
  { id: 'erasure_rights', label: 'Erasure & Deletion', description: 'Right to delete and retention tensions' },
  { id: 'consumer_protection', label: 'Consumer Protection', description: 'Fairness and transparency duties to end users' },
  { id: 'ai_regulation', label: 'AI Regulation', description: 'Automated decision-making and human oversight' },
  { id: 'content_moderation', label: 'Content Moderation', description: 'Removal duties, appeals and transparency' },
];
