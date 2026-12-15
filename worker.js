/* DagangYuk worker: hanya mengurus manifest.webmanifest.
   ?toko=<id>&n=<nama toko> menjadikan tiap toko aplikasi tersendiri (id & start_url sendiri),
   supaya satu HP bisa memasang beberapa toko. File lain dilayani langsung sebagai aset statis. */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/manifest.webmanifest') return env.ASSETS.fetch(request);
    const res = await env.ASSETS.fetch(new Request(new URL('/manifest.webmanifest', url), request));
    const toko = (url.searchParams.get('toko') || '').trim().toLowerCase();
    if (!res.ok || !/^(demo|[a-z0-9-]{3,40})$/.test(toko)) return res;
    const m = await res.json();
    const name = (url.searchParams.get('n') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40);
    m.id = '/?toko=' + toko;
    m.start_url = '/?toko=' + toko;
    m.scope = '/';
    if (name) {
      m.name = name;
      m.short_name = name.length > 15 ? name.slice(0, 15).trim() : name;
    }
    return new Response(JSON.stringify(m), {
      headers: { 'content-type': 'application/manifest+json; charset=utf-8', 'cache-control': 'no-cache' }
    });
  }
};
