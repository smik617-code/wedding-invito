// Cloudflare Worker entry: static files come from public/ (ASSETS binding);
// only "/", "/api/*", "/cover/*" and "*.mjs" reach this code (see run_worker_first in wrangler.toml).
import { handleApi } from './api.js';
import { handleCover } from './cover.js';
import { handlePage } from './page.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) return handleApi(request, env);
    const isGet = request.method === 'GET' || request.method === 'HEAD';
    if (pathname.startsWith('/cover/') && isGet) return handleCover(env, decodeURIComponent(pathname.slice(7)));
    if (pathname === '/' && isGet) return handlePage(request, env);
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
