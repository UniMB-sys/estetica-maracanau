import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  'https://xweiwhkogjxzqdflblpl.supabase.co';

const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh3ZWl3aGtvZ2p4enFkZmxibHBsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDM2NjU4NywiZXhwIjoyMDg5OTQyNTg3fQ.EUQDE20mLEGj_Pcoem2DNtrqS6fESQihZZdggMC8X8s';

const BUCKET = 'pre-inscricoes';
const FOLDER = 'estetica-maracanau';
const CONSULTORIA_WHATSAPP = '5585997350204';

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function formatBrazilPhone(digits: string): string {
  const clean = digits.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (clean.length === 11) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
  }
  if (clean.length === 10) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
  }
  return clean;
}

async function ensureBucket() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  const exists = buckets?.some((b) => b.id === BUCKET || b.name === BUCKET);
  if (!exists) {
    await supabaseAdmin.storage.createBucket(BUCKET, { public: false });
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const nome = String(body.nome || '').trim();
    const rawWhatsapp = String(body.whatsapp || '').trim();
    const localDigits = rawWhatsapp.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');

    if (nome.length < 3) {
      return res.status(400).json({ error: 'Por favor, informe seu nome completo.' });
    }

    if (localDigits.length < 10 || localDigits.length > 11) {
      return res.status(400).json({ error: 'Por favor, informe um WhatsApp válido com DDD.' });
    }

    const now = new Date();
    const id = crypto.randomUUID().slice(0, 8);
    const safeTimestamp = now.toISOString().replace(/[:.]/g, '-');
    const fileName = `${safeTimestamp}_${id}.json`;
    const filePath = `${FOLDER}/${fileName}`;

    const record = {
      id,
      fileName,
      nome,
      whatsapp: formatBrazilPhone(localDigits),
      whatsapp_digits: `55${localDigits}`,
      curso: 'Estética e Cosmética',
      polo: 'Polo UniMB Maracanaú',
      utm_source: String(body.utm_source || '').slice(0, 120),
      utm_medium: String(body.utm_medium || '').slice(0, 120),
      utm_campaign: String(body.utm_campaign || '').slice(0, 120),
      utm_content: String(body.utm_content || '').slice(0, 120),
      referrer: String(body.referrer || '').slice(0, 250),
      created_at: now.toISOString(),
    };

    await ensureBucket();

    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(filePath, Buffer.from(JSON.stringify(record, null, 2), 'utf-8'), {
        contentType: 'application/json',
        upsert: false,
      });

    if (uploadError) {
      console.error('[pre-inscricao] Erro ao salvar no storage:', uploadError);
      return res.status(500).json({ error: 'Não foi possível registrar sua pré-inscrição. Tente novamente.' });
    }

    const mensagem = `Olá! Me chamo ${nome} e acabei de fazer minha pré-inscrição no novo curso de Estética e Cosmética no Polo UniMB Maracanaú. Gostaria de receber mais informações!`;
    const whatsappUrl = `https://wa.me/${CONSULTORIA_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

    return res.status(200).json({
      ok: true,
      id,
      whatsapp_url: whatsappUrl,
      record,
    });
  } catch (err: any) {
    console.error('[pre-inscricao] Erro inesperado:', err);
    return res.status(500).json({ error: 'Erro interno ao processar pré-inscrição.' });
  }
}
