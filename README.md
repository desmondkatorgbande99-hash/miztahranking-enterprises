# MiztahRanking Enterprises Limited — Multi-Website Corporate Ecosystem

**Building Businesses, Creating Opportunities.**

An integrated corporate web platform, voice-enabled AI concierge system (**MiztahAI**), and central content management dashboard powering MiztahRanking Enterprises Limited and its operating divisions in Benue State, Nigeria.

---

## Websites & Services in This Monorepo

| Workspace | Brand / Application | Theme Palette | Contact Email |
| --- | --- | --- | --- |
| `client/` | **MiztahRanking Enterprises Limited** (Parent Company & Central CMS `/admin`) | Polar Night · Frost White · Aurora Green | `miztahrankingenterprisesltd@gmail.com` |
| `digital-tech-hub/` | **MiztahRanking Digital Tech Hub** (*Innovating the Digital Future*) | Polar Night · Frost White · Aurora Green | `miztahrankingdigitaltechhub@gmail.com` |
| `hair-lounge/` | **MiztahRanking Hair & Beauty Lounge** (*Where Style Meets Confidence*) | Obsidian · Warm Ivory · Imperial Gold | `miztahrankingbeautylounge@gmail.com` |
| `agribusiness/` | **MiztahRanking AgriBusiness** (*Where Agriculture Meets Opportunity*) | Forest Canopy · Warm Cream · Harvest Gold | `miztahrankingagribusiness@gmail.com` |
| `server/` | Shared **Express + TypeScript + Prisma + PostgreSQL** API & **MiztahAI** Engine | Shared Infrastructure | — |

---

## Key Capabilities

- **Adaptive Dark & Light Mode** across all four websites with `Playfair Display` + `DM Sans` typography and Framer Motion animations.
- **Voice-Enabled MiztahAI Concierge** across all four sites powered by Google Gemini (`gemini-3.1-flash-lite` + streaming `Charon` neural British executive speech synthesis + English/Nigerian Pidgin voice notes), database-grounded replies, and strict division boundaries.
- **Central Admin Dashboard & Concierge Control (`/admin`)** with role-based permissions (`SUPER_ADMIN` and `DIVISION_MANAGER`), full CRUD for divisions/services/projects/news/opportunities/site-content, lead/enquiry inbox, knowledge base editor, and an authenticated voice-ready **Executive Copilot**.
- **SEO & Production Ready** with custom brand favicons, `site.webmanifest`, `robots.txt`, `sitemap.xml`, OpenGraph tags, and Vercel SPA rewrite configs (`vercel.json`).

---

## Local Development Setup

1. Install dependencies from the repository root:
   ```bash
   npm install
   ```
2. Copy `server/.env.example` to `server/.env` and configure:
   - `DATABASE_URL` (PostgreSQL connection string)
   - `JWT_SECRET` (long random secret)
   - `AI_PROVIDER=gemini` and `GEMINI_API_KEY` (optional for live generative AI & streaming voice)
3. Push the Prisma schema and seed initial data:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
4. Start all 5 workspaces together:
   ```bash
   npm run dev
   ```
   - Parent Corporate Website & `/admin`: `http://localhost:5173`
   - Digital Tech Hub: `http://localhost:5174`
   - Hair & Beauty Lounge: `http://localhost:5175`
   - AgriBusiness: `http://localhost:5176`
   - Shared API Server: `http://localhost:5550`

See [DEPLOYMENT.md](./DEPLOYMENT.md) for pushing to GitHub, deploying the 4 frontends on Vercel, hosting the shared backend/PostgreSQL, and verifying in Google Search Console.
