import { useCallback, useEffect, useState } from 'react';
import { LayoutDashboard, FileDown, Loader2, Trash2, Scale, ShieldAlert, Grid3x3, Layers } from 'lucide-react';
import type { AnalysisRecord } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { Card, SectionHeading, RiskBadge, DisclaimerBanner } from './ui';
import { riskStyles } from './ui';
import { DOMAINS, JURISDICTIONS } from '@/lib/corpus';

function jurisdictionName(code: string) {
  return JURISDICTIONS.find((j) => j.code === code)?.name ?? code;
}
function domainLabel(id: string) {
  return DOMAINS.find((d) => d.id === id)?.label ?? id;
}

export function Dashboard({
  analyses,
  onOpen,
  onRefresh,
}: {
  analyses: AnalysisRecord[];
  onOpen: (id: string) => void;
  onRefresh: () => void;
}) {
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const stats = {
    total: analyses.length,
    conflicts: analyses.reduce((n, a) => n + a.conflicts.length, 0),
    review: analyses.filter((a) => a.humanReviewRequired).length,
    jurisdictions: new Set(analyses.flatMap((a) => a.jurisdictions)).size,
  };

  async function downloadPdf(record: AnalysisRecord) {
    setGeneratingId(record.id);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const margin = 48;
      const width = doc.internal.pageSize.getWidth() - margin * 2;
      let y = margin;

      const ensureSpace = (needed: number) => {
        if (y + needed > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
      };

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('LEXFORGE Compliance Report', margin, y);
      y += 20;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(110);
      doc.text(
        'Simulated demonstration data — not formal legal counsel. Requires qualified legal review.',
        margin,
        y,
      );
      y += 14;
      doc.setDrawColor(200);
      doc.line(margin, y, margin + width, y);
      y += 20;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Feature under analysis', margin, y);
      y += 14;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(60);
      const featureLines = doc.splitTextToSize(record.featureDescription, width);
      doc.text(featureLines, margin, y);
      y += featureLines.length * 13 + 6;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(0);
      doc.text(`Overall risk: ${(record.riskLevel ?? 'pending').toUpperCase()}`, margin, y);
      y += 12;
      doc.text(
        `Jurisdictions: ${record.jurisdictions.map(jurisdictionName).join(', ')}`,
        margin,
        y,
      );
      y += 12;
      doc.text(`Domains: ${record.domains.map(domainLabel).join(', ')}`, margin, y);
      y += 22;

      doc.setFontSize(12);
      doc.text(`Extracted obligations (${record.obligations.length})`, margin, y);
      y += 14;
      doc.setFontSize(9);
      for (const o of record.obligations) {
        ensureSpace(58);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0);
        doc.text(`${o.jurisdiction} · ${o.instrument} · ${o.section}`, margin, y);
        y += 12;
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(70);
        const q = doc.splitTextToSize(`"${o.quotation}"`, width);
        ensureSpace(q.length * 11);
        doc.text(q, margin, y);
        y += q.length * 11 + 4;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60);
        const verdict = o.verified ? '[VERIFIED]' : '[UNVERIFIED]';
        doc.text(`${verdict} ${o.obligation}`, margin, y, { maxWidth: width });
        y += 12;
        doc.setDrawColor(225);
        doc.line(margin, y, margin + width, y);
        y += 10;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0);
      ensureSpace(20);
      doc.text(`Detected conflicts (${record.conflicts.length})`, margin, y);
      y += 14;
      doc.setFontSize(9);
      for (const c of record.conflicts) {
        ensureSpace(90);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0);
        doc.text(`${c.title} [${c.severity.toUpperCase()}]`, margin, y);
        y += 12;
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(70);
        const a = doc.splitTextToSize(`A (${c.partyA.jurisdiction} ${c.partyA.section}): "${c.partyA.quotation}"`, width);
        ensureSpace(a.length * 11);
        doc.text(a, margin, y);
        y += a.length * 11 + 3;
        const b = doc.splitTextToSize(`B (${c.partyB.jurisdiction} ${c.partyB.section}): "${c.partyB.quotation}"`, width);
        ensureSpace(b.length * 11);
        doc.text(b, margin, y);
        y += b.length * 11 + 3;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60);
        const ex = doc.splitTextToSize(c.explanation, width);
        ensureSpace(ex.length * 11);
        doc.text(ex, margin, y);
        y += ex.length * 11 + 10;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0);
      ensureSpace(20);
      doc.text(`Recommended architecture (${record.architecture.length})`, margin, y);
      y += 14;
      doc.setFontSize(9);
      for (const s of record.architecture) {
        ensureSpace(50);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0);
        doc.text(`${s.priority} · ${s.category} — ${s.title}`, margin, y);
        y += 12;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60);
        const d = doc.splitTextToSize(s.description, width);
        ensureSpace(d.length * 11);
        doc.text(d, margin, y);
        y += d.length * 11 + 10;
      }

      ensureSpace(60);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(140);
      doc.text(
        'Disclaimer: LexForge provides compliance-engineering drafts and technical recommendations,',
        margin,
        y,
      );
      y += 11;
      doc.text(
        'not formal legal counsel. All legal interpretations require qualified legal review.',
        margin,
        y,
      );

      const safe = (record.featureName || 'analysis').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      doc.save(`lexforge-report-${safe}.pdf`);
    } finally {
      setGeneratingId(null);
    }
  }

  async function remove(id: string) {
    await supabase.from('analyses').delete().eq('id', id);
    onRefresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <DisclaimerBanner />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Analyses run', value: stats.total, icon: LayoutDashboard },
          { label: 'Conflicts found', value: stats.conflicts, icon: Grid3x3 },
          { label: 'Flagged for review', value: stats.review, icon: ShieldAlert },
          { label: 'Jurisdictions covered', value: stats.jurisdictions, icon: Scale },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-5">
            <Icon className="w-4.5 h-4.5 text-electric-300 w-[18px] h-[18px] mb-2.5" />
            <p className="font-display text-2xl font-bold text-white">{value}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{label}</p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <SectionHeading icon={LayoutDashboard} title="Analysis History" subtitle="Every run is stored with its full obligation, conflict and architecture payload." />
        {analyses.length === 0 ? (
          <p className="text-xs text-slate-500">
            No analyses yet. Run your first analysis from the Compliance Analyzer tab.
          </p>
        ) : (
          <div className="space-y-3">
            {analyses.map((a) => (
              <div key={a.id} className="bg-navy-950/60 border border-navy-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <RiskBadge level={a.riskLevel} />
                      {a.humanReviewRequired && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-red-300">
                          <ShieldAlert className="w-3 h-3" />
                          Legal review
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500">
                        {new Date(a.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => onOpen(a.id)}
                      className="text-left text-sm font-medium text-white hover:text-electric-300 transition-colors"
                    >
                      {a.featureName || a.featureDescription.slice(0, 80)}
                    </button>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {a.jurisdictions.map(jurisdictionName).join(', ')} · {a.obligations.length} obligations ·{' '}
                      {a.conflicts.length} conflicts
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => downloadPdf(a)}
                      disabled={generatingId === a.id}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-electric-300 bg-electric-500/10 border border-electric-500/30 rounded-lg px-3 py-1.5 hover:bg-electric-500/20 transition-colors disabled:opacity-50"
                    >
                      {generatingId === a.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileDown className="w-3.5 h-3.5" />
                      )}
                      PDF
                    </button>
                    <button
                      onClick={() => remove(a.id)}
                      className="text-slate-500 hover:text-red-400 transition-colors"
                      title="Delete analysis"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export { riskStyles };
