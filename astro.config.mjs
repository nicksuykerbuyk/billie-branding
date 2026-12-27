// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import { site } from './src/site.config';

export default defineConfig({
  // Commit van deze build (Cloudflare Workers Builds), zichtbaar op /build.txt voor de automatische klikronde.
  vite: { define: { __BUILD_ID__: JSON.stringify(process.env.WORKERS_CI_COMMIT_SHA ?? 'lokaal') } },
  site: site.url,
  // Pagina's worden vooraf als HTML gebouwd; enkel /api/contact draait als Worker.
  output: 'static',
  // Geen sessies nodig (scheelt een KV-namespace per site).
  session: false,
  // Pagina's vooraf laden zodra een link in beeld komt (ook op gsm), zodat een klik meteen opent.
  // Alleen de HTML wordt opgehaald; Astro slaat het over bij "databesparing" of trage verbindingen.
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  // Afbeeldingen worden tijdens de build geoptimaliseerd, geen Cloudflare Images nodig.
  adapter: cloudflare({ imageService: 'compile' }),
  integrations: [
    sitemap({
      filter: (page) => !['/bedankt/', '/privacy/', '/404/'].some((p) => page.endsWith(p)),
    }),
  ],

  /**
   * Lettertypes. Astro downloadt ze tijdens de build en host ze op de site zelf
   * (geen verbinding met Google of een ander CDN = GDPR-proof).
   * Gebruik in CSS via de cssVariable, zie src/styles/tokens.css.
   *
   * Voorbeelden per klant:
   *   { provider: fontProviders.google(), name: 'Poppins', cssVariable: '--font-brand-heading', weights: [600, 700] }
   *   { provider: fontProviders.fontshare(), name: 'Satoshi', cssVariable: '--font-brand-body', weights: ['400 700'] }
   *   { provider: fontProviders.local(), name: 'Merk', cssVariable: '--font-brand-heading',
   *     options: { variants: [{ weight: '100 900', style: 'normal', src: ['./src/assets/fonts/merk.woff2'] }] } }
   */
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'DM Sans',
      cssVariable: '--font-brand-body',
      fallbacks: ['sans-serif'],
      options: { variants: [{ weight: '100 1000', style: 'normal', src: ['./node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2'] }] },
    },
    {
      provider: fontProviders.local(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-brand-heading',
      fallbacks: ['sans-serif'],
      options: { variants: [{ weight: '200 800', style: 'normal', src: ['./node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'] }] },
    },
    // Alleen voor de getekende winkel op de homepage
    {
      provider: fontProviders.local(),
      name: 'Young Serif',
      cssVariable: '--font-stijl-warm',
      fallbacks: ['serif'],
      options: { variants: [{ weight: '400', style: 'normal', src: ['./node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff2'] }] },
    },
    {
      provider: fontProviders.local(),
      name: 'Titan One',
      cssVariable: '--font-stijl-speels',
      fallbacks: ['sans-serif'],
      options: { variants: [{ weight: '400', style: 'normal', src: ['./node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff2'] }] },
    },
  ],
});
