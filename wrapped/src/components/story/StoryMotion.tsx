import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { AnimationName } from '../../types/wrapped';

export const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AnimatedTextProps {
  text: string;
  animation: AnimationName;
  duration: number;
  delay: number;
  stagger: number;
  className?: string;
  as?: 'h1' | 'h2' | 'p' | 'span';
  accentLastWord?: boolean;
  accentStyle?: React.CSSProperties;
  accentClassName?: string;
}

export function AnimatedText({
  text,
  animation,
  duration,
  delay,
  stagger,
  className = '',
  as = 'h2',
  accentLastWord = false,
  accentStyle,
  accentClassName = '',
}: AnimatedTextProps) {
  const prefersReduced = useReducedMotion();
  const [typedCount, setTypedCount] = useState(text.length);
  const Tag = as;

  // Typewriter runs strictly on text/animation change and finishes cleanly
  useEffect(() => {
    if (prefersReduced || animation !== 'typewriter') {
      setTypedCount(text.length);
      return;
    }
    setTypedCount(0);
    const totalChars = Math.max(1, text.length);
    // Clamp total typing time so it feels natural and never excessively slow
    const targetMs = Math.min(2000, Math.max(650, duration * 1000));
    const stepMs = Math.max(14, targetMs / totalChars);
    let intervalId = 0;

    const timeoutId = window.setTimeout(() => {
      let current = 0;
      intervalId = window.setInterval(() => {
        current += 1;
        setTypedCount(Math.min(totalChars, current));
        if (current >= totalChars) {
          window.clearInterval(intervalId);
        }
      }, stepMs);
    }, Math.max(0, delay * 1000));

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [text, animation, duration, delay, prefersReduced]);

  if (prefersReduced || animation === 'none') {
    const words = text.split(/\s+/).filter(Boolean);
    return (
      <Tag className={className}>
        {accentLastWord && words.length > 0 ? (
          <>
            {words.slice(0, -1).join(' ')}{words.length > 1 ? ' ' : ''}
            <span className={accentClassName} style={accentStyle}>
              {words[words.length - 1]}
            </span>
          </>
        ) : (
          text
        )}
      </Tag>
    );
  }

  if (animation === 'typewriter') {
    const shown = text.slice(0, typedCount);
    const done = typedCount >= text.length;
    return (
      <Tag className={className}>
        <span>{shown}</span>
        {!done && (
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.7, repeat: Infinity }}
            className="inline-block ml-1 w-[3px] h-[0.85em] align-middle bg-current"
          />
        )}
      </Tag>
    );
  }

  if (animation === 'word-reveal' || animation === 'staggered') {
    const words = text.split(/\s+/).filter(Boolean);
    return (
      <Tag className={className}>
        {words.map((word, idx) => {
          const isLast = idx === words.length - 1;
          return (
            <span
              key={`${word}-${idx}`}
              className="inline-block overflow-hidden align-bottom mr-[0.24em] pb-[0.06em]"
            >
              <motion.span
                className={`inline-block ${accentLastWord && isLast ? accentClassName : ''}`}
                style={accentLastWord && isLast ? accentStyle : undefined}
                initial={
                  animation === 'staggered'
                    ? { y: 24, opacity: 0 }
                    : { y: '108%', opacity: 0, rotate: 1.5 }
                }
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{
                  duration: Math.max(0.32, duration),
                  delay: delay + idx * stagger,
                  ease: EASE_EXPO,
                }}
              >
                {word}
              </motion.span>
            </span>
          );
        })}
      </Tag>
    );
  }

  if (animation === 'split-reveal') {
    const words = text.split(/\s+/).filter(Boolean);
    const mid = Math.max(1, Math.ceil(words.length / 2));
    const firstHalf = words.slice(0, mid).join(' ');
    const secondHalf = words.slice(mid).join(' ');
    return (
      <Tag className={className}>
        <span className="block overflow-hidden pb-[0.05em]">
          <motion.span
            className="block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: Math.max(0.4, duration), delay, ease: EASE_EXPO }}
          >
            {firstHalf}
          </motion.span>
        </span>
        {secondHalf && (
          <span className="block overflow-hidden pb-[0.05em]">
            <motion.span
              className={`block ${accentLastWord ? accentClassName : ''}`}
              style={accentLastWord ? accentStyle : undefined}
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: Math.max(0.4, duration),
                delay: delay + 0.16,
                ease: EASE_EXPO,
              }}
            >
              {secondHalf}
            </motion.span>
          </span>
        )}
      </Tag>
    );
  }

  const variants = {
    'fade-rise': {
      initial: { opacity: 0, y: 28 },
      animate: { opacity: 1, y: 0 },
    },
    'slide-left': {
      initial: { opacity: 0, x: -58 },
      animate: { opacity: 1, x: 0 },
    },
    'slide-right': {
      initial: { opacity: 0, x: 58 },
      animate: { opacity: 1, x: 0 },
    },
    'scale-reveal': {
      initial: { opacity: 0, scale: 0.86 },
      animate: { opacity: 1, scale: 1 },
    },
    'image-focus': {
      initial: { opacity: 0, scale: 1.04, filter: 'blur(8px)' },
      animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    },
    'blur-reveal': {
      initial: { opacity: 0, filter: 'blur(14px)', y: 12 },
      animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
    },
    'mask-reveal': {
      initial: { opacity: 1, clipPath: 'inset(0 100% 0 0)' },
      animate: { opacity: 1, clipPath: 'inset(0 0% 0 0)' },
    },
    cinematic: {
      initial: { opacity: 0, y: 24, scale: 0.96, filter: 'blur(6px)' },
      animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    },
  };

  const chosen = variants[animation] || variants['fade-rise'];
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <motion.div
      initial={chosen.initial}
      animate={chosen.animate}
      transition={{ duration: Math.max(0.32, duration), delay, ease: EASE_EXPO }}
    >
      <Tag className={className}>
        {accentLastWord && words.length > 1 ? (
          <>
            {words.slice(0, -1).join(' ')}{' '}
            <span className={accentClassName} style={accentStyle}>
              {words[words.length - 1]}
            </span>
          </>
        ) : (
          text
        )}
      </Tag>
    </motion.div>
  );
}

interface AnimatedBlockProps {
  children: ReactNode;
  animation: AnimationName;
  duration?: number;
  delay?: number;
  className?: string;
}

export function AnimatedBlock({
  children,
  animation,
  duration = 0.58,
  delay = 0.2,
  className = '',
}: AnimatedBlockProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced || animation === 'none') {
    return <div className={className}>{children}</div>;
  }

  const map: Record<string, { initial: Record<string, any>; animate: Record<string, any> }> = {
    'fade-rise': {
      initial: { opacity: 0, y: 22 },
      animate: { opacity: 1, y: 0 },
    },
    'slide-left': {
      initial: { opacity: 0, x: -44 },
      animate: { opacity: 1, x: 0 },
    },
    'slide-right': {
      initial: { opacity: 0, x: 44 },
      animate: { opacity: 1, x: 0 },
    },
    'scale-reveal': {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
    },
    'image-focus': {
      initial: { opacity: 0, scale: 1.09, filter: 'blur(12px)' },
      animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    },
    'blur-reveal': {
      initial: { opacity: 0, filter: 'blur(10px)', y: 10 },
      animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
    },
    'mask-reveal': {
      initial: { opacity: 1, clipPath: 'inset(0 100% 0 0)' },
      animate: { opacity: 1, clipPath: 'inset(0 0% 0 0)' },
    },
    cinematic: {
      initial: { opacity: 0, y: 20, scale: 0.97, filter: 'blur(5px)' },
      animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    },
    staggered: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
    },
    'split-reveal': {
      initial: { opacity: 0, y: 18 },
      animate: { opacity: 1, y: 0 },
    },
    'word-reveal': {
      initial: { opacity: 0, y: 18 },
      animate: { opacity: 1, y: 0 },
    },
    typewriter: {
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
    },
  };

  const chosen = map[animation] || map['fade-rise'];

  return (
    <motion.div
      className={className}
      initial={chosen.initial}
      animate={chosen.animate}
      transition={{ duration: Math.max(0.28, duration), delay, ease: EASE_EXPO }}
    >
      {children}
    </motion.div>
  );
}
