
// Direcionamento dos clientes Softec
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const code = /^\/([1-9][0-9]{5})\/?$/.exec(url.pathname);
  if (!code) return context.next();

  if (context.request.method !== 'GET' &&
      context.request.method !== 'HEAD') {
    return new Response('Método não permitido', {
      status: 405,
      headers: {
        'Allow': 'GET, HEAD',
        'Cache-Control': 'no-store'
      }
    });
  }

  return new Response(null, {
    status: 302,
    headers: {
      'Location': `https://gs-${code[1]}.softec.digital/`,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer'
    }
  });
}
