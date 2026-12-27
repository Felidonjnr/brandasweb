import { track } from "@vercel/analytics";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import type { ServicePageContent } from "../lib/siteRoutes";

export function ServicePage({ service }: { service: ServicePageContent }) {
  const enquiryHref = "/contact/?service=" + encodeURIComponent(service.slug);
  return (
    <div className="min-h-screen overflow-x-hidden bg-brand-deep text-brand-mist">
      <Navbar />
      <main id="main-content" className="pt-32">
        <section className="relative overflow-hidden py-20 md:py-28">
          <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-brand-accent/10 blur-[100px]" />
          <div className="container relative mx-auto px-6">
            <a href="/#what-we-do" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-brand-mist/75 hover:text-brand-accent"><span aria-hidden="true">←</span> All services</a>
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.22em] text-brand-cyan">{service.eyebrow}</p>
            <h1 className="max-w-4xl text-4xl font-display font-bold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-7xl">{service.title}</h1>
            <p className="mt-8 max-w-3xl text-lg leading-relaxed text-brand-mist/80 md:text-xl">{service.intro}</p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <a href={enquiryHref} onClick={() => track("service_enquiry_click", { service: service.slug })} className="inline-flex items-center justify-center gap-3 rounded-full accent-gradient px-8 py-4 text-xs font-black uppercase tracking-[0.14em] text-white shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent">Discuss this service <ArrowRight size={17} /></a>
              <a href="/#what-we-do" className="inline-flex items-center justify-center rounded-full border border-white/15 px-8 py-4 text-xs font-bold uppercase tracking-[0.14em] text-brand-mist/80 hover:border-brand-accent/50 hover:text-white">Compare services</a>
            </div>
          </div>
        </section>
        <section className="border-y border-white/10 bg-white/[0.025] py-16 md:py-20">
          <div className="container mx-auto grid gap-10 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div><p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">Why it matters</p><h2 className="text-3xl font-display font-bold leading-tight text-white md:text-4xl">Good work deserves a clear way to be seen and understood.</h2></div>
            <p className="max-w-3xl text-lg leading-relaxed text-brand-mist/75">{service.businessValue}</p>
          </div>
        </section>
        <section className="py-16 md:py-24">
          <div className="container mx-auto grid gap-14 px-6 lg:grid-cols-2 lg:gap-20">
            <div><p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">The value</p><h2 className="mb-8 text-3xl font-display font-bold text-white md:text-4xl">What this helps you achieve</h2>
              <ul className="space-y-5">{service.outcomes.map((item) => <li key={item} className="flex items-start gap-3 text-base leading-relaxed text-brand-mist/80"><CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-accent" aria-hidden="true" /><span>{item}</span></li>)}</ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 md:p-10"><p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">What we can deliver</p><h2 className="mb-8 text-3xl font-display font-bold text-white">Built around the brief</h2>
              <ul className="space-y-4">{service.deliverables.map((item) => <li key={item} className="border-b border-white/10 pb-4 text-brand-mist/80 last:border-0">{item}</li>)}</ul>
            </div>
          </div>
        </section>
        <section className="bg-brand-royal/15 py-16 md:py-20">
          <div className="container mx-auto grid gap-8 px-6 md:grid-cols-[1fr_auto] md:items-center"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">A good fit for</p><p className="max-w-3xl text-lg leading-relaxed text-brand-mist/85">{service.idealFor}</p></div>
            <a href={enquiryHref} onClick={() => track("service_enquiry_click", { service: service.slug, location: "service_page_bottom" })} className="inline-flex items-center justify-center gap-3 rounded-full accent-gradient px-8 py-4 text-xs font-black uppercase tracking-[0.14em] text-white">Start a conversation <ArrowRight size={17} /></a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
