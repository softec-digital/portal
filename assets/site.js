'use strict';
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const config = window.SOFTEC_PORTAL_CONFIG || {};
  const brand = window.SOFTEC_BRAND || {products:{}, operationalHosts:{}};

  const menuButton = $('.menu-toggle');
  const navigation = $('#site-nav');
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      navigation.classList.toggle('open', open);
    });
    navigation.addEventListener('click', event => {
      if (event.target.closest('a')) {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
      }
    });
  }

  $$('[data-current-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  const officialDomains = brand.operationalHosts || {};
  const configKeys = {
    'social': 'social_url',
    'ponto': 'ponto_url',
    'vitrine-central': 'vitrine_url',
    'atalho-digital': 'atalho_url'
  };
  $$('[data-operational]').forEach(link => {
    const id = link.getAttribute('data-operational');
    const raw = String(config[configKeys[id]] || '').trim();
    try {
      const url = new URL(raw);
      if (url.protocol === 'https:' && url.hostname === officialDomains[id] && !url.username && !url.password && !url.port) {
        link.href = url.toString();
        link.hidden = false;
      }
    } catch (error) {
      /* Link oficial permanece oculto enquanto não houver destino válido. */
    }
  });

  const phoneDigits = String(config.whatsapp || '').replace(/\D/g, '');
  const displayPhone = phoneDigits.length >= 12
    ? `(${phoneDigits.slice(2,4)}) ${phoneDigits.slice(4,9)}-${phoneDigits.slice(9,13)}`
    : phoneDigits;
  $$('[data-whatsapp-number]').forEach(el => { el.textContent = displayPhone || '(89) 99471-6436'; });

  const productLabels = brand.products || {};
  const productParam = new URLSearchParams(window.location.search).get('produto') || '';
  const messages = {
    manutencao: 'Olá! Preciso de ajuda com manutenção de equipamentos.',
    suporte: 'Olá! Preciso de suporte técnico.',
    desenvolvimento: 'Olá! Quero falar sobre desenvolvimento de sistemas.',
    social: 'Olá! Quero conhecer a Gestão de Assistência Social.',
    ponto: 'Olá! Quero conhecer o Gestão de Ponto.',
    'vitrine-central': 'Olá! Quero conhecer a Gestão de Vendas.',
    'atalho-digital': 'Olá! Quero conhecer o Atalho Digital.'
  };

  function buildMessage(product, customMessage) {
    if (customMessage) return customMessage.trim();
    if (messages[product]) return messages[product];
    if (product && productLabels[product]) return `Olá! Quero falar sobre ${productLabels[product]}.`;
    return 'Olá! Gostaria de mais informações sobre os serviços.';
  }

  function buildWhatsAppUrl(message) {
    if (!phoneDigits || phoneDigits.length < 12) return '';
    return 'https://wa.me/' + phoneDigits + '?text=' + encodeURIComponent(message);
  }

  $$('[data-whatsapp-link]').forEach(link => {
    const product = link.getAttribute('data-product') || productParam;
    const customMessage = link.getAttribute('data-message') || '';
    const message = buildMessage(product, customMessage);
    const url = buildWhatsAppUrl(message);
    if (!url) return;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });

  const status = $('[data-whatsapp-status]');
  if (status) {
    status.textContent = phoneDigits
      ? 'Estamos abrindo o WhatsApp com uma mensagem pronta.'
      : 'O WhatsApp ainda não está configurado nesta cópia do portal.';
  }
  const productNameSlot = $('[data-product-name]');
  if (productNameSlot) {
    productNameSlot.textContent = productLabels[productParam] || 'nossa equipe';
  }

  if (document.body && document.body.dataset.whatsappRedirect === 'true' && phoneDigits) {
    const redirectMessage = buildMessage(productParam, document.body.dataset.redirectMessage || '');
    const redirectUrl = buildWhatsAppUrl(redirectMessage);
    if (redirectUrl) {
      window.setTimeout(() => { window.location.replace(redirectUrl); }, 180);
    }
  }
})();
