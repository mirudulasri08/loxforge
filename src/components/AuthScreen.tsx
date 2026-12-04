import { useState } from 'react';
import { ShieldCheck, Loader2, Scale, FileWarning } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function AuthScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[480px] h-[480px] rounded-full bg-electric-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-violet-500/10 blur-[120px]" />
      </div>
      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-electric-500 to-violet-500 mb-4 shadow-lg shadow-electric-500/20">
            <Scale className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-4xl font-bold text-white tracking-tight">LEXFORGE</h1>
          <p className="text-slate-400 mt-2 text-sm">
            Cross-Jurisdictional Regulatory Conflict Resolver
          </p>
        </div>

        <div className="bg-navy-900/80 backdrop-blur border border-navy-700 rounded-2xl p-8 shadow-2xl shadow-black/40">
          <div className="flex gap-1 mb-6 bg-navy-950 rounded-lg p-1">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                  mode === m
                    ? 'bg-electric-500/15 text-electric-300'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                {m === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">
                Work email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="counsel@enterprise.com"
                className="w-full bg-navy-950 border border-navy-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-electric-500/50 focus:border-electric-500 transition"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-navy-950 border border-navy-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-electric-500/50 focus:border-electric-500 transition"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3.5 py-2.5 text-xs text-red-300">
                <FileWarning className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-gradient-to-r from-electric-500 to-violet-500 text-white font-semibold py-2.5 rounded-lg text-sm hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>

        <div className="mt-6 flex items-start gap-2.5 text-[11px] text-slate-500 leading-relaxed px-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-slate-600" />
          <p>
            LexForge provides compliance-engineering drafts and technical recommendations, not formal
            legal counsel. All legal interpretations and implementation decisions require qualified
            legal review. Demonstration corpus contains simulated statutes only.
          </p>
        </div>
      </div>
    </div>
  );
}
