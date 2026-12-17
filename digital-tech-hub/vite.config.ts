import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const DEFAULT_ORIGIN = 'https://miztahranking-digital-tech-hub.vercel.app';

function resolveSiteOrigin() {
  const raw =
    process.env.VITE_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    DEFAULT_ORIGIN;
  const trimmed = raw.trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function seoMetaPlugin(): Plugin {
  const origin = resolveSiteOrigin();
  const gscToken = process.env.VITE_GOOGLE_SITE_VERIFICATION?.trim() || '';
  return {
    name: 'miztahranking-seo-origin',
    transformIndexHtml(html) {
      let out = html.replace(/__SITE_ORIGIN__/g, origin);
      if (gscToken) {
        out = out.replace(
          'REPLACE_WITH_GOOGLE_SITE_VERIFICATION_TOKEN',
          gscToken,
        );
      }
      return out;
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      for (const file of ['sitemap.xml', 'robots.txt']) {
        const target = path.join(distDir, file);
        if (fs.existsSync(target) && origin !== DEFAULT_ORIGIN) {
          const content = fs.readFileSync(target, 'utf8');
          fs.writeFileSync(
            target,
            content.split(DEFAULT_ORIGIN).join(origin),
            'utf8',
          );
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), seoMetaPlugin()],
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://localhost:5550',
        changeOrigin: true,
      },
    },
  },
});
