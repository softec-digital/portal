'use strict';
(() => {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  if (button && nav) {
    const setOpen = open => {
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      nav.classList.toggle('open', open);
    };
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('click', event => {
      if (!nav.contains(event.target) && !button.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false); button.focus();
      }
    });
    if (window.matchMedia) {
      const query = window.matchMedia('(max-width:680px)');
      if (query.addEventListener) query.addEventListener('change', () => setOpen(false));
      else if (query.addListener) query.addListener(() => setOpen(false));
    }
  }
  document.querySelectorAll('[data-current-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });
  const digits = String(window.SOFTEC_PORTAL_CONFIG?.whatsapp || '').replace(/\D/g, '');
  if (!/^55\d{10,11}$/.test(digits)) return;
  const messages = Object.freeze({
    geral:'Olá! Gostaria de conversar sobre os serviços da Softec.',
    desenvolvimento:'Olá! Gostaria de falar sobre desenvolvimento de sistemas.',
    suporte:'Olá! Preciso de suporte técnico.',
    manutencao:'Olá! Gostaria de solicitar manutenção de equipamentos.',
    sites:'Olá! Gostaria de conversar sobre a criação de um site.',
    design:'Olá! Gostaria de conversar sobre design e criação digital.'
  });
  const aliases = {manutencao:'manutencao', suporte:'suporte', desenvolvimento:'desenvolvimento', sites:'sites', design:'design'};
  const raw = new URLSearchParams(location.search).get('produto');
  const context = Object.hasOwn(aliases, raw) ? aliases[raw] : 'geral';
  document.querySelectorAll('[data-whatsapp]').forEach(link => {
    const key = link.dataset.whatsapp === 'contexto' ? context : link.dataset.whatsapp;
    const message = Object.hasOwn(messages, key) ? messages[key] : messages.geral;
    link.href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  document.querySelectorAll('[data-whatsapp-number]').forEach(el => {
    el.textContent = '(' + digits.slice(2,4) + ') ' + digits.slice(4,-4) + '-' + digits.slice(-4);
  });
})();

(() => {
  if (!('IntersectionObserver' in window) || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('observe-reveal');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.18});
  document.querySelectorAll('.service, .commitment-list, .institutional-inner').forEach(el => observer.observe(el));
})();
