# DuoGen Tech Solutions — website

Frontend-only marketing site for DuoGen Tech Solutions, built with Next.js (App Router),
React, TypeScript, Tailwind CSS v4, Motion, and Lucide icons.

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
npm run dev -- -p 3001 # or on another port
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Configuration

Copy `.env.example` to `.env.local` and fill in what you have. Contact details and social
links stay hidden on the site until their variable is set — nothing is invented.

## Deploy on Cloudflare Workers

Built with the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare); config is in
`wrangler.jsonc` and `open-next.config.ts`.

1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → this repo.
   - Build command: `npm run build` (runs the OpenNext build; `npm run build:next` is plain `next build`)
   - Deploy command: `npx wrangler deploy`
2. Settings → Build → **Variables and secrets** (needed at build time): every `NEXT_PUBLIC_*`
   value from `.env.example`. Next.js inlines these during the build.
3. Settings → **Variables and Secrets** (runtime): `GEMINI_API_KEY`, `GEMINI_MODELS`,
   `FIREBASE_SERVICE_ACCOUNT_BASE64`, `GOOGLE_SITE_VERIFICATION` (as secrets where sensitive), and
   `MEDQUEUE_PLATFORM_SECRET` / `VAHAN_PLATFORM_SECRET` for the portal's Products section.
4. Add the custom domains (`www.duogen.in`, `duogen.in`) under the Worker's Domains & Routes,
   and add them to Firebase → Authentication → Authorized domains.

Locally, `npm run preview` builds and serves the Worker with Wrangler.

Security headers are set in `next.config.ts`.

## Structure

```
src/app/                 routes: /, /what-we-do, /how-we-do, /contact, not-found, sitemap, robots, icon
src/components/
  navigation/            Navbar, MobileMenu, Logo (DG mark)
  home/                  homepage sections (Hero, Capabilities, IndustryShowcase, FloatingEcosystem, …)
  services/              What We Do sections, mockups, sticky category nav, solution finder
  process/               scroll-driven development timeline
  contact/               enquiry form + query-string prefill
  genie/                 Genie assistant widget + robot avatar
  animations/            Reveal, ScrollScene (inward–outward motion), ScrollDrift, ScrollProgress
  visuals/               SVG sculptures (hero tower, glossy forms, glow ring, device collage)
  ui/                    Button, MagneticButton, SectionHeading, Marquee, LightHero
src/lib/                 content (services, industries, process), constants, validation, enquiry service
src/lib/genie/           Genie's ready-made questions (knowledge.ts) and reply engine (engine.ts)
```

## Notes

- **Contact form is a demo.** Validation runs in the browser, and `src/lib/enquiry.ts` is the
  service boundary: it currently sends nothing and stores nothing. Replace its body with a Route Handler or
  Server Action call when a backend is ready.
- **Motion** only reads scroll position; it never pins sections or hijacks scrolling.
  `prefers-reduced-motion` stops decorative loops and shows all content immediately.
- Dashboards, leads, and prices in mockups are illustrative sample data.
- **Genie assistant** answers locally from `src/lib/genie/knowledge.ts` (ten featured questions,
  keyword matching for typed messages). Every reply goes through `askGenie()` in
  `src/lib/genie/engine.ts` — to plug in a full AI service, call it from there via a Route
  Handler (e.g. `/api/genie`) so API keys stay on the server. Chats are kept in memory only.

## Portal: Products (MedQueue and Vahan OS)

`/portal/products` (admins only) manages DuoGen's SaaS customers: sign-ups, users, trials and
subscriptions. Razorpay isn't connected yet, so payments are collected by hand and recorded here.

- **Overview**: accounts, users, on trial, paid, free/unpaid, suspended or frozen, ending soon,
  monthly revenue, activity today.
- **Accounts**: search and filter every hospital or garage; **Manage** opens the owner's details,
  logins, usage and the controls: record a payment (plan, 1/3/6/12 months or a date, plus a payment
  note), extend or end the free trial, change plan, end a paid subscription, suspend/freeze with a
  reason, unsuspend, and (Vahan OS) the login limit.
- **Tickets** (both products): read and reply to support tickets and set their status. MedQueue's
  *Upgrade to Pro* button raises an `upgrade` ticket instead of an email: collect the payment, record
  it under Hospitals, then reply and resolve. The overview counts open tickets and upgrade requests.
- **Vahan OS notifications**: trial reminders and new-ticket alerts.
- **History**: every change is stored in Firestore `productAudit` with who made it and the payment
  note (server-only collection).

The browser talks to `/api/portal/products/<product>/…`, which checks the caller is a portal admin
and forwards to the product's `/api/platform/*` with the matching secret. The secrets never reach
the browser.
