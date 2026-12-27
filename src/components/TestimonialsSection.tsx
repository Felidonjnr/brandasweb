import { CLIENT_TESTIMONIALS } from "../data/testimonials";

export function TestimonialsSection() {
  const approved = CLIENT_TESTIMONIALS.filter((item) => item.approvedForPublication);
  if (!approved.length) return null;
  return (
    <section aria-labelledby="client-feedback-heading" className="py-20">
      <div className="container mx-auto px-6">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">Client feedback</p>
        <h2 id="client-feedback-heading" className="mb-10 text-3xl font-display font-bold text-white">Trusted through the work.</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {approved.map((item) => (
            <figure key={item.clientName + item.project} className="rounded-3xl border border-white/10 bg-white/[0.035] p-8">
              <blockquote className="text-lg leading-relaxed text-brand-mist/85">“{item.quote}”</blockquote>
              <figcaption className="mt-6 border-t border-white/10 pt-5">
                <span className="block font-semibold text-white">{item.clientName}</span>
                <span className="mt-1 block text-sm text-brand-mist/60">{item.roleOrOrganisation} · {item.project}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
