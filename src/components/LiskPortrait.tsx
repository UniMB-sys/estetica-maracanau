import React, { useEffect, useRef, useState } from 'react';

export default function LiskPortrait() {
  const [showColor, setShowColor] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAutoRevealedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updatePointer = () => setIsTouchDevice(!finePointer.matches);
    updatePointer();
    finePointer.addEventListener?.('change', updatePointer);
    return () => finePointer.removeEventListener?.('change', updatePointer);
  }, []);

  // No mobile (touch): revela suavemente a foto colorida ao rolar até a seção
  useEffect(() => {
    if (!isTouchDevice || !containerRef.current) return;

    let timer: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasAutoRevealedRef.current) {
          hasAutoRevealedRef.current = true;
          timer = setTimeout(() => {
            setShowColor(true);
          }, 650);
        }
      },
      { threshold: 0.55 }
    );

    observer.observe(containerRef.current);

    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, [isTouchDevice]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        if (!isTouchDevice) setShowColor(true);
      }}
      onMouseLeave={() => {
        if (!isTouchDevice) setShowColor(false);
      }}
      onClick={() => {
        if (isTouchDevice) setShowColor((prev) => !prev);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setShowColor((prev) => !prev);
        }
      }}
      aria-label="Retrato de Lisk Lobo — alternar entre versão editorial preto e branco e colorida"
      className="relative w-full max-w-[300px] cursor-pointer select-none group focus:outline-none"
    >
      {/* Brilho dourado sutil que intensifica na versão colorida */}
      <div
        className={`absolute -inset-1 rounded-[26px] bg-gradient-to-br from-[#F5D67B]/70 via-[#D4AF37]/30 to-transparent blur-sm transition-opacity duration-700 ${
          showColor ? 'opacity-100' : 'opacity-55'
        }`}
      />

      <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden border border-[#D4AF37]/50 shadow-2xl bg-[#1a0204]">
        {/* Foto base: Preto e Branco editorial */}
        <img
          src="/media/lisk-lobo-pb.jpg"
          alt="Lisk Lobo — Fisioterapeuta, Mestre em Saúde Coletiva e Diretora do Idear Hub"
          className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out ${
            showColor ? 'opacity-0 scale-[1.04]' : 'opacity-100 scale-100'
          }`}
        />

        {/* Foto revelada: Colorida */}
        <img
          src="/media/lisk-lobo.jpg"
          alt="Lisk Lobo — Retrato colorido"
          className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out ${
            showColor ? 'opacity-100 scale-[1.02]' : 'opacity-0 scale-100'
          }`}
        />
      </div>
    </div>
  );
}
