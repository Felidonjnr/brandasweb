export const SiteFooter = () => (
  <footer className="border-t border-white/10 bg-brand-deep py-10">
    <div className="container mx-auto flex flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between">
      <a href="/" className="text-lg font-display font-bold tracking-tight text-white">BrandAs <span className="text-brand-accent">Media</span></a>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-brand-mist/70">
        <a className="hover:text-brand-accent" href="/">Home</a>
        <a className="hover:text-brand-accent" href="/services/brand-identity/">Branding</a>
        <a className="hover:text-brand-accent" href="/services/websites/">Websites</a>
        <a className="hover:text-brand-accent" href="/services/ai-automation/">Automation</a>
        <a className="hover:text-brand-accent" href="/contact/">Contact</a>
      </nav>
      <p className="text-xs text-brand-mist/45">© {new Date().getFullYear()} BrandAs Media.</p>
    </div>
  </footer>
);
