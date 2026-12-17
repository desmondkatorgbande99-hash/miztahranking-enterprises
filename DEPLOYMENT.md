# MiztahRanking Enterprises Ecosystem — GitHub, Vercel & Google Search Console Guide

This monorepo contains five workspaces powering MiztahRanking Enterprises Limited:

1. `client/` — **MiztahRanking Enterprises Limited** (Parent Corporate Website & Central CMS Admin Dashboard)
2. `digital-tech-hub/` — **MiztahRanking Digital Tech Hub**
3. `hair-lounge/` — **MiztahRanking Hair & Beauty Lounge**
4. `agribusiness/` — **MiztahRanking AgriBusiness**
5. `server/` — Shared **Express + TypeScript + Prisma + PostgreSQL** API

---

## 1. Push to GitHub

From `C:\Users\USER\Desktop\miztahranking-enterprises`:

```bash
git init
git add .
git commit -m "MiztahRanking corporate platform production release"
git branch -M main
git remote add origin https://github.com/desmondkatorgbande99-hash/miztahranking-enterprises.git
git push -u origin main
```

> `.gitignore` already excludes `node_modules/`, `dist/`, and `.env` secrets. Never commit `server/.env`.

---

## 2. Deploy the Shared Backend & Database (Neon/Supabase + Render/Railway)

1. Provision a free PostgreSQL database (e.g. **Neon** or **Supabase**).
2. Create a Node.js web service (e.g. **Render** or **Railway**) pointing to this GitHub repository with:
   - **Root Directory**: `.`
   - **Build Command**: `npm install && npm run build -w server`
   - **Start Command**: `npm run start -w server`
   - **Environment Variables**:
     - `PORT=5550`
     - `DATABASE_URL=<your production postgresql connection string>`
     - `JWT_SECRET=<long random string>`
     - `AI_PROVIDER=gemini`
     - `GEMINI_API_KEY=<your Google AI Studio Gemini API key>`
     - `BREVO_API_KEY=<free Brevo transactional email API key — recommended for phone alerts & customer replies on Render Free Tier>`
     - `EMAIL_FROM=miztahrankingenterprisesltd@gmail.com`
     - `EMAIL_FROM_NAME=MiztahRanking Enterprises`
     - `CLIENT_URL=https://<parent>.vercel.app,https://<techhub>.vercel.app,https://<lounge>.vercel.app,https://<agri>.vercel.app`
3. Run schema push & seed once against the production database:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

---

## 3. Deploy All 4 Websites on Vercel (Free Tier)

Import the **same GitHub repository 4 separate times** in Vercel, setting a different **Root Directory** for each project:

| Website | Vercel Root Directory | Environment Variables |
| --- | --- | --- |
| **MiztahRanking Enterprises Limited** | `client` | `VITE_API_URL=https://<your-api-url>` |
| **MiztahRanking Digital Tech Hub** | `digital-tech-hub` | `VITE_API_URL=https://<your-api-url>`<br>`VITE_PARENT_SITE_URL=https://<parent>.vercel.app` |
| **MiztahRanking Hair & Beauty Lounge** | `hair-lounge` | `VITE_API_URL=https://<your-api-url>`<br>`VITE_PARENT_SITE_URL=https://<parent>.vercel.app` |
| **MiztahRanking AgriBusiness** | `agribusiness` | `VITE_API_URL=https://<your-api-url>`<br>`VITE_PARENT_SITE_URL=https://<parent>.vercel.app` |

- Each frontend already includes `vercel.json` so direct page reloads (e.g., `/about`, `/departments`, `/admin`) work without 404 errors.
- Once deployed, log into the Parent Company **Admin Dashboard** (`/admin` -> **Businesses**) and update each division's **Website URL** to its live Vercel (or custom subdomain) link so cards on the parent website link straight to the live sub-websites.
- Add all 4 live Vercel URLs to `CLIENT_URL` (comma-separated) on the backend so CORS permits every frontend.

---

## 4. Google Search Console & SEO Setup

Each of the 4 apps already includes:
- Complete favicon suite (`favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) + `public/site.webmanifest`
- Branded `1200x630` social link preview cards (`public/images/og-preview.jpg`) for WhatsApp, Facebook, X/Twitter, LinkedIn, Instagram, and Telegram
- `public/robots.txt` and `public/sitemap.xml` (automatically rewritten at Vercel build time via `VERCEL_PROJECT_PRODUCTION_URL` or `VITE_SITE_URL`)
- Full OpenGraph (`og:*`), X/Twitter cards, Canonical URL, JSON-LD Schema, and Google Search Console verification tag inside `index.html`

### Steps to connect Google Search Console for each site:
1. In **Google Search Console**, click **Add Property -> URL prefix** and enter your live Vercel URL (e.g., `https://miztahranking-enterprises.vercel.app/`).
2. Choose **HTML tag** verification and copy only the token inside `content="..."`.
3. **No code edit required:** Open that project in **Vercel -> Settings -> Environment Variables**, add `VITE_GOOGLE_SITE_VERIFICATION` = `<your-token>`, and click **Deployments -> ... -> Redeploy**. *(Or paste it directly into `<meta name="google-site-verification" ... />` in `index.html` and push to GitHub.)*
4. Click **Verify** in Google Search Console, then open **Sitemaps** in the left menu and submit `sitemap.xml`.
