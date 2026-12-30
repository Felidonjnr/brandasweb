import { motion, useReducedMotion } from 'framer-motion';
import type { ChapterBackground } from '../../types/wrapped';

export type BackdropVariant =
  | 'opening'
  | 'connection'
  | 'showcase'
  | 'impact'
  | 'human'
  | 'celebration'
  | 'closing'
  | 'finale'
  | 'hero';

interface StoryBackdropProps {
  backgroundStyle: ChapterBackground;
  variant?: BackdropVariant;
}

const BASE_GRADIENTS: Record<ChapterBackground, string> = {
  cobalt:
    'linear-gradient(135deg, #2B49F5 0%, #253FE0 38%, #15269E 78%, #0E185E 100%)',
  'deep-blue':
    'linear-gradient(145deg, #1E36CC 0%, #172CB5 42%, #0F1D7A 82%, #09103F 100%)',
  cream:
    'linear-gradient(140deg, #FAF6EE 0%, #F5F0E7 48%, #ECE3D3 100%)',
  charcoal:
    'linear-gradient(145deg, #1E1E22 0%, #171717 50%, #0C0D12 100%)',
  white:
    'linear-gradient(140deg, #FFFFFF 0%, #F9F7F3 58%, #EFECE5 100%)',
};

const ORB_PALETTES: Record<
  ChapterBackground,
  { orbA: string; orbB: string; orbC: string; ringColor: string; isLight: boolean }
> = {
  cobalt: {
    orbA: 'radial-gradient(circle, rgba(255, 213, 47, 0.34) 0%, rgba(255, 213, 47, 0.06) 46%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(96, 134, 255, 0.48) 0%, rgba(37, 63, 224, 0.1) 50%, transparent 74%)',
    orbC: 'radial-gradient(circle, rgba(16, 26, 110, 0.6) 0%, transparent 70%)',
    ringColor: 'rgba(255, 213, 47, 0.18)',
    isLight: false,
  },
  'deep-blue': {
    orbA: 'radial-gradient(circle, rgba(255, 213, 47, 0.26) 0%, rgba(255, 213, 47, 0.05) 46%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(72, 108, 255, 0.4) 0%, rgba(23, 44, 181, 0.1) 52%, transparent 75%)',
    orbC: 'radial-gradient(circle, rgba(10, 14, 52, 0.65) 0%, transparent 70%)',
    ringColor: 'rgba(255, 255, 255, 0.12)',
    isLight: false,
  },
  cream: {
    orbA: 'radial-gradient(circle, rgba(37, 63, 224, 0.14) 0%, rgba(37, 63, 224, 0.02) 50%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(255, 213, 47, 0.28) 0%, rgba(255, 213, 47, 0.04) 52%, transparent 74%)',
    orbC: 'radial-gradient(circle, rgba(205, 190, 165, 0.3) 0%, transparent 70%)',
    ringColor: 'rgba(37, 63, 224, 0.1)',
    isLight: true,
  },
  charcoal: {
    orbA: 'radial-gradient(circle, rgba(255, 213, 47, 0.18) 0%, rgba(255, 213, 47, 0.03) 46%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(37, 63, 224, 0.32) 0%, rgba(37, 63, 224, 0.05) 50%, transparent 74%)',
    orbC: 'radial-gradient(circle, rgba(255, 213, 47, 0.08) 0%, transparent 68%)',
    ringColor: 'rgba(255, 213, 47, 0.12)',
    isLight: false,
  },
  white: {
    orbA: 'radial-gradient(circle, rgba(37, 63, 224, 0.11) 0%, rgba(37, 63, 224, 0.02) 48%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(255, 213, 47, 0.22) 0%, rgba(255, 213, 47, 0.03) 50%, transparent 72%)',
    orbC: 'radial-gradient(circle, rgba(23, 44, 181, 0.06) 0%, transparent 70%)',
    ringColor: 'rgba(23, 23, 23, 0.07)',
    isLight: true,
  },
};

export function StoryBackdrop({ backgroundStyle, variant = 'opening' }: StoryBackdropProps) {
  const palette = ORB_PALETTES[backgroundStyle] || ORB_PALETTES.cobalt;
  const prefersReduced = useReducedMotion();

  // Restrained, distinct atmospheric recipes per stage — never dump every effect on every screen
  const showDotGrid = variant === 'opening' || variant === 'showcase' || variant === 'hero' || variant === 'impact';
  const showOrbitalRings = variant === 'opening' || variant === 'celebration' || variant === 'finale' || variant === 'hero';
  const showConnectedNodes = variant === 'connection';
  const showParticles = variant === 'opening' || variant === 'celebration' || variant === 'finale' || variant === 'hero';
  const showLightField = variant === 'human' || variant === 'closing' || variant === 'finale';

  const shiftA =
    variant === 'closing' || variant === 'finale'
      ? 'right-[-12%] bottom-[-18%] h-[68vw] w-[68vw] max-h-[680px] max-w-[680px]'
      : variant === 'human'
      ? 'left-[50%] top-[6%] -translate-x-1/2 h-[58vw] w-[58vw] max-h-[600px] max-w-[600px]'
      : variant === 'impact'
      ? 'left-[-14%] top-[-14%] h-[62vw] w-[62vw] max-h-[640px] max-w-[640px]'
      : 'right-[-10%] top-[-16%] h-[64vw] w-[64vw] max-h-[660px] max-w-[660px]';

  const shiftB =
    variant === 'closing' || variant === 'finale'
      ? 'left-[-16%] top-[-12%] h-[62vw] w-[62vw] max-h-[640px] max-w-[640px]'
      : variant === 'human'
      ? 'right-[-18%] bottom-[-20%] h-[54vw] w-[54vw] max-h-[560px] max-w-[560px]'
      : 'left-[-12%] bottom-[-20%] h-[60vw] w-[60vw] max-h-[620px] max-w-[620px]';

  const particles =
    variant === 'finale'
      ? [
          { left: '12%', top: '20%', size: 4, delay: 0.2 },
          { left: '84%', top: '18%', size: 5, delay: 1.1 },
          { left: '76%', top: '76%', size: 4, delay: 0.8 },
          { left: '20%', top: '78%', size: 4, delay: 1.9 },
        ]
      : [
          { left: '14%', top: '24%', size: 5, delay: 0 },
          { left: '82%', top: '22%', size: 5, delay: 1.4 },
          { left: '74%', top: '72%', size: 4, delay: 0.7 },
          { left: '22%', top: '76%', size: 4, delay: 2.1 },
        ];

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
      style={{ background: BASE_GRADIENTS[backgroundStyle] || BASE_GRADIENTS.cobalt }}
    >
      {/* Blended atmospheric radial wash A */}
      <div
        className={`absolute rounded-full blur-3xl ${shiftA} ${prefersReduced ? '' : 'animate-float-a'}`}
        style={{ background: palette.orbA }}
      />

      {/* Blended atmospheric radial wash B */}
      <div
        className={`absolute rounded-full blur-3xl ${shiftB} ${prefersReduced ? '' : 'animate-float-b'}`}
        style={{ background: palette.orbB }}
      />

      {/* Subtle central light field for human / closing / finale */}
      {showLightField && (
        <div
          className={`absolute left-[22%] top-[24%] h-[46vw] w-[46vw] max-h-[520px] max-w-[520px] rounded-full blur-3xl ${
            prefersReduced ? '' : 'animate-aura'
          }`}
          style={{ background: palette.orbC }}
        />
      )}

      {/* Masked editorial dot grid (select chapters only) */}
      {showDotGrid && (
        <div
          className={`absolute inset-0 ${
            palette.isLight ? 'story-dot-grid-dark opacity-60' : 'story-dot-grid-light opacity-48'
          }`}
        />
      )}

      {/* Connected node path SVG strictly for Chapter 02 Connection */}
      {showConnectedNodes && (
        <svg
          className="absolute inset-0 h-full w-full opacity-35"
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.path
            d="M 120 640 C 310 520, 420 260, 680 300 C 890 330, 960 180, 1110 120"
            stroke={palette.isLight ? '#253FE0' : '#FFD52F'}
            strokeWidth="1.5"
            strokeDasharray="6 8"
            initial={prefersReduced ? false : { pathLength: 0, opacity: 0.2 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
          />
          {[
            { cx: 120, cy: 640 },
            { cx: 430, cy: 365 },
            { cx: 680, cy: 300 },
            { cx: 955, cy: 235 },
            { cx: 1110, cy: 120 },
          ].map((pt, i) => (
            <motion.circle
              key={i}
              cx={pt.cx}
              cy={pt.cy}
              r={i === 2 ? 7 : 4.5}
              fill={palette.isLight ? '#253FE0' : '#FFD52F'}
              initial={prefersReduced ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.75 }}
              transition={{ duration: 0.5, delay: 0.35 + i * 0.25 }}
            />
          ))}
        </svg>
      )}

      {/* Soft concentric orbital lines (select chapters only) */}
      {showOrbitalRings && (
        <>
          <div className="absolute -right-[140px] -top-[140px] sm:-right-[180px] sm:-top-[160px] h-[420px] w-[420px] sm:h-[620px] sm:w-[620px] opacity-70">
            <div
              className={`h-full w-full rounded-full border border-dashed ${
                prefersReduced ? '' : 'animate-spin-slow'
              }`}
              style={{ borderColor: palette.ringColor }}
            />
          </div>
          {variant !== 'celebration' && (
            <div className="absolute -left-[120px] -bottom-[140px] sm:-left-[160px] sm:-bottom-[180px] h-[340px] w-[340px] sm:h-[520px] sm:w-[520px] opacity-55">
              <div
                className={`h-full w-full rounded-full border ${
                  prefersReduced ? '' : 'animate-spin-reverse-slow'
                }`}
                style={{ borderColor: palette.ringColor }}
              />
            </div>
          )}
        </>
      )}

      {/* Restrained drifting light motes (select chapters only) */}
      {showParticles &&
        !prefersReduced &&
        particles.map((p, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: palette.isLight
                ? i % 2 === 0
                  ? 'rgba(37, 63, 224, 0.24)'
                  : 'rgba(255, 195, 18, 0.38)'
                : i % 2 === 0
                ? 'rgba(255, 213, 47, 0.45)'
                : 'rgba(255, 255, 255, 0.3)',
            }}
            animate={{
              y: [0, -14, 0],
              opacity: [0.18, 0.65, 0.18],
              scale: [0.85, 1.2, 0.85],
            }}
            transition={{
              duration: 6 + i * 0.9,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

      {/* Subtle film grain for tactile editorial depth */}
      <div
        className={`story-grain absolute inset-0 mix-blend-soft-light ${
          palette.isLight ? 'opacity-[0.12]' : 'opacity-[0.2]'
        }`}
      />
    </div>
  );
}
