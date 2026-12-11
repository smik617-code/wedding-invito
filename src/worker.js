// Cloudflare Worker entry: static files come from public/ (ASSETS binding);
// only "/", "/api/*" and "/cover/*" reach this code (see run_worker_first in wrangler.toml).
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
    return env.ASSETS.fetch(request);
  },
};
