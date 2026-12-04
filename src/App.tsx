import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Scale,
  LayoutDashboard,
  Database,
  FlaskConical,
  LogOut,
  ArrowLeft,
  Loader2,
  Grid3x3,
} from 'lucide-react';
import { useAuth, signOut } from '@/lib/auth';
import { AuthScreen } from '@/components/AuthScreen';
import { Analyzer, AgentTrace, ObligationList, GuardianPanel, RiskSummary } from '@/components/Analyzer';
import { ConflictMatrix } from '@/components/ConflictMatrix';
import { ArchitectureList } from '@/components/ArchitectureList';
import { AmendmentSimulator, AmendmentHistory } from '@/components/AmendmentSimulator';
import { EvidenceVault } from '@/components/EvidenceVault';
import { Dashboard } from '@/components/Dashboard';
import { Card, RiskBadge } from '@/components/ui';
import { runAnalysis } from '@/lib/analysisEngine';
import type { AmendmentRecord, AnalysisRecord } from '@/lib/types';
import { supabase } from '@/lib/supabase';

type Tab = 'analyzer' | 'vault' | 'dashboard' | 'results';

const NAV: { id: Tab; label: string; icon: typeof Scale }[] = [
  { id: 'analyzer', label: 'Compliance Analyzer', icon: Scale },
  { id: 'vault', label: 'Evidence Vault', icon: Database },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

interface AnalysisRow {
  id: string;
  feature_name: string | null;
  feature_description: string;
  jurisdictions: unknown;
  domains: unknown;
  status: string;
  risk_level: string | null;
  obligations: unknown;
  conflicts: unknown;
  architecture: unknown;
  human_review_required: boolean;
  guardian_notes: unknown;
  created_at: string;
}

function toRecord(row: AnalysisRow): AnalysisRecord {
  return {
    id: row.id,
    featureName: row.feature_name ?? '',
    featureDescription: row.feature_description,
    jurisdictions: (row.jurisdictions as AnalysisRecord['jurisdictions']) ?? [],
    domains: (row.domains as AnalysisRecord['domains']) ?? [],
    status: (row.status as AnalysisRecord['status']) ?? 'complete',
    riskLevel: (row.risk_level as AnalysisRecord['riskLevel']) ?? null,
    obligations: (row.obligations as AnalysisRecord['obligations']) ?? [],
    conflicts: (row.conflicts as AnalysisRecord['conflicts']) ?? [],
    architecture: (row.architecture as AnalysisRecord['architecture']) ?? [],
    humanReviewRequired: row.human_review_required,
    guardianNotes: (row.guardian_notes as AnalysisRecord['guardianNotes']) ?? [],
    createdAt: row.created_at,
  };
}

function ResultsView({
  record,
  onBack,
  onAmendment,
}: {
  record: AnalysisRecord;
  onBack: () => void;
  onAmendment: (a: AmendmentRecord) => void;
}) {
  // The engine is deterministic, so re-running on the stored inputs rebuilds
  // the agent trace and citation verification counts exactly.
  const baseline = useMemo(
    () => runAnalysis(record.featureDescription, record.jurisdictions, record.domains),
    [record.featureDescription, record.jurisdictions, record.domains],
  );
  const amendments = record.amendments ?? [];
  const latest = amendments[amendments.length - 1];
  const activeConflicts = latest ? latest.updatedConflicts : record.conflicts;
  const activeArchitecture = latest ? latest.updatedArchitecture : record.architecture;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <span className="text-slate-600">·</span>
        <RiskBadge level={record.riskLevel} />
        <span className="text-[11px] text-slate-500">{new Date(record.createdAt).toLocaleString()}</span>
      </div>

      <Card className="p-6">
        <p className="text-[10px] uppercase tracking-wide text-slate-500 mb-1">Feature under analysis</p>
        <h2 className="font-display text-xl font-semibold text-white leading-snug">{record.featureDescription}</h2>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {record.jurisdictions.map((j) => (
            <span key={j} className="text-[11px] bg-electric-500/10 border border-electric-500/30 text-electric-300 rounded-full px-2.5 py-0.5">
              {j}
            </span>
          ))}
        </div>
      </Card>

      <RiskSummary record={record} />
      <AgentTrace steps={baseline.agentSteps} verifiedCount={baseline.verifiedCount} unverifiedCount={baseline.unverifiedCount} />
      <ObligationList obligations={record.obligations} />
      <ConflictMatrix conflicts={activeConflicts} />
      <GuardianPanel notes={record.guardianNotes} humanReviewRequired={record.humanReviewRequired} />
      <ArchitectureList solutions={activeArchitecture} />
      <AmendmentSimulator record={record} onAmendmentApplied={onAmendment} />
      <AmendmentHistory amendments={amendments} />
    </div>
  );
}

export default function App() {
  const { session, user, loading } = useAuth();
  const [tab, setTab] = useState<Tab>('analyzer');
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  const loadAnalyses = useCallback(async () => {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      setAnalyses((data as AnalysisRow[]).map(toRecord));
    }
    setDataLoading(false);
  }, []);

  useEffect(() => {
    if (session) {
      setDataLoading(true);
      loadAnalyses();
    }
  }, [session, loadAnalyses]);

  const current = analyses.find((a) => a.id === currentId) ?? null;

  async function handleAnalysisComplete(
    draft: Omit<AnalysisRecord, 'id' | 'createdAt'>,
  ) {
    const { data, error } = await supabase
      .from('analyses')
      .insert({
        feature_name: draft.featureName,
        feature_description: draft.featureDescription,
        jurisdictions: draft.jurisdictions,
        domains: draft.domains,
        status: draft.status,
        risk_level: draft.riskLevel,
        obligations: draft.obligations,
        conflicts: draft.conflicts,
        architecture: draft.architecture,
        human_review_required: draft.humanReviewRequired,
        guardian_notes: draft.guardianNotes,
      })
      .select()
      .single();
    if (error || !data) {
      // Fall back to an in-memory record so the UX survives a write failure.
      const local: AnalysisRecord = {
        ...draft,
        id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setAnalyses((prev) => [local, ...prev]);
      setCurrentId(local.id);
      setTab('results');
      return;
    }
    const record = toRecord(data as AnalysisRow);
    setAnalyses((prev) => [record, ...prev]);
    setCurrentId(record.id);
    setTab('results');
  }

  async function handleAmendment(amendment: AmendmentRecord) {
    if (!current) return;
    const { error } = await supabase.from('amendments').insert({
      analysis_id: current.id,
      jurisdiction: amendment.jurisdiction,
      amendment_title: amendment.title,
      old_clause: amendment.oldClause,
      new_clause: amendment.newClause,
      affected_obligations: amendment.affectedObligations,
      updated_conflicts: amendment.updatedConflicts,
      updated_architecture: amendment.updatedArchitecture,
    });
    if (!error) {
      setAnalyses((prev) =>
        prev.map((a) =>
          a.id === current.id
            ? { ...a, amendments: [...(a.amendments ?? []), amendment] }
            : a,
        ),
      );
    }
  }

  // Load saved amendments for the opened analysis.
  useEffect(() => {
    if (!current || current.amendments || current.id.startsWith('local-')) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('amendments')
        .select('*')
        .eq('analysis_id', current.id)
        .order('created_at', { ascending: true });
      if (error || cancelled || !data) return;
      const records: AmendmentRecord[] = (data as {
        id: string;
        jurisdiction: AmendmentRecord['jurisdiction'];
        amendment_title: string;
        old_clause: string;
        new_clause: string;
        affected_obligations: string[];
        updated_conflicts: AmendmentRecord['updatedConflicts'];
        updated_architecture: AmendmentRecord['updatedArchitecture'];
        created_at: string;
      }[]).map((row) => ({
        id: row.id,
        jurisdiction: row.jurisdiction,
        title: row.amendment_title,
        oldClause: row.old_clause,
        newClause: row.new_clause,
        affectedObligations: row.affected_obligations ?? [],
        updatedConflicts: row.updated_conflicts ?? [],
        updatedArchitecture: row.updated_architecture ?? [],
        createdAt: row.created_at,
      }));
      setAnalyses((prev) =>
        prev.map((a) => (a.id === current.id ? { ...a, amendments: records } : a)),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [current?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-electric-400 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-navy-950 text-slate-200">
      <div className="absolute inset-0 pointer-events-none fixed">
        <div className="absolute top-0 left-1/3 w-[560px] h-[560px] rounded-full bg-electric-500/5 blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 w-[480px] h-[480px] rounded-full bg-violet-500/5 blur-[140px]" />
      </div>

      <header className="sticky top-0 z-40 bg-navy-950/80 backdrop-blur border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
          <button
            onClick={() => {
              setTab('analyzer');
              setCurrentId(null);
            }}
            className="flex items-center gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric-500 to-violet-500 flex items-center justify-center shadow-lg shadow-electric-500/20">
              <Scale className="w-4.5 h-4.5 text-white w-[18px] h-[18px]" />
            </div>
            <div className="text-left">
              <p className="font-display font-bold text-white text-lg leading-none tracking-tight">LEXFORGE</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Regulatory Conflict Resolver</p>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 ml-6">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setTab(id);
                  if (id === 'dashboard') setCurrentId(null);
                }}
                className={`inline-flex items-center gap-2 text-sm px-3.5 py-2 rounded-lg transition-colors ${
                  tab === id || (tab === 'results' && id === 'analyzer')
                    ? 'bg-electric-500/10 text-electric-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:block text-xs text-slate-500">{user?.email}</span>
            <button
              onClick={signOut}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Mobile nav */}
        <div className="md:hidden flex gap-2 mb-6 overflow-x-auto">
          {[...NAV, { id: 'results' as const, label: 'Results', icon: Grid3x3 }].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id === 'results' && !current ? 'analyzer' : id)}
              className={`shrink-0 inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors ${
                tab === id
                  ? 'bg-electric-500/10 border-electric-500/40 text-electric-300'
                  : 'border-navy-700 text-slate-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {dataLoading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 text-electric-400 animate-spin" />
          </div>
        )}

        {!dataLoading && tab === 'analyzer' && (
          <Analyzer onComplete={handleAnalysisComplete} />
        )}

        {!dataLoading && tab === 'vault' && <EvidenceVault />}

        {!dataLoading && tab === 'dashboard' && (
          <Dashboard
            analyses={analyses}
            onOpen={(id) => {
              setCurrentId(id);
              setTab('results');
            }}
            onRefresh={loadAnalyses}
          />
        )}

        {!dataLoading && tab === 'results' && current && (
          <ResultsView
            record={current}
            onBack={() => {
              setTab('dashboard');
              setCurrentId(null);
            }}
            onAmendment={handleAmendment}
          />
        )}
      </main>

      <footer className="relative border-t border-navy-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            LexForge provides compliance-engineering drafts and technical recommendations, not formal
            legal counsel. All legal interpretations and implementation decisions require qualified
            legal review. All statutory content in this prototype is simulated demonstration data.
          </p>
        </div>
      </footer>
    </div>
  );
}
