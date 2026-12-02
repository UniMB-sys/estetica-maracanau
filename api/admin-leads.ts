import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  'https://xweiwhkogjxzqdflblpl.supabase.co';

const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh3ZWl3aGtvZ2p4enFkZmxibHBsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDM2NjU4NywiZXhwIjoyMDg5OTQyNTg3fQ.EUQDE20mLEGj_Pcoem2DNtrqS6fESQihZZdggMC8X8s';

const ADMIN_PIN = process.env.ADMIN_PIN || 'unimb2026';
const BUCKET = 'pre-inscricoes';
const FOLDER = 'estetica-maracanau';

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const providedPin = String(req.headers['x-admin-pin'] || req.query?.pin || '').trim();
  if (!providedPin || providedPin !== ADMIN_PIN) {
    return res.status(401).json({ error: 'Senha de acesso inválida.' });
  }

  try {
    if (req.method === 'DELETE') {
      const fileName = String(req.query?.file || '').trim();
      if (!fileName || fileName.includes('..') || fileName.includes('/')) {
        return res.status(400).json({ error: 'Arquivo inválido.' });
      }
      const { error } = await supabaseAdmin.storage.from(BUCKET).remove([`${FOLDER}/${fileName}`]);
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      return res.status(200).json({ ok: true });
    }

    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Método não permitido.' });
    }

    const { data: files, error: listError } = await supabaseAdmin.storage
      .from(BUCKET)
      .list(FOLDER, {
        limit: 1000,
        sortBy: { column: 'name', order: 'desc' },
      });

    if (listError) {
      if (String(listError.message || '').toLowerCase().includes('not found')) {
        return res.status(200).json({ ok: true, leads: [] });
      }
      return res.status(500).json({ error: listError.message });
    }

    const jsonFiles = (files || []).filter((f) => f.name.endsWith('.json'));

    const leads = await Promise.all(
      jsonFiles.map(async (file) => {
        try {
          const { data: blob, error: dlErr } = await supabaseAdmin.storage
            .from(BUCKET)
            .download(`${FOLDER}/${file.name}`);
          if (dlErr || !blob) return null;
          const text = await blob.text();
          return JSON.parse(text);
        } catch {
          return null;
        }
      })
    );

    const validLeads = leads
      .filter(Boolean)
      .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return res.status(200).json({ ok: true, total: validLeads.length, leads: validLeads });
  } catch (err: any) {
    console.error('[admin-leads] Erro:', err);
    return res.status(500).json({ error: 'Erro ao carregar pré-inscrições.' });
  }
}
