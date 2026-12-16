// Softec 1.9.9 RC: stable short address; tenant remains in its own origin.
// No proxy, session forwarding, or third-party scripts in this shell.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const code = /^\/([1-9][0-9]{5})\/?$/.exec(url.pathname);
  if (!code) return context.next();
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return new Response('Método não permitido', {
      status: 405, headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' }
    });
  }
  // Avoid embedding from preview hosts; use only the canonical public entry.
  if (url.origin !== 'https://softec.digital') {
    return new Response(null, {status:302,headers:{Location:`https://softec.digital/${code[1]}`,'Cache-Control':'no-store'}});
  }
  const origin = `https://gs-${code[1]}.softec.digital`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Gestão Social | Softec</title><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#f5f7fa}iframe{display:block;border:0;width:100%;height:100%;height:100dvh}</style></head><body><iframe title="Gestão Social" src="${origin}/" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox allow-modals" referrerpolicy="no-referrer"></iframe></body></html>`;
  return new Response(context.request.method==='HEAD'?null:html, {headers:{
    'Content-Type':'text/html; charset=utf-8',
    'Cache-Control':'private, no-store, max-age=0',
    'Content-Security-Policy':`default-src 'none'; style-src 'unsafe-inline'; frame-src ${origin}; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
    'X-Frame-Options':'DENY', 'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer', 'X-Robots-Tag':'noindex, nofollow, noarchive',
    'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  }});
}
