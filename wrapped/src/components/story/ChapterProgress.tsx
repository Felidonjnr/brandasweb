import { motion } from 'framer-motion';

interface ChapterProgressProps {
  currentIndex: number;
  totalChapters: number;
  chapterTitle: string;
  darkChrome: boolean;
}

export function ChapterProgress({
  currentIndex,
  totalChapters,
  chapterTitle,
  darkChrome,
}: ChapterProgressProps) {
  const num = String(currentIndex + 1).padStart(2, '0');
  const progress = totalChapters > 0 ? (currentIndex + 1) / totalChapters : 0;
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <motion.div
      key={`${num}-${chapterTitle}`}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-md shadow-[0_6px_20px_rgba(0,0,0,0.16)] min-w-0 max-w-[78vw] sm:max-w-md ${
        darkChrome
          ? 'border-white/20 bg-[#171717]/75 text-white'
          : 'border-[#171717]/15 bg-white/85 text-[#171717]'
      }`}
    >
      <div className="relative h-5 w-5 shrink-0" aria-hidden="true">
        <svg className="h-5 w-5 -rotate-90" viewBox="0 0 22 22">
          <circle
            cx="11"
            cy="11"
            r={radius}
            fill="none"
            strokeWidth="2.4"
            className={darkChrome ? 'stroke-white/25' : 'stroke-[#171717]/18'}
          />
          <motion.circle
            cx="11"
            cy="11"
            r={radius}
            fill="none"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={darkChrome ? 'stroke-[#FFD52F]' : 'stroke-[#253FE0]'}
          />
        </svg>
      </div>

      <span
        className={`font-mono-meta text-[11px] sm:text-xs font-medium tabular-nums shrink-0 ${
          darkChrome ? 'text-[#FFD52F]' : 'text-[#253FE0]'
        }`}
      >
        {num}
      </span>

      <span
        className={`h-3 w-px shrink-0 ${
          darkChrome ? 'bg-white/25' : 'bg-[#171717]/18'
        }`}
        aria-hidden="true"
      />

      <span className="font-mono-meta text-[11px] sm:text-xs font-medium tracking-[0.12em] uppercase truncate">
        {chapterTitle}
      </span>
    </motion.div>
  );
}
