// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';

// The production domain is not decided yet (docs/product/open-questions.md), so
// canonical URLs and the sitemap are only emitted when SITE_URL is set.
const site = process.env.SITE_URL;

export default defineConfig({
  ...(site ? { site } : {}),
  integrations: [vue(), ...(site ? [sitemap()] : [])],
  vite: {
    plugins: [tailwindcss()],
  },
});
