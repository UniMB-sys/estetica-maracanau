import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Lock,
  MessageCircle,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';

interface PreInscricaoLead {
  id: string;
  fileName: string;
  nome: string;
  whatsapp: string;
  whatsapp_digits: string;
  curso: string;
  polo: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  created_at: string;
}

interface AdminPanelProps {
  onBack: () => void;
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const [pin, setPin] = useState(() => sessionStorage.getItem('estetica_admin_pin') || '');
  const [pinInput, setPinInput] = useState('');
  const [leads, setLeads] = useState<PreInscricaoLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  async function fetchLeads(currentPin: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin-leads', {
        headers: { 'x-admin-pin': currentPin },
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          sessionStorage.removeItem('estetica_admin_pin');
          setPin('');
        }
        throw new Error(data.error || 'Falha ao carregar pré-inscrições.');
      }
      sessionStorage.setItem('estetica_admin_pin', currentPin);
      setPin(currentPin);
      setLeads(data.leads || []);
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (pin) {
      fetchLeads(pin);
    }
  }, []);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.nome.toLowerCase().includes(q) ||
        l.whatsapp.toLowerCase().includes(q) ||
        (l.utm_campaign || '').toLowerCase().includes(q)
    );
  }, [leads, search]);

  function exportCsv() {
    const headers = [
      'Data/Hora',
      'Nome',
      'WhatsApp',
      'Curso',
      'Polo',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'UTM Content',
    ];
    const rows = filteredLeads.map((l) => [
      new Date(l.created_at).toLocaleString('pt-BR'),
      l.nome,
      l.whatsapp,
      l.curso,
      l.polo,
      l.utm_source || '',
      l.utm_medium || '',
      l.utm_campaign || '',
      l.utm_content || '',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pre-inscricoes-estetica-maracanau-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDelete(fileName: string) {
    if (!window.confirm('Remover este registro da lista de pré-inscrições?')) return;
    try {
      const res = await fetch(`/api/admin-leads?file=${encodeURIComponent(fileName)}`, {
        method: 'DELETE',
        headers: { 'x-admin-pin': pin },
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((item) => item.fileName !== fileName));
      }
    } catch {
      alert('Não foi possível excluir o registro.');
    }
  }

  if (!pin) {
    return (
      <div className="min-h-screen crimson-hero-bg flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#320508]/95 border border-[#D4AF37]/30 p-7 shadow-2xl">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F5D67B] mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-center text-white">Painel de Pré-Inscrições</h1>
          <p className="text-xs text-center text-white/65 mt-1">
            Estética e Cosmética • Polo UniMB Maracanaú
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLeads(pinInput.trim());
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#F5D67B] mb-1.5">
                Senha de acesso
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Digite a senha"
                className="w-full rounded-xl bg-black/35 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#D4AF37]"
                required
              />
            </div>

            {error && <p className="text-xs text-red-300 bg-red-950/60 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full gold-button text-[#2b0305] font-extrabold text-sm py-3 rounded-xl transition cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Verificando...' : 'Entrar no Painel'}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-white/60 hover:text-white py-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar para a página de pré-inscrição
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a0304] text-white px-4 py-6 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs text-[#F5D67B] hover:underline mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar para a página pública
            </button>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Pré-Inscrições • Estética e Cosmética
            </h1>
            <p className="text-sm text-white/65">
              Polo UniMB Maracanaú (lista isolada do CRM para campanha Instagram)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => fetchLeads(pin)}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
            <button
              onClick={exportCsv}
              disabled={filteredLeads.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl gold-button text-[#2b0305] text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Exportar Excel (CSV)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5D67B]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-white/60">Total de Interessados</p>
              <p className="text-2xl font-extrabold">{leads.length}</p>
            </div>
          </div>

          <div className="sm:col-span-2 rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, WhatsApp ou campanha..."
                className="w-full rounded-xl bg-black/35 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-950/60 border border-red-500/30 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          {filteredLeads.length === 0 ? (
            <div className="p-10 text-center text-white/55 text-sm">
              {loading ? 'Carregando pré-inscrições...' : 'Nenhuma pré-inscrição encontrada ainda.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-black/30 text-xs uppercase tracking-wider text-[#F5D67B]/90">
                  <tr>
                    <th className="px-4 py-3.5">Nome</th>
                    <th className="px-4 py-3.5">WhatsApp</th>
                    <th className="px-4 py-3.5">Origem / Campanha</th>
                    <th className="px-4 py-3.5">Data</th>
                    <th className="px-4 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredLeads.map((lead) => {
                    const contactMsg = `Olá ${lead.nome}! Tudo bem? Recebemos sua pré-inscrição para o novo curso de Estética e Cosmética no Polo UniMB Maracanaú. Posso te passar os detalhes?`;
                    const waLink = `https://wa.me/${lead.whatsapp_digits}?text=${encodeURIComponent(contactMsg)}`;
                    return (
                      <tr key={lead.id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3.5 font-semibold text-white">{lead.nome}</td>
                        <td className="px-4 py-3.5 text-white/85 whitespace-nowrap">{lead.whatsapp}</td>
                        <td className="px-4 py-3.5 text-xs text-white/65">
                          {[lead.utm_source, lead.utm_campaign].filter(Boolean).join(' • ') || 'Direto / Instagram'}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-white/65 whitespace-nowrap">
                          {new Date(lead.created_at).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>
                            <button
                              onClick={() => handleDelete(lead.fileName)}
                              title="Remover registro"
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/50 hover:text-red-300 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
