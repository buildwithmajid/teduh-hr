'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Compass, Loader2 } from 'lucide-react';
import { MouseEvent, useRef, useState } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * 1. Living Fluted-Glass (Kaca Garis) & Tropical Sunlight Refraction
 * Terinspirasi dari Strova Bg & Aurora Gradient di jiro.build — 100% GPU CSS tanpa video berat.
 */
export function FlutedGlassSunlight() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Drifting warm terracotta & afternoon sunlight orbs behind the glass */}
      <div className="animate-orb-float absolute -left-24 top-1/4 size-[420px] rounded-full bg-[#c85028]/35 blur-[90px]" />
      <div className="animate-orb-reverse absolute -bottom-24 right-0 size-[380px] rounded-full bg-[#e69a68]/25 blur-[95px]" />
      <div className="animate-orb-float absolute right-1/4 top-10 size-[260px] rounded-full bg-[#f5dfc8]/15 blur-[80px]" />

      {/* Vertical Fluted / Reeded Glass Ribs (kaca garis khas arsitektur tropis modern) */}
      <div
        className="absolute inset-0 opacity-55 mix-blend-overlay"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.02) 4px, rgba(0,0,0,0.22) 8px, rgba(255,255,255,0.05) 14px)',
          backgroundSize: '14px 100%',
        }}
      />
    </div>
  );
}

/**
 * 2. Animated Architectural Blueprint Elevation Overlay
 * Garis elevasi, busur golden-ratio, dan tanda koordinat yang menggambar dirinya sendiri secara halus.
 */
export function ArchitecturalBlueprintOverlay() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 640 760"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Subtle architectural elevation frame */}
      <motion.rect
        x="44"
        y="44"
        width="552"
        height="672"
        stroke="rgba(245,236,225,0.22)"
        strokeWidth="0.75"
        strokeDasharray="4 6"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: EASE }}
      />

      {/* Golden-ratio drafting arc */}
      <motion.path
        d="M 44 520 A 380 380 0 0 1 424 140"
        stroke="rgba(243,196,176,0.45)"
        strokeWidth="1"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.1, delay: 0.2, ease: EASE }}
      />

      {/* Secondary compass circle */}
      <motion.circle
        cx="424"
        cy="330"
        r="138"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="0.8"
        initial={{ pathLength: 0, rotate: -30 }}
        animate={{ pathLength: 1, rotate: 0 }}
        transition={{ duration: 2.2, delay: 0.35, ease: EASE }}
      />

      {/* Crosshair axis lines */}
      <motion.line
        x1="24"
        y1="330"
        x2="616"
        y2="330"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="0.75"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, delay: 0.4, ease: EASE }}
      />
      <motion.line
        x1="424"
        y1="24"
        x2="424"
        y2="736"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="0.75"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, delay: 0.5, ease: EASE }}
      />

      {/* Breathing intersection marker */}
      <motion.circle
        cx="424"
        cy="330"
        r="4"
        fill="#E79E7F"
        animate={{ scale: [1, 1.6, 1], opacity: [0.85, 0.35, 0.85] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cx="424" cy="140" r="2.5" fill="rgba(255,255,255,0.5)" />
      <circle cx="44" cy="520" r="2.5" fill="rgba(255,255,255,0.5)" />

      {/* Elevation dimension label */}
      <text
        x="436"
        y="322"
        fill="rgba(245,236,225,0.45)"
        fontSize="9"
        fontFamily="monospace"
        letterSpacing="1.5"
      >
        EL +12.40 · GRID A-04
      </text>
    </svg>
  );
}

/**
 * 3. Clean Architectural Studio Footer (tanpa card — tipografi rapi di atas garis tipis)
 */
const STUDIO_BOARDS = [
  { city: 'Jakarta', role: 'Studio Utama', tz: 'WIB' },
  { city: 'Bandung', role: 'Workshop & Lab', tz: 'WIB' },
  { city: 'Bali', role: 'Studio Cabang', tz: 'WITA' },
];

export function FannedStudioCards() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
      className="grid w-full grid-cols-3 gap-6 border-t border-white/15 pt-5"
    >
      {STUDIO_BOARDS.map((b) => (
        <div key={b.city} className="group space-y-0.5 text-left">
          <div className="flex items-baseline gap-2">
            <p className="text-sm font-medium tracking-tight text-white">{b.city}</p>
            <span className="font-mono text-[10px] text-stone-300/70">{b.tz}</span>
          </div>
          <p className="text-xs text-stone-300/75 transition-colors group-hover:text-stone-100">{b.role}</p>
        </div>
      ))}
    </motion.div>
  );
}

/**
 * 4. Cursor-Origin Circle Reveal CTA Button (terinspirasi Circle Reveal Button di jiro.build)
 * Warna Terracotta membanjiri tombol dari titik koordinat persis tempat kursor masuk.
 */
export function CircleRevealButton({
  label,
  loading,
  disabled,
}: {
  label: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [active, setActive] = useState(false);

  function updateOrigin(e: MouseEvent<HTMLButtonElement>) {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <motion.button
      ref={btnRef}
      type="submit"
      disabled={disabled || loading}
      whileTap={{ scale: 0.985 }}
      onMouseEnter={(e) => {
        updateOrigin(e);
        setActive(true);
      }}
      onMouseLeave={(e) => {
        updateOrigin(e);
        setActive(false);
      }}
      className="relative flex h-11 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-ink px-4 text-sm font-medium text-white shadow-[0_10px_24px_-10px_rgba(24,23,21,0.55)] transition-shadow hover:shadow-[0_14px_28px_-10px_rgba(180,67,31,0.55)] disabled:cursor-not-allowed disabled:opacity-55"
    >
      {/* Expanding Terracotta circle from exact cursor entry point */}
      <span
        aria-hidden
        style={{
          left: `${origin.x}%`,
          top: `${origin.y}%`,
          transform: `translate(-50%, -50%) scale(${active && !loading && !disabled ? 2.6 : 0})`,
        }}
        className="pointer-events-none absolute aspect-square w-full rounded-full bg-brand-600 transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
      />

      <span className="relative z-10 inline-flex items-center gap-2">
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            <span>Memproses…</span>
          </>
        ) : (
          <>
            <span>{label}</span>
            <ArrowRight
              className={`size-4 transition-transform duration-300 ${active ? 'translate-x-1' : ''}`}
              aria-hidden
            />
          </>
        )}
      </span>
    </motion.button>
  );
}

export function StudioCompassBadge() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-stone-100 backdrop-blur-md">
      <Compass className="size-3.5 text-brand-300" aria-hidden />
      <span className="font-mono tracking-tight">6.2088° S · 106.8456° E</span>
      <span className="relative ml-0.5 flex size-2">
        <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
      </span>
    </div>
  );
}
