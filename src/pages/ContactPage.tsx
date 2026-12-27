import { useState, type FormEvent } from "react";
import { track } from "@vercel/analytics";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import { buildWhatsAppEnquiryUrl } from "../lib/enquiry";
import { SERVICE_PAGES } from "../lib/siteRoutes";

const fieldClass = "mt-2 w-full rounded-xl border border-white/15 bg-[#071A3D] px-4 py-3.5 text-sm text-white placeholder:text-brand-mist/45 outline-none transition focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/25";
const labelClass = "block text-sm font-semibold text-brand-mist/90";

export function ContactPage() {
  const initialService = new URLSearchParams(window.location.search).get("service") || "";
  const [service, setService] = useState(initialService);
  const [handoffReady, setHandoffReady] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const selected = SERVICE_PAGES.find((item) => item.slug === service);
    const details = {
      name: String(form.get("name") || ""),
      business: String(form.get("business") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      service: selected?.title || (service === "not-sure" ? "I'm open to recommendations" : "Not selected"),
      timeline: String(form.get("timeline") || ""),
      brief: String(form.get("brief") || "")
    };
    track("enquiry_whatsapp_handoff", { service: service || "not_selected" });
    window.open(buildWhatsAppEnquiryUrl(details), "_blank", "noopener,noreferrer");
    setHandoffReady(true);
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-brand-deep text-brand-mist">
      <Navbar />
      <main id="main-content" className="container mx-auto grid gap-12 px-6 pb-20 pt-36 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <section className="pt-4">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-brand-cyan">Start a project</p>
          <h1 className="max-w-xl text-4xl font-display font-bold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">Tell us what you're looking to build.</h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-brand-mist/80">Share a little about your business and what you need. We'll use the details to start a focused conversation about the right solution.</p>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.035] p-6">
            <div className="mb-3 flex items-center gap-3 text-brand-cyan"><MessageCircle size={20} /><h2 className="font-semibold text-white">What happens next?</h2></div>
            <p className="text-sm leading-relaxed text-brand-mist/75">Your details will be prepared as a WhatsApp message. You can review it and choose whether to send it. This website does not store your form submission.</p>
          </div>
        </section>
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl sm:p-9">
          <h2 className="mb-2 text-2xl font-display font-bold text-white">Project enquiry</h2>
          <p className="mb-8 text-sm text-brand-mist/70">Fields marked with * are required.</p>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>Full name *<input className={fieldClass} name="name" autoComplete="name" placeholder="Your name" required maxLength={100} /></label>
              <label className={labelClass}>Business / organisation<input className={fieldClass} name="business" autoComplete="organization" placeholder="Business name" maxLength={120} /></label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>Email address *<input className={fieldClass} type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={160} /></label>
              <label className={labelClass}>WhatsApp number<input className={fieldClass} type="tel" name="phone" autoComplete="tel" placeholder="+234..." maxLength={32} /></label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>What do you need? *
                <select className={fieldClass} name="service" value={service} onChange={(event) => setService(event.target.value)} required>
                  <option value="">Select a service</option>
                  {SERVICE_PAGES.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}
                  <option value="not-sure">I'm not sure yet</option>
                </select>
              </label>
              <label className={labelClass}>Preferred timeline
                <select className={fieldClass} name="timeline" defaultValue="">
                  <option value="">Select a timeline</option><option value="As soon as possible">As soon as possible</option><option value="Within 2–4 weeks">Within 2–4 weeks</option><option value="Within 1–3 months">Within 1–3 months</option><option value="Flexible">I'm flexible</option>
                </select>
              </label>
            </div>
            <label className={labelClass}>Tell us about the project *
              <textarea className={fieldClass + " min-h-36 resize-y"} name="brief" placeholder="What are you trying to achieve? What problem should this project solve?" required minLength={20} maxLength={3000} />
            </label>
            <button type="submit" className="inline-flex w-full items-center justify-center gap-3 rounded-full accent-gradient px-8 py-4 text-xs font-black uppercase tracking-[0.14em] text-white shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent">Prepare WhatsApp enquiry <ArrowRight size={17} /></button>
            <p aria-live="polite" className="min-h-5 text-sm text-brand-cyan">{handoffReady ? "Your enquiry message is ready in WhatsApp. Review the details and press Send there." : "Your information is only added to the message you choose to send."}</p>
          </form>
          <p className="mt-5 border-t border-white/10 pt-5 text-xs leading-relaxed text-brand-mist/65">Prefer to message directly? <a className="font-semibold text-brand-cyan underline underline-offset-4" href="https://wa.me/2348024646351" target="_blank" rel="noopener noreferrer">Open BrandAs Media on WhatsApp</a>.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
