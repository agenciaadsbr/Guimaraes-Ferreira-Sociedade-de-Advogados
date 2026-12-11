/* Registro de visitas e leads no Supabase (lp_visits / lp_leads) + GTM, Meta Pixel, GA4 e Google Ads (opcionais) */
(function () {
  var C = window.LP_CONFIG || {};

  function store(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  // Origem do lead: UTMs > clid > referrer > direto. Fica salva na sessão.
  function computeOrigem() {
    var p = new URLSearchParams(location.search);
    var src = p.get('utm_source'), med = p.get('utm_medium'), camp = p.get('utm_campaign');
    if (src || med || camp) return [src, med, camp].filter(Boolean).join(' / ').slice(0, 200);
    if (p.get('fbclid')) return 'meta';
    if (p.get('gclid') || p.get('gbraid') || p.get('wbraid')) return 'google';
    // Quando a LP roda no iframe do site, o wrapper repassa o referrer original em ?ref=
    var ref = p.has('ref') ? p.get('ref') : document.referrer;
    if (ref) {
      try {
        var h = new URL(ref).hostname.replace(/^www\./, '');
        if (h && h !== location.hostname && h !== 'gefadv.com.br') return h;
      } catch (e) {}
    }
    return 'direto';
  }
  var saved = read('lp_origem');
  var fresh = computeOrigem();
  if (!saved || (fresh !== 'direto' && fresh !== saved)) { store('lp_origem', fresh); }

  function insert(table, row) {
    if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return Promise.reject(new Error('Supabase não configurado'));
    return fetch(C.SUPABASE_URL + '/rest/v1/' + table, {
      method: 'POST',
      keepalive: true,
      headers: {
        'apikey': C.SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + C.SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(row)
    }).then(function (r) {
      if (!r.ok) throw new Error('Supabase ' + r.status);
      return true;
    });
  }

  // Google Tag Manager (só carrega com ID configurado)
  window.dataLayer = window.dataLayer || [];
  if (C.GTM_ID) {
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var gt = document.createElement('script'); gt.async = true;
    gt.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(C.GTM_ID);
    document.head.appendChild(gt);
  }

  // Meta Pixel (só carrega com ID configurado)
  if (C.META_PIXEL_ID && !window.fbq) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', C.META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  // Google Analytics 4 (só carrega com ID configurado)
  window.dataLayer = window.dataLayer || [];
  var GTAG_ID = C.GA4_ID || (C.GOOGLE_ADS_SEND_TO ? String(C.GOOGLE_ADS_SEND_TO).split('/')[0] : '');
  if (GTAG_ID) {
    window.gtag = function () { window.dataLayer.push(arguments); };
    var g = document.createElement('script'); g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GTAG_ID);
    document.head.appendChild(g);
    window.gtag('js', new Date());
    if (C.GA4_ID) window.gtag('config', C.GA4_ID);
    if (C.GOOGLE_ADS_SEND_TO) window.gtag('config', String(C.GOOGLE_ADS_SEND_TO).split('/')[0]);
  }

  window.LP = {
    origem: function () { return read('lp_origem') || 'direto'; },
    trackVisit: function () {
      insert('lp_visits', {
        site: C.SITE,
        path: location.pathname + location.search,
        referrer: document.referrer || null
      }).catch(function () {});
    },
    saveLead: function (nome, whatsapp, servico) {
      var row = { site: C.SITE, nome: nome, whatsapp: whatsapp, origem: window.LP.origem() };
      if (servico) row.servico = servico;
      return insert('lp_leads', row);
    },
    // Evento de conversão: Pixel (Lead), GA4 (generate_lead) e dataLayer (para GTM/CRM)
    conversion: function (servico) {
      if (window.fbq) window.fbq('track', 'Lead', servico ? { content_category: servico } : {});
      if (window.gtag && C.GA4_ID) window.gtag('event', 'generate_lead', { lead_source: window.LP.origem(), service: servico || 'nao_informado' });
      if (window.gtag && C.GOOGLE_ADS_SEND_TO) window.gtag('event', 'conversion', { send_to: C.GOOGLE_ADS_SEND_TO });
      window.dataLayer.push({ event: 'lead_confirmado', servico: servico || 'nao_informado', origem: window.LP.origem() });
    },
    store: store,
    read: read
  };
})();
