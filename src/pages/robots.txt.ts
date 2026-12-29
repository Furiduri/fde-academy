import type { APIRoute } from 'astro';

// The content is public: search engines and AI assistants may use it as a
// reference (https://contentsignals.org). Without a domain the site must stay
// out of search engines.
export const GET: APIRoute = ({ site }) =>
  new Response(
    site
      ? `User-agent: *\nContent-Signal: search=yes, ai-input=yes\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
      : 'User-agent: *\nDisallow: /\n',
  );
