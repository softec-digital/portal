/* Fonte central e pública da identidade do PORTAL Softec (sem segredos).
   As aplicações, publicadores e serviços ainda possuem contratos técnicos
   próprios; esta configuração NÃO altera servidor, DNS, SSO ou banco. */
'use strict';
window.SOFTEC_BRAND = Object.freeze({
  name: 'Softec',
  companyName: 'Softec – Soluções em Tecnologia',
  portalOrigin: 'https://softec.digital',
  products: Object.freeze({
    manutencao: 'manutenção de equipamentos',
    suporte: 'suporte técnico',
    desenvolvimento: 'desenvolvimento de sistemas',
    social: 'Gestão de Assistência Social',
    ponto: 'Gestão de Ponto',
    'vitrine-central': 'Gestão de Vendas',
    'atalho-digital': 'Atalho Digital'
  }),
  // Hosts planejados: nunca tornam links ativos automaticamente.
  operationalHosts: Object.freeze({
    social: 'social.softec.digital',
    ponto: 'ponto.softec.digital',
    'vitrine-central': 'vitrinecentral.app',
    'atalho-digital': 'atalho.softec.digital'
  })
});
