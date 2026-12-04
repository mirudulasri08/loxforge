/*
# Evidence Vault storage bucket + access policies

1. Purpose
Create a private storage bucket `evidence-vault` for uploaded PDF/DOCX
regulatory corpus documents, plus owner-scoped access policies so each
authenticated user can only read and write their own files.

2. Changes
- Inserts the `evidence-vault` bucket (private, 20 MB file limit, PDF/DOCX
  allow-list) if it does not already exist.
- Enables RLS-restricted access on storage.objects via four owner-scoped
  policies limited to the `evidence-vault` bucket:
  SELECT, INSERT, UPDATE, DELETE - each restricted to
  `(storage.foldername(name))[1] = auth.uid()::text`.

3. Security
- No anon access. Every operation requires an authenticated session and
  folder ownership matching the user id.

4. Notes
- File limit and MIME allow-list are enforced at the bucket level; the
  application additionally validates type and size before upload.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'evidence-vault',
  'evidence-vault',
  false,
  20971520,
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ]
)
ON CONFLICT (id) DO UPDATE
SET file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types,
    public = EXCLUDED.public;

DROP POLICY IF EXISTS "evidence_vault_select_own" ON storage.objects;
CREATE POLICY "evidence_vault_select_own" ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'evidence-vault'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "evidence_vault_insert_own" ON storage.objects;
CREATE POLICY "evidence_vault_insert_own" ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'evidence-vault'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "evidence_vault_update_own" ON storage.objects;
CREATE POLICY "evidence_vault_update_own" ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'evidence-vault'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'evidence-vault'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "evidence_vault_delete_own" ON storage.objects;
CREATE POLICY "evidence_vault_delete_own" ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'evidence-vault'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
