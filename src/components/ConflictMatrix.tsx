import { Grid3x3, ShieldAlert } from 'lucide-react';
import type { ConflictPair } from '@/lib/types';
import { Card, SectionHeading, SeverityChip, VerifiedChip } from './ui';

function Side({
  label,
  party,
}: {
  label: string;
  party: ConflictPair['partyA'];
}) {
  return (
    <div className="flex-1 min-w-0">
      <p className="text-[10px] uppercase tracking-wide text-slate-500 mb-1.5">{label}</p>
      <div className="bg-navy-950/70 border border-navy-700 rounded-lg p-4">
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          <span className="text-xs font-semibold text-electric-300">{party.jurisdiction}</span>
          <span className="font-mono text-[10px] text-slate-500">{party.section}</span>
        </div>
        <p className="text-[11px] text-slate-400">{party.instrument}</p>
        <blockquote className="mt-2.5 text-xs text-slate-200 border-l-2 border-violet-500/40 pl-3 italic leading-relaxed">
          “{party.quotation}”
        </blockquote>
        <p className="mt-2.5 text-[11px] text-slate-400">
          <span className="text-slate-500 font-medium">Obligation: </span>
          {party.obligation}
        </p>
      </div>
    </div>
  );
}

export function ConflictMatrix({ conflicts }: { conflicts: ConflictPair[] }) {
  if (conflicts.length === 0) {
    return (
      <Card className="p-6">
        <SectionHeading icon={Grid3x3} title="Regulatory Conflict Matrix" />
        <p className="text-xs text-slate-400">
          No cross-jurisdiction conflicts were detected for the selected scope. This may mean the
          selected markets do not yet impose opposing statutory duties on this feature.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <Card className="p-6">
        <SectionHeading
          icon={Grid3x3}
          title="Regulatory Conflict Matrix"
          subtitle="Two statutory provisions shown side by side, with the exact quotations that collide."
        />
        <div className="space-y-5">
          {conflicts.map((c) => (
            <div key={c.id} className="bg-navy-950/40 border border-navy-700/70 rounded-xl p-5">
              <div className="flex items-center gap-2 flex-wrap mb-4">
                <p className="text-sm font-semibold text-white">{c.title}</p>
                <SeverityChip severity={c.severity} />
                <VerifiedChip verified={c.verified} />
                {c.humanReviewRequired && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-red-300 border border-red-500/30 rounded-full px-2 py-0.5">
                    <ShieldAlert className="w-3 h-3" />
                    Legal review required
                  </span>
                )}
              </div>

              <div className="flex flex-col lg:flex-row gap-4">
                <Side label="Provision A" party={c.partyA} />
                <div className="hidden lg:flex items-center justify-center w-8">
                  <span className="text-[10px] font-bold text-slate-600 border border-navy-700 rounded-full px-2 py-1">VS</span>
                </div>
                <Side label="Provision B" party={c.partyB} />
              </div>

              <div className="mt-4 grid lg:grid-cols-2 gap-4">
                <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3.5">
                  <p className="text-[10px] uppercase tracking-wide text-red-300/80 mb-1">Why they conflict</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.explanation}</p>
                </div>
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3.5">
                  <p className="text-[10px] uppercase tracking-wide text-emerald-300/80 mb-1">Resolution path</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.resolutionPath}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
