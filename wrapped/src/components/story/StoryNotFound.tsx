import { ArrowLeft } from 'lucide-react';

interface StoryNotFoundProps {
  slug: string;
  onGoHome: () => void;
}

export function StoryNotFound({ slug, onGoHome }: StoryNotFoundProps) {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col justify-between bg-[#171717] text-[#F5F0E7] px-6 sm:px-10 py-10">
      <div className="flex items-center justify-between max-w-5xl mx-auto w-full">
        <span className="font-mono-meta text-xs tracking-[0.16em] uppercase text-[#FFD52F]">
          BRANDAS MEDIA WRAPPED 2026
        </span>
      </div>

      <main className="max-w-2xl mx-auto w-full my-auto py-16">
        <p className="font-mono-meta text-xs tracking-[0.14em] uppercase text-[#F5F0E7]/55 mb-5">
          Story unavailable
        </p>
        <h1 className="font-display text-4xl sm:text-6xl font-medium leading-[1.08]">
          We couldn’t find that story.
        </h1>
        <p className="mt-6 text-base sm:text-lg text-[#F5F0E7]/72 leading-relaxed">
          The link <span className="font-mono-meta text-[#FFD52F]">/wrapped/{slug}</span> may have
          been moved, unpublished, or typed incorrectly. Please check the link you received or
          return to the main edition.
        </p>

        <button
          type="button"
          onClick={onGoHome}
          className="mt-9 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#FFD52F] px-7 text-sm font-semibold text-[#171717] hover:brightness-95 transition-all cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Brandas Media Wrapped</span>
        </button>
      </main>

      <footer className="max-w-5xl mx-auto w-full text-xs font-mono-meta text-[#F5F0E7]/45">
        THE PEOPLE BEHIND THE PROGRESS.
      </footer>
    </div>
  );
}
