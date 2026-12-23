// Softec 2.1.9: keep the six-digit entry visible while retaining a distinct
// origin and host-only cookies for every Social installation.
const PORTAL = 'https://softec.digital';
const CONTRACT = 'embed-v1';
const titleScript = "(()=>{const titles=new Set([\"Gestão Social | Início\",\"Gestão Social | Login\",\"Gestão Social | Acesso\",\"Gestão Social | Atendimentos\",\"Gestão Social | Lista de Atendimentos\",\"Gestão Social | Registrar atendimento\",\"Gestão Social | Atendimento\",\"Gestão Social | Visitas domiciliares\",\"Gestão Social | Lista de Visitas Domiciliares\",\"Gestão Social | Registrar visita\",\"Gestão Social | Visita domiciliar\",\"Gestão Social | Gestão estratégica\",\"Gestão Social | Calendário PBF\",\"Gestão Social | Qualificação Cadastral\",\"Gestão Social | Buscar pessoa\",\"Gestão Social | Buscar Pessoa\",\"Gestão Social | Detalhes da família\",\"Gestão Social | Relatórios\",\"Gestão Social | RMA — Fechamento mensal\",\"Gestão Social | Auditoria\",\"Gestão Social | Termos e Privacidade\",\"Gestão Social | Configurações\",\"Gestão Social | Configuração inicial\",\"Gestão Social | Documentos emitidos\",\"Gestão Social | Base de pessoas\",\"Gestão Social | Dados da instituição\",\"Gestão Social | Configurar atendimentos\",\"Gestão Social | Configurar visitas\",\"Gestão Social | Gestão de Backup\",\"Gestão Social | Integração RMA\",\"Gestão Social | Usuários de acesso\",\"Gestão Social | Preferências\",\"Gestão Social | Alterar senha\",\"Gestão Social | Termo de sigilo\",\"Gestão Social | Comprovante de atendimento\",\"Gestão Social | Ficha de visita\",\"Gestão Social | Autenticidade de documentos\",\"Gestão Social | Gestão Social\"]);window.addEventListener('message',e=>{const f=document.querySelector('iframe');if(!f||e.source!==f.contentWindow||e.origin!==new URL(f.src).origin||!e.data||e.data.type!=='softec-page-title-v1'||!titles.has(e.data.title))return;document.title=e.data.title;});})();";
const titleScriptHash = 'sha256-Fnehda8Ov4xhZ0YYlFLzbNSfoNJawUP9xLUEFFbWXRc=';
const baseHeaders = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

function shell(code, origin, available) {
  const content = available
    ? `<iframe title="Gestão Social" src="${origin}/" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox"></iframe>`
    : '<main><h1>Conexão temporariamente indisponível</h1><p>Confira se o servidor da instituição está ligado e conectado à internet.</p><a href="">Tentar novamente</a></main>';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gestão Social | ${available ? 'Acesso' : 'Conexão indisponível'}</title>${available ? `<script>${titleScript}</script>` : ''}<style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#f1f5f9;font-family:system-ui,sans-serif;color:#18334b}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;display:block}main{max-width:520px;margin:15vh auto;padding:24px;box-sizing:border-box;text-align:center}a{color:#17618c}</style></head><body>${content}</body></html>`;
}

export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);
  const match = /^\/([1-9][0-9]{5})\/?$/.exec(url.pathname);
  if (!match) return context.next();
  const code = match[1];
  const origin = `https://gs-${code}.softec.digital`;
  if (!['GET','HEAD'].includes(req.method)) return new Response('Método não permitido',{status:405,headers:{...baseHeaders,Allow:'GET, HEAD'}});
  if (url.origin !== PORTAL || url.pathname !== `/${code}` || url.search)
    return new Response(null,{status:302,headers:{...baseHeaders,Location:`${PORTAL}/${code}`}});

  // The installer can check this fixed contract before DNS exists. No cookie,
  // secret, or request body is forwarded and there is no access bypass.
  const headers = {...baseHeaders,
    'X-Softec-Portal-Contract': CONTRACT,
    'X-Softec-Origin': origin+'/',
    'Content-Security-Policy': `default-src 'none'; frame-src ${origin}; style-src 'unsafe-inline'; script-src '${titleScriptHash}'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'`,
    'Content-Type': 'text/html; charset=utf-8',
  };
  if (req.headers.get('X-Softec-Portal-Check') === CONTRACT) return new Response(null,{status:200,headers});

  // Check only a fixed URL for this validated code. No redirect is followed.
  // The marker is emitted only by the updated public-login origin.
  let probe;
  try {
    probe = await fetch(origin+'/', {
      method:'HEAD', redirect:'manual', cache:'no-store',
      headers:{'User-Agent':'Softec-Portal/2.1.9'},
      signal:AbortSignal.timeout(5000),
    });
  } catch (_) {
    return new Response(req.method==='HEAD'?null:shell(code,origin,false),{status:503,headers});
  }
  const ready = probe.headers.get('X-Softec-Frame') === CONTRACT && (probe.ok || probe.status===303);
  // Preserve compatibility for old Access / non-embeddable installations.
  // Never redirect to a Location supplied by the target.
  if (!ready && (probe.ok || [301,302,303,307,308].includes(probe.status)))
    return new Response(null,{status:302,headers:{...baseHeaders,Location:origin+'/'}});
  return new Response(req.method==='HEAD'?null:shell(code,origin,ready),{status:ready?200:503,headers});
}
