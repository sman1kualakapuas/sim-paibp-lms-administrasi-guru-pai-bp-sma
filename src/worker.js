const UPSTREAM_INDEX_URL =
  'https://raw.githubusercontent.com/sman1kualakapuas/sim-paibp-lms-administrasi-guru-pai-bp-sma/main/index.html';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) {
        return assetRes;
      }
      if (request.method === 'GET' && !url.pathname.includes('.')) {
        return env.ASSETS.fetch(new Request(new URL('/index.html', url.origin).toString(), request));
      }
    }

    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html' || !url.pathname.includes('.'))) {
      const upstreamRes = await fetch(UPSTREAM_INDEX_URL, {
        cf: { cacheTtl: 60, cacheEverything: true },
      });
      if (!upstreamRes.ok) {
        return new Response('Gagal memuat aplikasi SIM-PAIBP LMS dari repositori sumber.', { status: 502 });
      }
      return new Response(upstreamRes.body, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=60',
        },
      });
    }

    return new Response('Halaman tidak ditemukan.', { status: 404 });
  },
};
