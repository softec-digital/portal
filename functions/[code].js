// Softec 2.1.4: resolve the short institutional URL to its protected Tunnel hostname.
// Navigate top-level so Cloudflare Access can complete its authentication flow.
// The institution remains isolated on its own hostname; no iframe or proxy is used.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const match = /^\/([1-9][0-9]{5})\/?$/.exec(url.pathname);

  if (!match) return context.next();

  const headers = {
    'Cache-Control': 'no-store, max-age=0',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff'
  };

  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return new Response('Método não permitido', {
      status: 405,
      headers: { ...headers, Allow: 'GET, HEAD' }
    });
  }

  // Always use the canonical public entry point, including Pages preview hosts.
  if (url.origin !== 'https://softec.digital') {
    return new Response(null, {
      status: 302,
      headers: {
        ...headers,
        Location: `https://softec.digital/${match[1]}`
      }
    });
  }

  // A top-level redirect is required for Cloudflare Access; embedding the app
  // in an iframe can prevent the Access login flow from completing.
  const destination = `https://gs-${match[1]}.softec.digital/`;
  return new Response(null, {
    status: 302,
    headers: {
      ...headers,
      Location: destination
    }
  });
}
