import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Globe,
  GraduationCap,
  Heart,
  Laptop,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import AdminPanel from './components/AdminPanel';
import PoloRouteMap from './components/PoloRouteMap';

const CONSULTORIA_PHONE_DISPLAY = '(85) 99735-0204';
const CONSULTORIA_WHATSAPP_RAW = '5585997350204';

function formatPhoneMask(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function getUtmParams() {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || '',
    utm_medium: params.get('utm_medium') || '',
    utm_campaign: params.get('utm_campaign') || '',
    utm_content: params.get('utm_content') || '',
    referrer: document.referrer || '',
  };
}

export default function App() {
  const [isAdminView, setIsAdminView] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.toLowerCase().startsWith('/admin');
  });

  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState<string | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [selectedPoloPhoto, setSelectedPoloPhoto] = useState(0);

  const poloPhotos = [
    {
      src: '/media/polo-fachada-1.jpg',
      alt: 'Fachada frontal do Polo UniMB Maracanaú — Korban Grupo Educacional',
      label: 'Vista Frontal',
    },
    {
      src: '/media/polo-fachada-2.jpg',
      alt: 'Vista aérea e entorno do Polo UniMB Maracanaú',
      label: 'Vista Aérea',
    },
    {
      src: '/media/polo-fachada-3.jpg',
      alt: 'Entrada principal do Polo UniMB Maracanaú',
      label: 'Entrada Principal',
    },
  ];

  const videoRef = useRef<HTMLVideoElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminView(window.location.pathname.toLowerCase().startsWith('/admin'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigateToPublic() {
    window.history.pushState(null, '', '/');
    setIsAdminView(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (isAdminView) {
    return <AdminPanel onBack={navigateToPublic} />;
  }

  function scrollToForm() {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function handlePlayVideo() {
    if (!videoRef.current) return;
    videoRef.current.play().catch(() => {});
    setVideoPlaying(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = nome.trim();
    const digits = whatsapp.replace(/\D/g, '');

    if (trimmedName.length < 3) {
      setError('Por favor, informe seu nome completo.');
      return;
    }

    if (digits.length < 10 || digits.length > 11) {
      setError('Informe um número de WhatsApp válido com DDD.');
      return;
    }

    setSubmitting(true);

    const fallbackMsg = `Olá! Me chamo ${trimmedName} e acabei de fazer minha pré-inscrição no novo curso de Estética e Cosmética no Polo UniMB Maracanaú. Gostaria de receber mais informações!`;
    const fallbackWaUrl = `https://wa.me/${CONSULTORIA_WHATSAPP_RAW}?text=${encodeURIComponent(fallbackMsg)}`;

    try {
      const response = await fetch('/api/pre-inscricao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: trimmedName,
          whatsapp,
          ...getUtmParams(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível concluir sua pré-inscrição.');
      }

      const targetUrl = data.whatsapp_url || fallbackWaUrl;
      setSubmittedWhatsappUrl(targetUrl);

      setTimeout(() => {
        window.location.href = targetUrl;
      }, 1300);
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro ao enviar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  const firstSemesterSubjects = [
    {
      name: 'Morfofisiologia Humana',
      hours: '70h',
      badge: '37h Prática em Laboratório',
      detail: 'Laboratório da Área da Saúde II (Morfofisiologia Humana) • 30h ao vivo • 3h prova presencial',
      hasLab: true,
    },
    {
      name: 'Química Cosmética e Fundamentos de Cosmetologia',
      hours: '70h',
      badge: '37h Prática em Laboratório',
      detail: 'Laboratório da Área da Saúde I (Bioquímica e Microscopia) • 30h ao vivo • 3h prova presencial',
      hasLab: true,
    },
    {
      name: 'Massoterapia e Técnicas Manuais Estéticas',
      hours: '60h',
      badge: '37h Lab. + 20h Presencial',
      detail: 'Laboratório Específico de Estética • 20h teórica presencial • 3h prova presencial',
      hasLab: true,
    },
    {
      name: 'Biossegurança e Vigilância Sanitária',
      hours: '60h',
      badge: 'AVA + Prova Presencial',
      detail: '57h conteúdo digital (AVA) • 3h avaliação presencial no polo',
      hasLab: false,
    },
    {
      name: 'Modelo de Negócios e Empreendedorismo em Estética',
      hours: '60h',
      badge: 'Aulas ao Vivo + AVA',
      detail: '30h teórica ao vivo (síncrono) • 27h AVA • 3h prova presencial',
      hasLab: false,
    },
    {
      name: 'Educar para Aprender a Distância e Mercado Profissional',
      hours: '30h',
      badge: 'AVA + Prova Presencial',
      detail: '28h conteúdo digital (AVA) • 2h avaliação presencial no polo',
      hasLab: false,
    },
  ];

  const highlights = [
    {
      icon: Sparkles,
      title: 'Ciência, Tecnologia e Cuidado',
      desc: 'Muito além da aparência, a estética une ciência, tecnologia, cuidado e bem-estar.',
    },
    {
      icon: Heart,
      title: 'Tratamentos Faciais e Corporais',
      desc: 'Aprenda técnicas modernas faciais e corporais que valorizam a beleza e a autoestima.',
    },
    {
      icon: ShieldCheck,
      title: 'Conhecimento na Prática',
      desc: 'No UniMB, você transforma conhecimento em prática, talento em oportunidades e paixão em profissão.',
    },
    {
      icon: TrendingUp,
      title: 'Mercado em Constante Crescimento',
      desc: 'Prepare-se para conquistar seu espaço em uma das áreas que mais crescem no Brasil.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col crimson-hero-bg text-white">
      {/* Barra superior institucional */}
      <header className="w-full border-b border-[#D4AF37]/20 bg-black/25 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/media/logo-unimb.png"
              alt="UniMB — Centro Universitário Maciço de Baturité"
              className="h-9 w-auto object-contain drop-shadow"
            />
            <div className="leading-tight">
              <p className="font-display text-xs sm:text-sm font-bold tracking-wider text-[#F5D67B]">
                UniMB
              </p>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-white/75">
                Polo Maracanaú
              </p>
            </div>
          </div>

          <button
            onClick={scrollToForm}
            className="gold-button text-[#2b0305] font-extrabold text-xs sm:text-sm px-4 py-2 rounded-full transition cursor-pointer"
          >
            Pré-Inscrição
          </button>
        </div>
      </header>

      {/* HERO + FORMULÁRIO ACIMA DA DOBRA */}
      <main className="flex-1">
        <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 px-4">
          {/* Imagem sutil de fundo no topo */}
          <div
            className="absolute inset-x-0 top-0 h-[420px] opacity-20 pointer-events-none bg-cover bg-center"
            style={{
              backgroundImage: "url('/media/feed-estetica.jpg')",
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 100%)',
            }}
          />

          <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Coluna esquerda: Headline & Identidade */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/35 border border-[#D4AF37]/55 shadow-lg mb-5">
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-[#3a0407] text-[11px] font-extrabold uppercase tracking-wider">
                  Novo Curso
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold tracking-wide text-[#F9E39B]">
                  <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                  POLO UNIMB MARACANAÚ
                </span>
              </div>

              <p className="font-display text-xs sm:text-sm uppercase tracking-[0.26em] text-white/80 mb-2">
                Centro Universitário Maciço de Baturité
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-white drop-shadow-sm">
                ESTÉTICA E{' '}
                <span className="gold-text block sm:inline">COSMÉTICA</span>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-white/85 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Chegou o novo curso do UniMB em Maracanaú para{' '}
                <strong className="text-[#F9E39B] font-semibold">
                  transformar talento em profissão
                </strong>
                . Garanta sua pré-inscrição e receba todas as informações em primeira mão.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs sm:text-sm text-white/80">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F9E39B] font-semibold">
                  <GraduationCap className="w-4 h-4 text-[#F5D67B]" />
                  Semipresencial • Turma 2027.1
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/12">
                  <CheckCircle2 className="w-4 h-4 text-[#F5D67B]" />
                  111h de prática em laboratório no 1º sem.
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/12">
                  <CheckCircle2 className="w-4 h-4 text-[#F5D67B]" />
                  Atendimento direto no WhatsApp
                </span>
              </div>
            </div>

            {/* Coluna direita: Card de Pré-Inscrição (Alta Conversão) */}
            <div ref={formSectionRef} className="lg:col-span-5">
              <div className="rounded-3xl bg-[#2a0407]/92 backdrop-blur-xl border border-[#D4AF37]/45 p-6 sm:p-7 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.85)]">
                {submittedWhatsappUrl ? (
                  <div className="py-4 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-extrabold text-white">
                        Pré-inscrição confirmada!
                      </h2>
                      <p className="text-sm text-white/80 mt-2 leading-relaxed">
                        Obrigado, <strong className="text-[#F9E39B]">{nome}</strong>! Estamos te
                        redirecionando para o WhatsApp da Consultoria Educacional do Polo UniMB
                        Maracanaú...
                      </p>
                    </div>

                    <a
                      href={submittedWhatsappUrl}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-sm py-4 px-5 shadow-lg shadow-emerald-900/40 transition"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Abrir WhatsApp agora
                    </a>

                    <p className="text-[11px] text-white/55">
                      Se não abrir automaticamente, toque no botão verde acima.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F5D67B]">
                        Pré-Inscrição Gratuita
                      </p>
                      <h2 className="text-2xl font-extrabold text-white mt-1">
                        Garanta seu interesse
                      </h2>
                      <p className="text-xs sm:text-sm text-white/70 mt-1">
                        Preencha seus dados abaixo em menos de 15 segundos.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label
                          htmlFor="nome"
                          className="block text-xs font-bold uppercase tracking-wider text-[#F9E39B] mb-1.5"
                        >
                          Nome completo
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="nome"
                            name="nome"
                            type="text"
                            autoComplete="name"
                            required
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            placeholder="Digite seu nome completo"
                            className="w-full rounded-xl bg-black/40 border border-white/20 pl-10 pr-4 py-3.5 text-sm sm:text-base text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5D67B] focus:ring-2 focus:ring-[#D4AF37]/25 transition"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="whatsapp"
                          className="block text-xs font-bold uppercase tracking-wider text-[#F9E39B] mb-1.5"
                        >
                          WhatsApp (com DDD)
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="whatsapp"
                            name="whatsapp"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel"
                            required
                            value={whatsapp}
                            onChange={(e) => setWhatsapp(formatPhoneMask(e.target.value))}
                            placeholder="(85) 99999-9999"
                            className="w-full rounded-xl bg-black/40 border border-white/20 pl-10 pr-4 py-3.5 text-sm sm:text-base text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5D67B] focus:ring-2 focus:ring-[#D4AF37]/25 transition"
                          />
                        </div>
                      </div>

                      {error && (
                        <div className="rounded-xl bg-red-950/75 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200">
                          {error}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full gold-button text-[#2b0305] font-extrabold text-sm sm:text-base py-4 px-5 rounded-2xl flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer disabled:opacity-70"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Enviando pré-inscrição...
                          </>
                        ) : (
                          <>
                            INSCREVA-SE AGORA
                            <ArrowRight className="w-5 h-5" />
                          </>
                        )}
                      </button>

                      <p className="text-[11px] text-center text-white/60 leading-relaxed">
                        Ao clicar, seus dados ficam registrados na lista de interesse do Polo UniMB
                        Maracanaú e você é direcionado(a) ao nosso WhatsApp oficial.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO DO VÍDEO PROMOCIONAL + DIFERENCIAIS */}
        <section className="py-12 sm:py-16 px-4 border-t border-[#D4AF37]/15 bg-black/20">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Vídeo vertical 9:16 */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[320px] aspect-[9/16] rounded-[28px] overflow-hidden border-2 border-[#D4AF37]/45 bg-black shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)]">
                <video
                  ref={videoRef}
                  src="/media/video-estetica.mp4"
                  poster="/media/story-estetica.jpg"
                  controls={videoPlaying}
                  playsInline
                  preload="metadata"
                  onPlay={() => setVideoPlaying(true)}
                  onPause={() => setVideoPlaying(false)}
                  className="w-full h-full object-cover"
                />

                {!videoPlaying && (
                  <button
                    type="button"
                    onClick={handlePlayVideo}
                    aria-label="Assistir vídeo de apresentação do curso"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col items-center justify-center gap-3 group cursor-pointer"
                  >
                    <span className="w-16 h-16 rounded-full gold-button text-[#2b0305] flex items-center justify-center group-hover:scale-105 transition">
                      <Play className="w-7 h-7 fill-current ml-0.5" />
                    </span>
                    <span className="px-4 py-1.5 rounded-full bg-black/65 border border-[#D4AF37]/45 text-xs font-bold tracking-wide text-[#F9E39B]">
                      Assista ao vídeo do curso
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Pilares do curso (baseados no vídeo oficial) */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F5D67B]">
                  Transformar a beleza é também transformar vidas
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-2 leading-tight">
                  Dê o primeiro passo rumo ao futuro que você sempre sonhou
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl bg-white/[0.04] border border-[#D4AF37]/20 p-5 hover:border-[#D4AF37]/45 transition"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#F5D67B] mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-base text-white">{item.title}</h3>
                      <p className="text-sm text-white/70 mt-1.5 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  onClick={scrollToForm}
                  className="inline-flex items-center justify-center gap-2 gold-button text-[#2b0305] font-extrabold text-sm sm:text-base px-7 py-4 rounded-2xl transition cursor-pointer w-full sm:w-auto"
                >
                  Quero fazer minha Pré-Inscrição
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* MODALIDADE SEMIPRESENCIAL & GRADE DO 1º SEMESTRE (2027.1) */}
        <section className="py-12 sm:py-16 px-4 border-t border-[#D4AF37]/15">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F9E39B]">
                <BookOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
                Formato Semipresencial • Implantação 2027.1
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-3 leading-tight">
                Prática real em laboratório desde o 1º semestre
              </h2>
              <p className="text-sm sm:text-base text-white/75 mt-2 leading-relaxed">
                Estruturado conforme a <strong className="text-white">Portaria MEC nº 378/2025</strong>,
                combinando atividades presenciais no polo, laboratórios especializados, aulas ao
                vivo e flexibilidade no ambiente digital (AVA).
              </p>
            </div>

            {/* Cards de resumo do formato */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#450509]/90 to-[#240305]/95 border border-[#D4AF37]/35 p-5 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D67B] shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold gold-text leading-none">111 horas</p>
                  <p className="text-sm font-bold text-white mt-1">Prática em Laboratórios</p>
                  <p className="text-xs text-white/70 mt-1">
                    Morfofisiologia Humana, Bioquímica e Microscopia e Laboratório Específico de
                    Estética.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#450509]/90 to-[#240305]/95 border border-[#D4AF37]/35 p-5 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D67B] shrink-0">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold gold-text leading-none">Semipresencial</p>
                  <p className="text-sm font-bold text-white mt-1">Flexibilidade com Prática</p>
                  <p className="text-xs text-white/70 mt-1">
                    Aulas presenciais e avaliações no polo, 90h de encontros ao vivo e 112h no AVA.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#450509]/90 to-[#240305]/95 border border-[#D4AF37]/35 p-5 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D67B] shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold gold-text leading-none">350 horas</p>
                  <p className="text-sm font-bold text-white mt-1">Matriz do 1º Semestre</p>
                  <p className="text-xs text-white/70 mt-1">
                    6 disciplinas completas unindo saúde, cosmetologia, prática estética e negócios.
                  </p>
                </div>
              </div>
            </div>

            {/* Grade do 1º Semestre */}
            <div className="rounded-3xl bg-[#2a0407]/90 border border-[#D4AF37]/35 p-5 sm:p-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-5 border-b border-white/10">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5D67B]">
                    Matriz Curricular • Turma 2027.1
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                    Disciplinas do 1º Semestre
                  </h3>
                </div>
                <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-white/8 border border-[#D4AF37]/35 text-xs font-bold text-[#F9E39B]">
                  CH Total: 350h
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {firstSemesterSubjects.map((subject, idx) => (
                  <div
                    key={subject.name}
                    className="rounded-2xl bg-black/30 border border-white/10 hover:border-[#D4AF37]/45 p-4 sm:p-5 transition flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#F5D67B] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <h4 className="font-bold text-sm sm:text-base text-white leading-snug">
                          {subject.name}
                        </h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-xs font-extrabold text-[#F9E39B] shrink-0">
                        {subject.hours}
                      </span>
                    </div>

                    <div className="space-y-1.5 pl-8">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          subject.hasLab
                            ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                            : 'bg-white/8 border border-white/15 text-white/80'
                        }`}
                      >
                        {subject.hasLab && <FlaskConical className="w-3 h-3" />}
                        {subject.badge}
                      </span>
                      <p className="text-xs text-white/65 leading-relaxed">{subject.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-white/75 text-center sm:text-left">
                  Garanta sua pré-inscrição gratuita para receber condições especiais da{' '}
                  <strong className="text-[#F9E39B]">Turma 2027.1</strong>.
                </p>
                <button
                  onClick={scrollToForm}
                  className="gold-button text-[#2b0305] font-extrabold text-sm px-6 py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto shrink-0"
                >
                  Garantir vaga na Turma 2027.1
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* LIDERANÇA & GESTÃO ACADÊMICA — LISK LOBO */}
        <section className="py-12 sm:py-16 px-4 border-t border-[#D4AF37]/15">
          <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-[#3d0408]/95 via-[#2a0306]/95 to-[#1b0204]/95 border border-[#D4AF37]/35 p-6 sm:p-10 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[300px]">
                  <div className="absolute -inset-1 rounded-[26px] bg-gradient-to-br from-[#F5D67B]/60 via-[#D4AF37]/25 to-transparent blur-sm" />
                  <img
                    src="/media/lisk-lobo.jpg"
                    alt="Lisk Lobo — Fisioterapeuta, Mestre em Saúde Coletiva e Diretora do Idear Hub"
                    className="relative w-full aspect-[3/4] object-cover object-top rounded-3xl border border-[#D4AF37]/50 shadow-2xl"
                  />
                </div>
              </div>

              <div className="md:col-span-7 text-center md:text-left space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F9E39B]">
                  <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Gestão Acadêmica &amp; Liderança
                </span>

                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    Lisk Lobo
                  </h2>
                  <p className="text-sm sm:text-base font-semibold text-[#F5D67B] mt-1">
                    Fisioterapeuta • Mestre em Saúde Coletiva • Diretora do Idear Hub
                  </p>
                </div>

                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  Fisioterapeuta e Mestre em Saúde Coletiva, com{' '}
                  <strong className="text-[#F9E39B]">20 anos no ensino superior</strong> e{' '}
                  <strong className="text-[#F9E39B]">
                    15 anos dedicados à gestão acadêmica de estética
                  </strong>
                  .
                </p>

                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  Está à frente do <strong className="text-white">Idear Hub</strong> como diretora,
                  com foco em pós-graduação em saúde e estética avançada.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-2xl bg-black/30 border border-[#D4AF37]/25 px-4 py-3 text-center md:text-left">
                    <p className="text-xl font-extrabold gold-text">20 anos</p>
                    <p className="text-xs text-white/70 mt-0.5">no ensino superior</p>
                  </div>
                  <div className="rounded-2xl bg-black/30 border border-[#D4AF37]/25 px-4 py-3 text-center md:text-left">
                    <p className="text-xl font-extrabold gold-text">15 anos</p>
                    <p className="text-xs text-white/70 mt-0.5">em gestão acadêmica de estética</p>
                  </div>
                  <div className="rounded-2xl bg-black/30 border border-[#D4AF37]/25 px-4 py-3 text-center md:text-left">
                    <p className="text-base font-extrabold gold-text leading-tight">Idear Hub</p>
                    <p className="text-xs text-white/70 mt-1">Saúde e estética avançada</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LOCALIZAÇÃO — POLO UNIMB MARACANAÚ */}
        <section className="py-12 sm:py-16 px-4 border-t border-[#D4AF37]/15 bg-black/20">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F9E39B]">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                Localização do Polo
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-3">
                Conheça o Polo UniMB Maracanaú
              </h2>
              <p className="text-sm sm:text-base text-white/75 mt-2">
                Estrutura preparada em Maracanaú (Korban Grupo Educacional) para receber a nova
                turma de Estética e Cosmética.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Galeria interativa das fotos reais do prédio */}
              <div className="lg:col-span-7 space-y-3">
                <div className="relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-[#D4AF37]/40 bg-black/40 shadow-2xl">
                  <img
                    src={poloPhotos[selectedPoloPhoto].src}
                    alt={poloPhotos[selectedPoloPhoto].alt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-[#D4AF37]/40 text-xs font-semibold text-[#F9E39B]">
                    {poloPhotos[selectedPoloPhoto].label}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {poloPhotos.map((photo, idx) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setSelectedPoloPhoto(idx)}
                      className={`relative aspect-[16/10] rounded-2xl overflow-hidden border-2 transition cursor-pointer ${
                        selectedPoloPhoto === idx
                          ? 'border-[#F5D67B] shadow-lg shadow-[#D4AF37]/25'
                          : 'border-white/15 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Card de informações do Polo */}
              <div className="lg:col-span-5 rounded-3xl bg-[#2a0407]/90 border border-[#D4AF37]/35 p-6 sm:p-7 space-y-5 shadow-2xl">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D67B] shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#F5D67B]">
                      Unidade Presencial
                    </p>
                    <h3 className="text-xl font-extrabold text-white mt-0.5">
                      Polo UniMB Maracanaú
                    </h3>
                    <p className="text-sm text-white/75 mt-1">
                      Rua Doze, 397 — Jereissati I, Maracanaú - CE
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-white/10 text-sm text-white/80">
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Estética e Cosmética • Semipresencial (Turma 2027.1)</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Fácil acesso em Maracanaú — Região Metropolitana de Fortaleza</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Consultoria Educacional: {CONSULTORIA_PHONE_DISPLAY}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Rua+Doze%2C+397+-+Jereissati+I%2C+Maracana%C3%BA+-+CE%2C+61900-270"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/40 text-sm font-bold text-[#F9E39B] transition"
                  >
                    <MapPin className="w-4 h-4" />
                    Abrir localização no Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={scrollToForm}
                    className="w-full gold-button text-[#2b0305] font-extrabold text-sm px-5 py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Garantir minha Pré-Inscrição
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <PoloRouteMap />
          </div>
        </section>

        {/* BANNER OFICIAL + CHAMADA FINAL */}
        <section className="py-12 sm:py-16 px-4">
          <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-[#520509] via-[#340306] to-[#1f0204] border border-[#D4AF37]/35 p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-2xl">
            <div className="md:col-span-5">
              <img
                src="/media/feed-estetica.jpg"
                alt="Novo Curso Estética e Cosmética — Polo UniMB Maracanaú"
                className="w-full rounded-2xl border border-[#D4AF37]/40 shadow-xl"
              />
            </div>

            <div className="md:col-span-7 text-center md:text-left space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-xs font-bold text-[#F9E39B]">
                <MapPin className="w-3.5 h-3.5" />
                Polo UniMB Maracanaú
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Venha cursar Estética e Cosmética no UniMB
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                Cadastre seu nome e WhatsApp para receber informações sobre abertura de turma,
                condições especiais de lançamento e matrícula no Polo UniMB Maracanaú.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={scrollToForm}
                  className="gold-button text-[#2b0305] font-extrabold text-sm px-6 py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  Fazer Pré-Inscrição
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`https://wa.me/${CONSULTORIA_WHATSAPP_RAW}?text=${encodeURIComponent(
                    'Olá! Gostaria de mais informações sobre o novo curso de Estética e Cosmética no Polo UniMB Maracanaú.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-sm font-bold text-white transition"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  Falar no WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* RODAPÉ */}
      <footer className="border-t border-[#D4AF37]/20 bg-[#160103] py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <div className="text-center sm:text-left">
            <p className="font-display font-bold text-[#F5D67B] tracking-wider">
              UniMB — Centro Universitário Maciço de Baturité
            </p>
            <p className="mt-0.5">Polo UniMB Maracanaú • Seu sonho ao seu alcance.</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://centrounimb.edu.br"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#F5D67B] transition"
            >
              <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
              centrounimb.edu.br
            </a>
            <a
              href={`https://wa.me/${CONSULTORIA_WHATSAPP_RAW}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#F5D67B] transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
              {CONSULTORIA_PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
