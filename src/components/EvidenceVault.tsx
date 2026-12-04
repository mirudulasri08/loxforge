import { useCallback, useEffect, useRef, useState } from 'react';
import { CloudUpload, FileText, Loader2, Trash2, ShieldCheck, Database } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CORPUS } from '@/lib/corpus';
import { Card, SectionHeading } from './ui';

interface VaultDocument {
  id: string;
  name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
  is_simulated: boolean;
}

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
];

export function EvidenceVault() {
  const [docs, setDocs] = useState<VaultDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('documents')
      .select('id, name, storage_path, mime_type, size_bytes, created_at, is_simulated')
      .order('created_at', { ascending: false });
    if (!err && data) setDocs(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    for (const file of Array.from(files)) {
      if (!ALLOWED_MIMES.includes(file.type)) {
        setError(`"${file.name}" is not a PDF or DOCX file and was not uploaded.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" exceeds the 20 MB limit and was not uploaded.`);
        continue;
      }
      const path = `${user?.id}/${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage
        .from('evidence-vault')
        .upload(path, file, { contentType: file.type });
      if (upErr) {
        setError(`Upload of "${file.name}" failed. Please try again.`);
        continue;
      }
      await supabase.from('documents').insert({
        name: file.name,
        storage_path: path,
        mime_type: file.type,
        size_bytes: file.size,
        is_simulated: false,
      });
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
    load();
  }

  async function handleDelete(doc: VaultDocument) {
    await supabase.storage.from('evidence-vault').remove([doc.storage_path]);
    await supabase.from('documents').delete().eq('id', doc.id);
    load();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="p-6">
        <SectionHeading
          icon={Database}
          title="Legal Evidence Vault"
          subtitle="Upload regulatory corpus documents (PDF / DOCX). Every legal claim in an analysis links back to a cited source."
        />

        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUpload(e.dataTransfer.files);
          }}
          className="block border-2 border-dashed border-navy-700 hover:border-electric-500/50 rounded-xl p-8 text-center cursor-pointer transition-colors bg-navy-950/40"
        >
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
          {uploading ? (
            <Loader2 className="w-8 h-8 text-electric-400 animate-spin mx-auto mb-3" />
          ) : (
            <CloudUpload className="w-8 h-8 text-electric-400 mx-auto mb-3" />
          )}
          <p className="text-sm text-white font-medium">
            {uploading ? 'Uploading…' : 'Drop statutory PDFs or DOCX files here'}
          </p>
          <p className="text-xs text-slate-500 mt-1">PDF and DOCX up to 20 MB each</p>
        </label>

        {error && (
          <p className="mt-3 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}

        <div className="mt-6">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2.5">Uploaded documents</p>
          {loading ? (
            <div className="h-16 rounded-lg bg-navy-800/40 animate-pulse" />
          ) : docs.length === 0 ? (
            <p className="text-xs text-slate-500">No documents uploaded yet.</p>
          ) : (
            <div className="space-y-2">
              {docs.map((d) => (
                <div key={d.id} className="flex items-center gap-3 bg-navy-950/60 border border-navy-800 rounded-lg px-4 py-3">
                  <FileText className="w-4 h-4 text-electric-300 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white truncate">{d.name}</p>
                    <p className="text-[10px] text-slate-500">
                      {(d.size_bytes / 1024).toFixed(0)} KB · {new Date(d.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(d)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                    title="Remove document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-violet-300" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white leading-tight">Simulated Demonstration Corpus</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {CORPUS.length} simulated statutory provisions across {new Set(CORPUS.map((c) => c.jurisdiction)).size} jurisdictions
            </p>
          </div>
        </div>
        <p className="text-xs text-amber-200/70 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3.5 py-2.5 mb-4 leading-relaxed">
          Every instrument below is a clearly-labelled simulated statute created for this
          demonstration. None is a real law, and no analysis output should be read as real statutory
          text.
        </p>
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {CORPUS.map((p) => (
            <div key={`${p.sourceId}-${p.section}`} className="bg-navy-950/60 border border-navy-800 rounded-lg px-4 py-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-electric-300">{p.jurisdiction}</span>
                <span className="text-xs text-white">{p.instrument}</span>
                <span className="font-mono text-[10px] text-slate-500">{p.section}</span>
                <span className="ml-auto text-[10px] font-mono text-slate-600">{p.sourceId}</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">{p.heading}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
