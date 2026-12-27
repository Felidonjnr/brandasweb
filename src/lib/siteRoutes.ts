export interface ServicePageContent {
  slug: string;
  path: string;
  title: string;
  eyebrow: string;
  intro: string;
  businessValue: string;
  outcomes: readonly string[];
  deliverables: readonly string[];
  idealFor: string;
}
export const SERVICE_PAGES: readonly ServicePageContent[] = [
  {
    slug: "brand-identity", path: "/services/brand-identity", title: "Brand Identity & Creative Design",
    eyebrow: "Brand strategy · Identity · Creative",
    intro: "Build a recognisable brand with a clear identity and consistent visuals across every customer touchpoint.",
    businessValue: "Your brand is often the first signal of your quality. We help make that signal clear, considered and consistent, so customers can understand who you are and remember what makes your business different.",
    outcomes: ["A visual identity that feels consistent and recognisable", "Clearer brand communication across print and digital channels", "Reusable design assets for day-to-day marketing", "A more professional, joined-up customer experience"],
    deliverables: ["Logo and visual identity direction", "Colour and typography systems", "Brand stationery and collateral", "Social media and campaign templates", "Brand usage guidance"],
    idealFor: "Start-ups, growing businesses, organisations and established brands that need a more consistent or more confident visual presence."
  },
  {
    slug: "websites", path: "/services/websites", title: "Websites & Digital Experiences",
    eyebrow: "Web design · Development · Digital products",
    intro: "Give people a clear, useful place to discover your business, understand your offer and take the next step.",
    businessValue: "A website should do more than look attractive. It should answer the right questions, work smoothly on mobile, load efficiently and guide visitors towards a meaningful action.",
    outcomes: ["A credible digital home for your business", "Clear service and product presentation", "Mobile-friendly layouts and accessible interactions", "A more direct path from discovery to enquiry"],
    deliverables: ["Business and organisation websites", "Landing pages and campaign funnels", "Product and service pages", "Portfolios and catalogue experiences", "Custom web applications and dashboards"],
    idealFor: "Businesses and organisations that need a new website, a better conversion journey or a practical web-based tool."
  },
  {
    slug: "ai-automation", path: "/services/ai-automation", title: "AI & Business Automation",
    eyebrow: "AI assistants · Workflow automation · Systems",
    intro: "Put practical automation to work on repetitive tasks, customer interactions and everyday business operations.",
    businessValue: "AI is useful when it solves a real problem. We focus on practical tools that support people and processes, with clear limits, sensible hand-offs and workflows your team can actually use.",
    outcomes: ["Less time spent repeating routine tasks", "More organised information and workflows", "Faster first responses to common customer questions", "Connected tools that support consistent operations"],
    deliverables: ["AI assistants and knowledge-based chat experiences", "Workflow and notification automation", "WhatsApp-oriented support and operations tools", "Internal dashboards and content workflows", "System integrations and process improvements"],
    idealFor: "Teams with repetitive processes, growing customer enquiries or information that needs to be easier to organise and use."
  },
  {
    slug: "digital-growth", path: "/services/digital-growth", title: "Digital Growth & Campaigns",
    eyebrow: "Campaigns · Lead capture · Conversion",
    intro: "Make your online activity more intentional with campaigns and customer journeys built around a clear business goal.",
    businessValue: "Attention alone is not a growth strategy. We help connect your message, creative assets and digital touchpoints so the right audience knows what you offer and how to respond.",
    outcomes: ["A clearer message for each campaign", "Consistent creative across campaign touchpoints", "A more organised path from interest to enquiry", "Better visibility into which actions visitors take"],
    deliverables: ["Campaign concepts and creative direction", "Conversion-focused landing pages", "Lead capture and enquiry journeys", "Social and digital campaign assets", "Basic event and conversion measurement"],
    idealFor: "Businesses and organisations preparing a launch, promoting a service or improving how digital interest becomes enquiries."
  }
];
export function normalizeRoutePath(pathname: string): string {
  const pathOnly = pathname.split(/[?#]/, 1)[0] || "/";
  const segments = pathOnly.split("/").filter(Boolean);
  return segments.length ? "/" + segments.join("/") : "/";
}
export function getServicePageByPath(pathname: string): ServicePageContent | undefined {
  return SERVICE_PAGES.find((service) => service.path === normalizeRoutePath(pathname));
}
