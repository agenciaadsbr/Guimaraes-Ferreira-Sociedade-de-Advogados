/*
 * Configuração da LP Guimarães & Ferreira Sociedade de Advogados
 * (Golpe do Pix e desbloqueio de contas de motoristas de aplicativo).
 * Edite SOMENTE este arquivo para trocar WhatsApp, GTM, Pixel, Analytics e Google Ads.
 *
 * A chave abaixo é a chave pública (anon) do Supabase "ADS BR CLIENTES".
 * Ela pode ficar no front-end: as políticas RLS só permitem que o público
 * INSIRA visitas e leads; a leitura exige login no painel /dashboard.
 */
window.LP_CONFIG = {
  SITE: 'guimaraes-ferreira',
  EXTRA_SITES: [],

  SUPABASE_URL: 'https://qxhnjzyhtllmtdrcyygi.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4aG5qenlodGxsbXRkcmN5eWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMzczNjgsImV4cCI6MjA5NzgxMzM2OH0.DWf4I_x9F--H7ZZHUt_n4V3B__Nlsf1jNZdUV0vNBLU',

  // WhatsApp do escritório (unidade de São Sebastião): só dígitos, com 55 + DDD + número.
  // Vazio = a /redirect confirma o envio e informa que o escritório vai retornar, sem abrir o WhatsApp.
  WHATSAPP_NUMBER: '5512997641217',

  // Mensagem inicial no WhatsApp, conforme o assunto (vem do botão clicado antes do formulário)
  WHATSAPP_MESSAGES: {
    'Golpe do Pix': 'Olá! Acessei a página da Guimarães & Ferreira e gostaria de uma análise sobre um golpe do Pix.',
    'Bloqueio de conta de motorista': 'Olá! Acessei a página da Guimarães & Ferreira e gostaria de uma análise sobre o bloqueio da minha conta de motorista.',
    'default': 'Olá! Acessei a página da Guimarães & Ferreira e gostaria de falar sobre o meu caso.'
  },

  // Segundos até abrir o WhatsApp automaticamente na /redirect
  REDIRECT_SECONDS: 3,

  // Mensuração (deixe vazio para desativar). Ex.: 'GTM-XXXXXXX', '123456789012345', 'G-XXXXXXXXXX', 'AW-123456789/AbCdEfGh'
  GTM_ID: '',
  META_PIXEL_ID: '',
  GA4_ID: '',
  GOOGLE_ADS_SEND_TO: '',

  // Painel /dashboard
  DASHBOARD_TITLE: 'GUIMARÃES & FERREIRA SOCIEDADE DE ADVOGADOS',
  DASHBOARD_LOGIN_EMAIL: 'admin@guimaraes-ferreira.adsbr.internal',
  DASHBOARD_USER: 'Admin',
  WHATSAPP_LEAD_MESSAGE: 'Olá, {nome}. Recebemos seu contato pela página da Guimarães & Ferreira Sociedade de Advogados e gostaríamos de entender melhor a sua situação.'
};
