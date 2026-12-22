// Cloudflare Worker entry: static files come from public/ (ASSETS binding);
// only "/", "/api/*", "/cover/*", "*.mjs" and custom slugs reach this code.
import { handleApi } from './api.js';
import { handleCover } from './cover.js';
import { handlePage } from './page.js';
import { database, resolveCard, RESERVED_SLUGS } from './db.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname.startsWith('/api/')) return handleApi(request, env);
    const isGet = request.method === 'GET' || request.method === 'HEAD';
    if (pathname.startsWith('/cover/') && isGet) return handleCover(env, decodeURIComponent(pathname.slice(7)));
    if (pathname === '/' && isGet) return handlePage(request, env);
    const slugMatch = isGet && pathname.match(/^\/([a-zA-Z0-9][a-zA-Z0-9-]{0,38}[a-zA-Z0-9])(\/?)$/);
    if (slugMatch) {
      const slug = slugMatch[1].toLowerCase();
      if (!RESERVED_SLUGS.has(slug)) {
        if (slugMatch[2] === '/') {
          try {
            const found = await resolveCard(await database(env), slug);
            if (found) return Response.redirect(`${url.origin}/${slug}${url.search}`, 302);
          } catch (err) {
            console.error(err);
          }
        }
        return handlePage(request, env, slug);
      }
    }
    const asset = await env.ASSETS.fetch(request);
    // Cloudflare serves .mjs as application/octet-stream, which browsers refuse for ES modules (vendor/qrcode).
    if (pathname.endsWith('.mjs') && asset.ok) {
      const fixed = new Response(asset.body, asset);
      fixed.headers.set('Content-Type', 'text/javascript; charset=utf-8');
      return fixed;
    }
    return asset;
  },
};
