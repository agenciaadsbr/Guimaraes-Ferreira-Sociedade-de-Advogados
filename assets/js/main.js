/* LP Guimarães & Ferreira: menu, FAQ, revelação ao rolar, CTAs e formulário (nome + WhatsApp) */
(function () {
  var C = window.LP_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Prévia hospedada fora do domínio da LP (ex.: claude.ai): não grava no banco
  var PREVIEW = /claude|anthropic/i.test(location.hostname);

  if (window.LP && !PREVIEW) window.LP.trackVisit();

  function push(ev, data) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, data || {})); } catch (e) {} }

  /* ---------- Revelação ao rolar (fallback para navegadores sem animation-timeline) ---------- */
  var scrollTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!scrollTimeline && !reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('io');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Parallax das imagens de fundo (fallback em JS) ---------- */
  if (!scrollTimeline && !reduce) {
    var pxs = [].slice.call(document.querySelectorAll('.px'));
    var pxhs = [].slice.call(document.querySelectorAll('.pxh'));
    var ticking = false;
    var paint = function () {
      var vh = window.innerHeight;
      pxs.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
        el.style.transform = 'translate3d(0,' + (-12 + 24 * p).toFixed(2) + '%,0) scale(1.3)';
      });
      pxhs.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var y = Math.max(0, Math.min(1, -r.top / (r.height || vh)));
        el.style.transform = 'translate3d(0,' + (32 * y).toFixed(2) + '%,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint, { passive: true });
    paint();
  }

  /* ---------- Menu móvel ---------- */
  var menuBtn = $('menu-btn'), menu = $('menu-mobile');
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  document.querySelectorAll('[data-close-menu]').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- FAQ em acordeão ---------- */
  var qs = [].slice.call(document.querySelectorAll('.faq-q'));
  qs.forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      qs.forEach(function (o) {
        o.setAttribute('aria-expanded', 'false');
        $(o.getAttribute('aria-controls')).hidden = true;
        var ic = o.querySelector('.faq-ico'); ic.classList.remove('on'); ic.textContent = '+';
      });
      if (!open) {
        b.setAttribute('aria-expanded', 'true');
        $(b.getAttribute('aria-controls')).hidden = false;
        var ic = b.querySelector('.faq-ico'); ic.classList.add('on'); ic.textContent = '−';
        push('faq_aberta', { pergunta: b.textContent.trim().slice(0, 80) });
      }
    });
  });

  /* ---------- CTAs: todos levam ao formulário e registram o assunto ---------- */
  var servico = $('f-servico');
  document.querySelectorAll('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      var s = a.getAttribute('data-servico');
      if (s && servico) servico.value = s;
      push('cta_clique', { posicao: a.getAttribute('data-cta'), servico: s || '' });
      setTimeout(function () { var n = $('f-nome'); if (n && !n.value) n.focus({ preventScroll: true }); }, 750);
    });
  });

  /* ---------- Formulário (nome + WhatsApp) ---------- */
  var form = $('lead-form');
  if (!form) return;
  var nome = $('f-nome'), tel = $('f-whats'), hp = $('f-hp');
  var eNome = $('e-nome'), eTel = $('e-whats');
  var btn = $('f-btn'), btnTxt = $('f-btn-txt'), msg = $('f-msg');
  var label = btnTxt.textContent;
  var tried = false, busy = false, started = false, fails = 0;

  function mask(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    d = d.slice(0, 11);
    if (!d.length) return '';
    if (d.length < 3) return '(' + d;
    if (d.length < 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length < 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  function digits() { return tel.value.replace(/\D/g, ''); }
  function cleanName() { return nome.value.trim().replace(/\s+/g, ' '); }
  function nameOk() { var n = cleanName(); return n.length >= 5 && n.indexOf(' ') > 0 && /[A-Za-zÀ-ÿ]{2,}/.test(n); }
  function telOk() {
    var d = digits();
    if (d.length !== 11) return false;
    if (d[0] === '0' || d[2] !== '9') return false;
    return !/^(\d)\1+$/.test(d);
  }
  function validate() {
    var a = nameOk(), b = telOk();
    nome.classList.toggle('bad', tried && !a); tel.classList.toggle('bad', tried && !b);
    nome.setAttribute('aria-invalid', tried && !a ? 'true' : 'false');
    tel.setAttribute('aria-invalid', tried && !b ? 'true' : 'false');
    eNome.hidden = !(tried && !a); eTel.hidden = !(tried && !b);
    return a && b;
  }
  function start() { if (!started) { started = true; push('formulario_inicio', { servico: servico.value || 'nao_informado' }); } }

  tel.addEventListener('input', function () {
    var end = tel.selectionStart === tel.value.length;
    tel.value = mask(tel.value);
    if (end) tel.setSelectionRange(tel.value.length, tel.value.length);
    start(); if (tried) validate();
  });
  nome.addEventListener('input', function () { start(); if (tried) validate(); });
  nome.addEventListener('focus', start); tel.addEventListener('focus', start);

  function newLeadId() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'gf-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function setBusy(on) {
    busy = on; btn.disabled = on;
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
    btnTxt.textContent = on ? 'Enviando…' : label;
  }
  function showError() {
    fails += 1;
    msg.textContent = 'Não foi possível enviar agora. Verifique sua conexão e tente novamente.';
    var num = String(C.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    if (fails >= 2 && num.length >= 12) {
      msg.appendChild(document.createTextNode(' Se o problema continuar, '));
      var a = document.createElement('a');
      a.href = 'https://wa.me/' + num; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'fale com o escritório pelo WhatsApp';
      msg.appendChild(a); msg.appendChild(document.createTextNode('.'));
    }
    msg.hidden = false;
  }
  function goRedirect(n, s) {
    window.LP.store('lp_lead_nome', n.split(' ')[0]);
    window.LP.store('lp_lead_servico', s || '');
    window.LP.store('lp_lead_id', newLeadId());
    location.href = PREVIEW ? 'redirect.html?previa=1' : '/redirect';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    tried = true; msg.hidden = true;
    if (!validate()) { (nameOk() ? tel : nome).focus(); return; }
    if (hp && hp.value) return; // robô

    var n = cleanName(), w = '55' + digits(), s = servico.value || '';
    if (PREVIEW) { goRedirect(n, s); return; }

    setBusy(true);
    // Só segue para a /redirect depois que o Supabase confirmar a gravação
    var timedOut = false;
    var timer = setTimeout(function () { timedOut = true; setBusy(false); showError(); }, 12000);
    window.LP.saveLead(n, w, s).then(function () {
      if (timedOut) return;
      clearTimeout(timer);
      push('formulario_enviado', { servico: s || 'nao_informado' });
      goRedirect(n, s);
    }).catch(function () {
      if (timedOut) return;
      clearTimeout(timer); setBusy(false); showError();
    });
  });
})();
