import { Layers, ShieldCheck } from 'lucide-react';
import type { ArchitectureSolution } from '@/lib/types';
import { Card, SectionHeading } from './ui';

const PRIORITY_STYLES: Record<ArchitectureSolution['priority'], string> = {
  P0: 'bg-red-500/10 text-red-300 border-red-500/40',
  P1: 'bg-amber-500/10 text-amber-300 border-amber-500/40',
  P2: 'bg-sky-500/10 text-sky-300 border-sky-500/40',
};

export function ArchitectureList({ solutions }: { solutions: ArchitectureSolution[] }) {
  if (solutions.length === 0) return null;
  return (
    <Card className="p-6">
      <SectionHeading
        icon={Layers}
        title="AI Compliance Architect"
        subtitle="Technical implementation blueprint generated from the detected conflicts and mandatory rights."
      />
      <div className="grid md:grid-cols-2 gap-3.5">
        {solutions.map((s) => (
          <div key={s.id} className="bg-navy-950/60 border border-navy-800 rounded-lg p-4 flex flex-col">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`text-[10px] font-bold border rounded px-1.5 py-0.5 ${PRIORITY_STYLES[s.priority]}`}>
                {s.priority}
              </span>
              <span className="text-[10px] text-violet-300 uppercase tracking-wide">{s.category}</span>
              {s.humanReviewRequired && (
                <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-red-300">
                  <ShieldCheck className="w-3 h-3" />
                  Guardian-controlled
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-white">{s.title}</p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed flex-1">{s.description}</p>
            {s.addresses.length > 0 && (
              <p className="text-[10px] text-slate-500 mt-2.5 font-mono">
                resolves: {s.addresses.join(', ')}
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
