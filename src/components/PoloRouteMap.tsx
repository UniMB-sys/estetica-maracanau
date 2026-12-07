import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Bus, ExternalLink, Footprints, MapPin, Navigation } from 'lucide-react';

const BUS_STOP_COORDS: [number, number] = [-3.87784, -38.61836];
const POLO_COORDS: [number, number] = [-3.875885, -38.620353];

const WALKING_ROUTE: [number, number][] = [
  [-3.87784, -38.61836],
  [-3.877841, -38.618364],
  [-3.877923, -38.618566],
  [-3.877999, -38.618755],
  [-3.878153, -38.619164],
  [-3.878297, -38.619548],
  [-3.876825, -38.620115],
  [-3.876655, -38.62018],
  [-3.875925, -38.620458],
  [-3.875885, -38.620353],
];

const BUS_LINES = [
  {
    name: 'Carlos Jereissati I e II',
    code: 'Linhas 32101 / 32102 • Via Metro',
    stop: 'Parada Av. Carlos Jereissati (Av. V) — próx. à Rua 12',
  },
  {
    name: 'Pajuçara / Shopping',
    code: 'Linha 005 • Via Metro',
    stop: 'Parada Av. Carlos Jereissati (Av. V) — eixo Shopping / Jereissati I',
  },
  {
    name: 'Acaracuzinho / Shopping',
    code: 'Linha 006 • Via Metro',
    stop: 'Parada Av. Carlos Jereissati (Av. V) — eixo Shopping / Jereissati I',
  },
];

const GOOGLE_MAPS_WALKING_URL = `https://www.google.com/maps/dir/?api=1&origin=${BUS_STOP_COORDS[0]},${BUS_STOP_COORDS[1]}&destination=${encodeURIComponent(
  'Rua Doze, 397 - Jereissati I, Maracanaú - CE, 61900-270'
)}&travelmode=walking`;

export default function PoloRouteMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-3.87715, -38.6194],
      zoom: 17,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    mapInstanceRef.current = map;

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Glow line underneath walking path
    L.polyline(WALKING_ROUTE, {
      color: '#7A0C0D',
      weight: 8,
      opacity: 0.28,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    // Dashed walking path
    L.polyline(WALKING_ROUTE, {
      color: '#B91C1C',
      weight: 4,
      opacity: 0.95,
      dashArray: '8, 8',
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    const busIcon = L.divIcon({
      className: 'custom-bus-pin',
      html: `<div style="display:flex;align-items:center;gap:6px;background:#065f46;color:#fff;padding:6px 10px;border-radius:999px;border:2px solid #f5d67b;box-shadow:0 6px 18px rgba(0,0,0,0.35);font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:800;white-space:nowrap;">
        <span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:999px;background:#f5d67b;color:#064e3b;font-size:11px;">🚌</span>
        <span>Desembarque Via Metro</span>
      </div>`,
      iconSize: [165, 34],
      iconAnchor: [82, 17],
    });

    const poloIcon = L.divIcon({
      className: 'custom-polo-pin',
      html: `<div style="display:flex;align-items:center;gap:6px;background:#6b070c;color:#fff;padding:6px 11px;border-radius:999px;border:2px solid #f5d67b;box-shadow:0 6px 18px rgba(0,0,0,0.4);font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:800;white-space:nowrap;">
        <span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:999px;background:#f5d67b;color:#3a0407;font-size:11px;">🎓</span>
        <span>Polo UniMB Maracanaú</span>
      </div>`,
      iconSize: [170, 34],
      iconAnchor: [85, 17],
    });

    L.marker(BUS_STOP_COORDS, { icon: busIcon })
      .addTo(map)
      .bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;line-height:1.4;color:#1f2937;">
          <strong style="color:#065f46;">Parada Via Metro — Av. Carlos Jereissati (Av. V)</strong><br/>
          Linhas: Carlos Jereissati I e II, Pajuçara Shopping e Acaracuzinho Shopping.<br/>
          <em>Caminhada de ~5 min (~420m) até o Polo.</em>
        </div>`
      );

    L.marker(POLO_COORDS, { icon: poloIcon })
      .addTo(map)
      .bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;line-height:1.4;color:#1f2937;">
          <strong style="color:#7A0C0D;">Polo UniMB Maracanaú</strong><br/>
          Rua Doze, 397 — Jereissati I, Maracanaú - CE
        </div>`
      );

    const bounds = L.latLngBounds(WALKING_ROUTE);
    map.fitBounds(bounds, { padding: [55, 55] });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return (
    <div className="mt-8 rounded-3xl bg-[#2a0407]/90 border border-[#D4AF37]/35 p-5 sm:p-7 shadow-2xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <Bus className="w-3.5 h-3.5" />
            Acesso por Ônibus • Via Metro
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-2">
            Como chegar de ônibus ao Polo
          </h3>
          <p className="text-xs sm:text-sm text-white/75 mt-1">
            Veja as linhas da Via Metro com parada próxima e o trajeto a pé até o Polo UniMB
            Maracanaú.
          </p>
        </div>

        <a
          href={GOOGLE_MAPS_WALKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold transition shrink-0"
        >
          <Navigation className="w-4 h-4" />
          Abrir rota a pé no Google Maps
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Linhas de ônibus Via Metro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {BUS_LINES.map((line) => (
          <div
            key={line.name}
            className="rounded-2xl bg-black/30 border border-[#D4AF37]/25 p-4 flex flex-col justify-between gap-2"
          >
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#F5D67B] shrink-0">
                <Bus className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-sm text-white">{line.name}</p>
                <p className="text-[11px] font-semibold text-[#F5D67B]">{line.code}</p>
              </div>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">{line.stop}</p>
          </div>
        ))}
      </div>

      {/* Mapa Interativo + Instruções de Caminhada */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#D4AF37]/40 min-h-[320px] sm:min-h-[360px] bg-[#1a0304]">
          <div ref={mapContainerRef} className="w-full h-full min-h-[320px] sm:min-h-[360px] z-10" />
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-black/30 border border-white/10 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#F5D67B]">
              <Footprints className="w-5 h-5" />
              <h4 className="font-extrabold text-base text-white">Caminhada até o Polo</h4>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
              <div>
                <p className="text-lg font-extrabold gold-text leading-none">~5 min a pé</p>
                <p className="text-[11px] text-white/65 mt-1">Aproximadamente 420 metros</p>
              </div>
            </div>

            <ol className="space-y-3 text-xs sm:text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  <strong className="text-white">Desembarque:</strong> desça na parada da{' '}
                  <strong className="text-[#F9E39B]">Av. Carlos Jereissati (Av. V)</strong>, na
                  altura da entrada da <strong className="text-white">Rua 12</strong> (Jereissati I).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#2b0305] text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong className="text-white">Trajeto a pé:</strong> siga pela Av. Carlos
                  Jereissati até a esquina da <strong className="text-white">Rua 12</strong> e
                  entre direto pela Rua 12.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#8B0000] border border-[#F5D67B] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  <strong className="text-white">Chegada:</strong>{' '}
                  <strong className="text-[#F9E39B]">
                    Polo UniMB Maracanaú — Rua Doze, 397
                  </strong>{' '}
                  (Jereissati I).
                </span>
              </li>
            </ol>
          </div>

          <div className="pt-2 border-t border-white/10 text-[11px] text-white/60 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>Toque nos pinos do mapa para ver os detalhes de cada ponto.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
