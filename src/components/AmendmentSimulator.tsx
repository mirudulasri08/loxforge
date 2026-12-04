import { useState } from 'react';
import { FlaskConical, ArrowRight, Check, GitCompare, Loader2, AlertTriangle } from 'lucide-react';
import { JURISDICTIONS } from '@/lib/corpus';
import type { AmendmentRecord, AnalysisRecord, JurisdictionCode } from '@/lib/types';
import { Card, SectionHeading, SeverityChip } from './ui';

interface SimulatedAmendment {
  jurisdiction: JurisdictionCode;
  targetSourceId: string;
  title: string;
  summary: string;
  oldClause: string;
  newClause: string;
  newHeading: string;
}

// Pre-drafted simulated amendments so every injected scenario is clearly
// labelled and reproducible. None of these are real statutes.
const SIMULATED_AMENDMENTS: SimulatedAmendment[] = [
  {
    jurisdiction: 'CN',
    targetSourceId: 'SIM-CN-DSL-2021',
    title: 'Simulated CN Amendment 2026-A: shortened retention window',
    summary:
      'Reduces the mandatory transaction-record retention period and adds an explicit cross-border certification path.',
    oldClause:
      'Network operators shall retain transaction and identity verification records for a minimum of three years from the date of the transaction. An erasure request shall not affect the retention obligation imposed by this Article.',
    newClause:
      'Network operators shall retain transaction and identity verification records for a minimum of one year from the date of the transaction. Where a verified erasure request has been completed and the retention period has elapsed, remaining records shall be deleted within thirty days.',
    newHeading: 'Retention of transaction records (amended)',
  },
  {
    jurisdiction: 'EU',
    targetSourceId: 'SIM-EU-DPA-2023',
    title: 'Simulated EU Amendment 2026-B: shortened erasure deadline',
    summary:
      'Shortens the erasure deadline and removes the written-notification allowance for streamlined requests.',
    oldClause:
      'The controller shall erase personal data without undue delay upon a verified request from the data subject. Erasure must be completed within thirty calendar days of request verification. The controller shall inform the data subject of the outcome of the erasure request in writing.',
    newClause:
      'The controller shall erase personal data without undue delay upon a verified request from the data subject. Erasure must be completed within ten calendar days of request verification. The controller shall confirm completion to the data subject through the interface used for the request.',
    newHeading: 'Right to erasure (amended)',
  },
  {
    jurisdiction: 'US',
    targetSourceId: 'SIM-US-FTCA-2022',
    title: 'Simulated US Amendment 2026-C: localization carve-out',
    summary:
      'Adds a narrow carve-out allowing state-level localization mandates for critical infrastructure data.',
    oldClause:
      'No requirement that personal information be processed or stored exclusively within a specific territory shall be imposed on a business operating in interstate commerce. Localization mandates that prevent the free flow of data are contrary to the policy of this Act.',
    newClause:
      'No requirement that personal information be processed or stored exclusively within a specific territory shall be imposed on a business operating in interstate commerce, except where a sector-specific critical infrastructure localization rule applies. Localization mandates that prevent the free flow of data remain contrary to the policy of this Act outside that exception.',
    newHeading: 'Free flow and prohibition of localization (amended)',
  },
];

function ClauseBox({ label, text, tone }: { label: string; text: string; tone: 'old' | 'new' }) {
  const styles =
    tone === 'old'
      ? 'border-red-500/20 bg-red-500/5'
      : 'border-emerald-500/20 bg-emerald-500/5';
  return (
    <div className={`rounded-lg border p-4 flex-1 min-w-0 ${styles}`}>
      <p className={`text-[10px] uppercase tracking-wide mb-2 ${tone === 'old' ? 'text-red-300/80' : 'text-emerald-300/80'}`}>
        {label}
      </p>
      <p className="text-xs text-slate-200 leading-relaxed">{text}</p>
    </div>
  );
}

export function AmendmentSimulator({
  record,
  onAmendmentApplied,
}: {
  record: AnalysisRecord;
  onAmendmentApplied: (a: AmendmentRecord) => void;
}) {
  const [selected, setSelected] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);

  const amendment = SIMULATED_AMENDMENTS[selected];
  const targetProvision = record.obligations.find((o) => o.sourceId === amendment.targetSourceId);
  const inScope = record.jurisdictions.includes(amendment.jurisdiction) && targetProvision;

  async function apply() {
    if (!inScope) return;
    setBusy(true);
    try {
      const { runAnalysis } = await import('@/lib/analysisEngine');
      const result = runAnalysis(record.featureDescription, record.jurisdictions, record.domains, [
        { sourceId: amendment.targetSourceId, text: amendment.newClause, heading: amendment.newHeading },
      ]);
      const affected = record.obligations
        .filter((o) => o.sourceId === amendment.targetSourceId)
        .map((o) => `${o.jurisdiction} ${o.section}`);
      onAmendmentApplied({
        id: `amend-${Date.now()}`,
        jurisdiction: amendment.jurisdiction,
        title: amendment.title,
        createdAt: new Date().toISOString(),
        oldClause: amendment.oldClause,
        newClause: amendment.newClause,
        affectedObligations: affected,
        updatedConflicts: result.conflicts,
        updatedArchitecture: result.architecture,
      });
      setApplied(true);
      setBusy(false);
    } catch {
      setBusy(false);
    }
  }

  const applicable = SIMULATED_AMENDMENTS.filter((a) => record.jurisdictions.includes(a.jurisdiction));
  const options = applicable.length > 0 ? applicable : SIMULATED_AMENDMENTS;

  return (
    <Card className="p-6">
      <SectionHeading
        icon={FlaskConical}
        title="Live Amendment Simulator"
        subtitle="Inject a simulated regulatory amendment, compare clauses and rerun the full analysis against the amended text."
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {options.map((a, i) => (
          <button
            key={a.title}
            onClick={() => {
              setSelected(SIMULATED_AMENDMENTS.indexOf(a));
              setApplied(false);
            }}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              SIMULATED_AMENDMENTS[selected] === a
                ? 'bg-violet-500/15 border-violet-500/50 text-violet-300'
                : 'bg-navy-950 border-navy-700 text-slate-400 hover:text-slate-300'
            }`}
          >
            {a.jurisdiction} · {a.title.split(':')[1]?.trim() ?? a.title}
          </button>
        ))}
      </div>

      <div className="bg-navy-950/60 border border-navy-800 rounded-lg p-4 mb-4">
        <p className="text-xs font-semibold text-white mb-1">{amendment.title}</p>
        <p className="text-[11px] text-slate-400 leading-relaxed">{amendment.summary}</p>
        {!inScope && (
          <p className="mt-2 text-[11px] text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            {amendment.jurisdiction} is not in this analysis's jurisdiction set, so this amendment
            would have no effect here.
          </p>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        <ClauseBox label="Old clause (simulated corpus)" text={amendment.oldClause} tone="old" />
        <div className="hidden lg:flex items-center justify-center">
          <ArrowRight className="w-4 h-4 text-slate-600" />
        </div>
        <ClauseBox label="New clause (simulated amendment)" text={amendment.newClause} tone="new" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <GitCompare className="w-3.5 h-3.5" />
          Simulated amendment — not a real statutory change.
        </p>
        <button
          onClick={apply}
          disabled={!inScope || busy || applied}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-electric-500 text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : applied ? <Check className="w-4 h-4" /> : <FlaskConical className="w-4 h-4" />}
          {applied ? 'Applied' : busy ? 'Rerunning analysis…' : 'Inject & rerun analysis'}
        </button>
      </div>
    </Card>
  );
}

export function AmendmentHistory({ amendments }: { amendments: AmendmentRecord[] }) {
  if (amendments.length === 0) return null;
  return (
    <Card className="p-6">
      <SectionHeading icon={FlaskConical} title="Applied Amendments" subtitle="Simulated amendments injected into this analysis and their downstream effects." />
      <div className="space-y-4">
        {amendments.map((a) => (
          <div key={a.id} className="bg-navy-950/60 border border-navy-800 rounded-lg p-4">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-xs font-semibold text-violet-300">{a.jurisdiction}</span>
              <span className="text-xs text-white">{a.title}</span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2">Affected obligations: {a.affectedObligations.join(', ') || 'none'}</p>
            <div className="grid lg:grid-cols-2 gap-3">
              <div className="bg-red-500/5 border border-red-500/20 rounded p-3">
                <p className="text-[10px] uppercase text-red-300/80 mb-1">Old clause</p>
                <p className="text-[11px] text-slate-300 leading-relaxed">{a.oldClause}</p>
              </div>
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded p-3">
                <p className="text-[10px] uppercase text-emerald-300/80 mb-1">New clause</p>
                <p className="text-[11px] text-slate-300 leading-relaxed">{a.newClause}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
              <span>{a.updatedConflicts.length} conflict{a.updatedConflicts.length === 1 ? '' : 's'} post-amendment</span>
              <span className="text-slate-600">·</span>
              <span>{a.updatedArchitecture.length} architecture solution{a.updatedArchitecture.length === 1 ? '' : 's'}</span>
            </div>
            {a.updatedConflicts.slice(0, 2).map((c) => (
              <div key={c.id} className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                <SeverityChip severity={c.severity} />
                <span>{c.title}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}
