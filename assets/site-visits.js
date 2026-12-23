/* Contagem anônima: no máximo uma visita por aba/dia, sem IDs pessoais/cookies.
   O receptor na Central permanece DESATIVADO até ativação assistida. */
(function () {
  'use strict';
  const script = document.currentScript;
  const site = script && script.getAttribute('data-site');
  const hosts = site === 'softec' ? ['softec.digital', 'www.softec.digital'] :
                site === 'vitrine' ? ['vitrinecentral.app', 'www.vitrinecentral.app'] : [];
  if (!hosts.includes(window.location.hostname) || !window.fetch) return;
  if (document.visibilityState === 'prerender' || navigator.webdriver ||
      /bot|spider|crawler|headless|lighthouse/i.test(navigator.userAgent)) return;
  if (site === 'vitrine' && /^(\/painel|\/operacao|\/conta|\/minha-conta|\/admin|\/_sys|\/health)(\/|$)/.test(window.location.pathname)) return;
  const day = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Fortaleza'});
  const marker = 'softec-visita-v1-' + site + '-' + day;
  try {
    if (sessionStorage.getItem(marker)) return;
  } catch (_) { /* Bloqueio de storage: evita falhar a navegação. */ }

  async function submitVisit() {
    try {
      if (site === 'vitrine') {
        // Confirma a preferência HttpOnly no servidor, inclusive com HTML em cache.
        const consent = await fetch('/preferencias-de-cookies/analytics-ativo/', {
          method: 'GET', credentials: 'same-origin', cache: 'no-store', redirect: 'error'
        });
        if (consent.status !== 204) return;
      }
      const response = await fetch('https://admin.softec.digital/visitas/coletar/', {
        method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
        cache: 'no-store', redirect: 'error', referrerPolicy: 'strict-origin-when-cross-origin',
        headers: {'Content-Type': 'text/plain'}, body: site
      });
      if (response.status === 204) {
        sessionStorage.setItem(marker, '1'); // só após confirmação da Central
      }
    } catch (_) { /* Permite nova tentativa na próxima página da mesma aba. */ }
  }
  submitVisit();
})();
