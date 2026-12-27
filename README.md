# BrandAs Media website

The BrandAs Media marketing website is a Vite, React and TypeScript multi-page application deployed on Vercel.

## Local development

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run typecheck
npm test
npm run build
```

The production build runs the TypeScript check and route/enquiry tests before creating the static site in `dist/`.

## Site structure

- `/` — BrandAs Media homepage
- `/services/brand-identity/` — Brand identity and creative design
- `/services/websites/` — Website design and digital experiences
- `/services/ai-automation/` — AI and business automation
- `/services/digital-growth/` — Digital growth and campaigns
- `/contact/` — Structured project enquiry

The contact form prepares an enquiry in WhatsApp. It does not store submissions on a server.

## Deployment and measurement

GitHub's `main` branch is connected to the BrandAs Media Vercel production project. Vercel Web Analytics and Speed Insights are included in the React entry point.
