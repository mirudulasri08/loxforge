import { useMemo, useState } from 'react';
import { Loader2, Play, Check, Sparkles, Gavel, AlertTriangle } from 'lucide-react';
import { DOMAINS, JURISDICTIONS } from '@/lib/corpus';
import type { AnalysisRecord, DomainId, JurisdictionCode } from '@/lib/types';
import { DisclaimerBanner, Card, SectionHeading, RiskBadge, SeverityChip, VerifiedChip, GuardianChip } from './ui';

interface AnalyzerProps {
  onComplete: (record: Omit<AnalysisRecord, 'id' | 'createdAt'>) => void;
  existingFeature?: string | null;
}

const AGENT_ICONS = [Gavel, Sparkles, Check, AlertTriangle];

export function Analyzer({ onComplete, existingFeature }: AnalyzerProps) {
  const [feature, setFeature] = useState(existingFeature ?? '');
  const [selectedJurisdictions, setSelected] = useState<JurisdictionCode[]>(['US', 'EU', 'CN']);
  const [selectedDomains, setSelectedDomains] = useState<DomainId[]>([
    'data_privacy',
    'data_localization',
    'erasure_rights',
    'cross_border_transfers',
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = useMemo(
    () => feature.trim().length > 20 && selectedJurisdictions.length > 0 && selectedDomains.length > 0,
    [feature, selectedJurisdictions, selectedDomains],
  );

  function toggle<T>(list: T[], value: T, setter: (v: T[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function handleAnalyze() {
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      // Simulated multi-agent run latency so the pipeline feels real.
      await new Promise((r) => setTimeout(r, 1400));
      const { runAnalysis } = await import('@/lib/analysisEngine');
      const result = runAnalysis(feature.trim(), selectedJurisdictions, selectedDomains);
      onComplete({
        featureName: feature.trim().split(/[.!\n]/)[0].slice(0, 80),
        featureDescription: feature.trim(),
        jurisdictions: selectedJurisdictions,
        domains: selectedDomains,
        status: 'complete',
        riskLevel: result.riskLevel,
        obligations: result.obligations,
        conflicts: result.conflicts,
        architecture: result.architecture,
        humanReviewRequired: result.humanReviewRequired,
        guardianNotes: result.guardianNotes,
      });
    } catch {
      setError('The analysis engine could not complete. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <DisclaimerBanner />

      <Card className="p-6">
        <SectionHeading
          icon={Sparkles}
          title="Smart Compliance Analyzer"
          subtitle="Describe the product feature, pick target markets and regulatory domains, then run the multi-agent analysis."
        />

        <textarea
          value={feature}
          onChange={(e) => setFeature(e.target.value)}
          rows={4}
          placeholder="e.g. Global user account deletion flow with AI-driven content moderation and multi-region data replication"
          className="w-full bg-navy-950 border border-navy-700 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-electric-500/50 focus:border-electric-500 transition resize-none"
        />

        <div className="mt-5 grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2.5">Jurisdictions</p>
            <div className="flex flex-wrap gap-2">
              {JURISDICTIONS.map((j) => {
                const active = selectedJurisdictions.includes(j.code);
                return (
                  <button
                    key={j.code}
                    onClick={() => toggle(selectedJurisdictions, j.code, setSelected)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      active
                        ? 'bg-electric-500/15 border-electric-500/50 text-electric-300'
                        : 'bg-navy-950 border-navy-700 text-slate-400 hover:border-navy-600 hover:text-slate-300'
                    }`}
                  >
                    {active && <Check className="inline w-3 h-3 mr-1 -mt-0.5" />}
                    {j.flag} {j.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2.5">Regulatory domains</p>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map((d) => {
                const active = selectedDomains.includes(d.id);
                return (
                  <button
                    key={d.id}
                    onClick={() => toggle(selectedDomains, d.id, setSelectedDomains)}
                    title={d.description}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      active
                        ? 'bg-violet-500/15 border-violet-500/50 text-violet-300'
                        : 'bg-navy-950 border-navy-700 text-slate-400 hover:border-navy-600 hover:text-slate-300'
                    }`}
                  >
                    {active && <Check className="inline w-3 h-3 mr-1 -mt-0.5" />}
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3.5 py-2.5">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <p className="text-[11px] text-slate-500">
            Analysis runs against the simulated demo corpus — no real statutory data is used.
          </p>
          <button
            onClick={handleAnalyze}
            disabled={!ready || busy}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-electric-500 to-violet-500 text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {busy ? 'Agents running…' : 'Run analysis'}
          </button>
        </div>
      </Card>

      {busy && (
        <Card className="p-6 animate-slide-up">
          <p className="text-xs text-slate-400 mb-4 uppercase tracking-wide font-medium">Multi-agent pipeline</p>
          <div className="space-y-2.5">
            {['Jurisdiction Mapping', 'Statutory Retrieval', 'Obligation Extraction', 'Conflict Detection', 'Compliance Architecture', 'Rights Guardian', 'Amendment Monitor'].map((agent, i) => (
              <div
                key={agent}
                style={{ animationDelay: `${i * 160}ms` }}
                className="flex items-center gap-3 text-xs text-slate-300 animate-fade-in"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-electric-400 animate-pulse-slow" />
                <span className="font-mono text-[11px] text-slate-500">agent_{i + 1}</span>
                <span>{agent} agent</span>
                <span className="text-slate-600">running…</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function AgentTrace({ steps, verifiedCount, unverifiedCount }: { steps: { agent: string; detail: string; findings: number }[]; verifiedCount: number; unverifiedCount: number }) {
  return (
    <Card className="p-6">
      <SectionHeading
        icon={Gavel}
        title="Multi-Agent Trace"
        subtitle="Every finding below was produced by a named agent step and is reproducible for legal review."
      />
      <div className="space-y-3">
        {steps.map((s, i) => {
          const Icon = AGENT_ICONS[i % AGENT_ICONS.length];
          return (
            <div key={s.agent} className="flex gap-3 items-start bg-navy-950/60 rounded-lg p-3.5 border border-navy-800">
              <div className="w-7 h-7 rounded-md bg-electric-500/10 border border-electric-500/20 flex items-center justify-center shrink-0">
                <Icon className="w-3.5 h-3.5 text-electric-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-semibold text-white">{s.agent}</p>
                  <span className="text-[10px] font-mono text-slate-500">{s.findings} finding{s.findings === 1 ? '' : 's'}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{s.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-xs">
        <span className="text-emerald-300">{verifiedCount} verified citations</span>
        {unverifiedCount > 0 ? (
          <span className="text-amber-300">{unverifiedCount} marked UNVERIFIED</span>
        ) : (
          <span className="text-slate-500">No unsupported claims</span>
        )}
      </div>
    </Card>
  );
}

export function ObligationList({ obligations }: { obligations: AnalysisRecord['obligations'] }) {
  if (obligations.length === 0) {
    return (
      <Card className="p-6">
        <p className="text-xs text-slate-400">No obligations matched the selected scope. Broaden the jurisdictions or domains and rerun.</p>
      </Card>
    );
  }
  return (
    <Card className="p-6">
      <SectionHeading icon={Gavel} title="Extracted Obligations" subtitle="Each obligation carries a verbatim quotation and a section-level citation from the corpus." />
      <div className="space-y-3">
        {obligations.map((o) => (
          <div key={o.id} className="bg-navy-950/60 rounded-lg p-4 border border-navy-800">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-xs font-semibold text-electric-300">{o.jurisdiction}</span>
              <SeverityChip severity={o.severity} />
              <VerifiedChip verified={o.verified} />
              <span className="ml-auto font-mono text-[10px] text-slate-500">{o.sourceId}</span>
            </div>
            <p className="text-xs text-white font-medium">{o.instrument} — {o.section}</p>
            <blockquote className="mt-2 text-xs text-slate-300 border-l-2 border-electric-500/40 pl-3 italic leading-relaxed">
              “{o.quotation}”
            </blockquote>
            <p className="mt-2 text-[11px] text-slate-400">{o.obligation}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function GuardianPanel({ notes, humanReviewRequired }: { notes: AnalysisRecord['guardianNotes']; humanReviewRequired: boolean }) {
  if (notes.length === 0) return null;
  return (
    <Card className="p-6 border-red-500/20">
      <SectionHeading icon={AlertTriangle} title="Mandatory Rights Guardian" subtitle="Protected statutory rights that cannot be weakened for business convenience." />
      {humanReviewRequired && (
        <div className="mb-4 flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3.5 py-2.5 text-xs text-red-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Unresolved conflicts present — this analysis is flagged for human legal review before implementation.</span>
        </div>
      )}
      <div className="space-y-2.5">
        {notes.map((n) => (
          <div key={n.id} className="bg-navy-950/60 rounded-lg p-3.5 border border-navy-800">
            <div className="flex items-center gap-2 flex-wrap">
              <GuardianChip level={n.level} />
              <p className="text-xs font-semibold text-white">{n.title}</p>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{n.detail}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function RiskSummary({ record }: { record: AnalysisRecord }) {
  return (
    <Card className="p-6">
      <SectionHeading icon={Sparkles} title="Result" subtitle="Overall risk posture from the completed run." />
      <div className="flex items-center gap-3">
        <RiskBadge level={record.riskLevel} />
        {record.humanReviewRequired && (
          <span className="text-[11px] text-red-300">Human legal review required</span>
        )}
      </div>
    </Card>
  );
}
