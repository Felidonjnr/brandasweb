import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface StoryNavigationProps {
  currentIndex: number;
  totalChapters: number;
  onPrev: () => void;
  onNext: () => void;
}

export function StoryNavigation({
  currentIndex,
  totalChapters,
  onPrev,
  onNext,
}: StoryNavigationProps) {
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= totalChapters - 1;

  return (
    <nav
      aria-label="Chapter navigation"
      className="fixed bottom-0 left-0 right-0 z-30 story-safe-bottom pointer-events-none"
    >
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 sm:px-8 pt-2">
        <motion.button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Previous chapter"
          whileHover={isFirst ? undefined : { scale: 1.07 }}
          whileTap={isFirst ? undefined : { scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="pointer-events-auto flex h-12 w-12 sm:h-[52px] sm:w-[52px] shrink-0 items-center justify-center rounded-full bg-[#171717]/92 backdrop-blur-md text-white border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#242429] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD52F] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </motion.button>

        <motion.button
          type="button"
          onClick={onNext}
          disabled={isLast}
          aria-label="Next chapter"
          whileHover={isLast ? undefined : { scale: 1.07 }}
          whileTap={isLast ? undefined : { scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="pointer-events-auto flex h-12 w-12 sm:h-[52px] sm:w-[52px] shrink-0 items-center justify-center rounded-full bg-[#171717]/92 backdrop-blur-md text-white border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#242429] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD52F] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowRight className="h-5 w-5" />
        </motion.button>
      </div>
    </nav>
  );
}
