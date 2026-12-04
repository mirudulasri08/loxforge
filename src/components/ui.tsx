import { AlertTriangle, ShieldAlert, ShieldCheck, Info } from 'lucide-react';
import type { ReactNode } from 'react';

export function riskStyles(level: string): { chip: string; dot: string; label: string } {
  switch (level) {
    case 'critical':
      return { chip: 'bg-red-500/10 text-red-300 border-red-500/40', dot: 'bg-red-400', label: 'Critical' };
    case 'high':
      return { chip: 'bg-amber-500/10 text-amber-300 border-amber-500/40', dot: 'bg-amber-400', label: 'High' };
    case 'medium':
      return { chip: 'bg-sky-500/10 text-sky-300 border-sky-500/40', dot: 'bg-sky-400', label: 'Medium' };
    default:
      return { chip: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40', dot: 'bg-emerald-400', label: 'Low' };
  }
}

export function RiskBadge({ level }: { level: string | null }) {
  const s = riskStyles(level ?? 'low');
  if (!level) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 border border-navy-700 rounded-full px-2.5 py-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
        Pending
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium border rounded-full px-2.5 py-0.5 ${s.chip}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function SeverityChip({ severity }: { severity: string }) {
  const map: Record<string, string> = {
    critical: 'bg-red-500/10 text-red-300 border-red-500/40',
    high: 'bg-amber-500/10 text-amber-300 border-amber-500/40',
    medium: 'bg-sky-500/10 text-sky-300 border-sky-500/40',
    low: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40',
  };
  return (
    <span className={`text-[11px] font-medium border rounded-full px-2 py-0.5 ${map[severity] ?? map.low}`}>
      {severity}
    </span>
  );
}

export function VerifiedChip({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
      <ShieldCheck className="w-3.5 h-3.5" />
      Verified citation
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[11px] text-amber-300 font-medium">
      <AlertTriangle className="w-3.5 h-3.5" />
      UNVERIFIED
    </span>
  );
}

export function GuardianChip({ level }: { level: 'info' | 'warning' | 'blocked' }) {
  const map = {
    info: { icon: Info, cls: 'text-sky-300 border-sky-500/30 bg-sky-500/10', label: 'Info' },
    warning: { icon: AlertTriangle, cls: 'text-amber-300 border-amber-500/30 bg-amber-500/10', label: 'Warning' },
    blocked: { icon: ShieldAlert, cls: 'text-red-300 border-red-500/40 bg-red-500/10', label: 'Protected Right' },
  } as const;
  const { icon: Icon, cls, label } = map[level];
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-medium border rounded-full px-2 py-0.5 ${cls}`}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-navy-900/60 border border-navy-700/70 rounded-xl backdrop-blur ${className}`}>
      {children}
    </div>
  );
}

export function SectionHeading({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="w-9 h-9 rounded-lg bg-electric-500/10 border border-electric-500/20 flex items-center justify-center shrink-0">
        <Icon className="w-4.5 h-4.5 text-electric-300 w-[18px] h-[18px]" />
      </div>
      <div>
        <h2 className="font-display text-lg font-semibold text-white leading-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

export function DisclaimerBanner() {
  return (
    <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg px-4 py-2.5 text-[11px] text-amber-200/80 leading-relaxed">
      LexForge provides compliance-engineering drafts and technical recommendations, not formal legal
      counsel. All legal interpretations and implementation decisions require qualified legal review.
      Demonstration corpus contains simulated statutes only — nothing here is a real statutory provision.
    </div>
  );
}
