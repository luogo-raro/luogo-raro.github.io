/* Luogo Raro · comportamento del sito. Ogni parte gira da sola: se una si rompe le altre vanno avanti. */
(function () {
  'use strict';
  function run(fn) { try { fn(); } catch (e) { console.error(e); } }
  var doc = document, html = doc.documentElement;
  var mq = matchMedia('(prefers-reduced-motion: reduce)');
  function calmo() { return mq.matches || html.classList.contains('calm'); }
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function euro(n) { return (Math.round(n * 100) / 100).toString().replace('.', ',') + ' €'; }

  /* aperto ora, ora di Roma */
  run(function () {
    var box = $('[data-stato]'); if (!box) return;
    var orari = { 1: [[600, 1080]], 2: [[600, 1080]], 3: [[600, 1080]], 4: [[600, 1080]], 5: [[600, 1080]], 6: [], 0: [] };
    var nomi = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
    function adesso() {
      var p = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var g = {}; p.forEach(function (x) { g[x.type] = x.value; });
      var idx = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'].indexOf(g.weekday.toLowerCase().slice(0, 3));
      return { d: idx, m: (+g.hour) * 60 + (+g.minute) };
    }
    function hh(m) { return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
    function agg() {
      var t = adesso(), oggi = orari[t.d] || [], testo, aperto = false;
      oggi.forEach(function (f) { if (t.m >= f[0] && t.m < f[1]) { aperto = true; testo = 'Aperto ora · chiude alle ' + hh(f[1]); } });
      if (!aperto) {
        var dopo = oggi.filter(function (f) { return f[0] > t.m; })[0];
        if (dopo) testo = 'Chiuso ora · apriamo alle ' + hh(dopo[0]);
        else {
          for (var i = 1; i < 8; i++) { var d = (t.d + i) % 7; if (orari[d].length) { testo = 'Chiuso ora · apriamo ' + (i === 1 ? 'domani' : nomi[d]) + ' alle ' + hh(orari[d][0][0]); break; } }
        }
      }
      box.classList.toggle('is-aperto', aperto);
      $('[data-stato-testo]', box).textContent = testo;
      var riga = $('.lr-orari tr[data-g="' + ((t.d + 6) % 7) + '"]'); if (riga) riga.classList.add('is-oggi');
    }
    agg(); setInterval(agg, 60000);
  });

  /* un solo ascoltatore di scorrimento: testata, barra di avanzamento, barra mobile, parallasse */
  run(function () {
    var head = $('[data-head]'), bar = $('.lr-progress'), barra = $('[data-barra]'), hero = $('.lr-hero');
    var par = $$('[data-par]'), cassa = $('#cassa'), logo = $('.lr-head__marchio .lr-logo');
    var nativo = CSS.supports && CSS.supports('animation-timeline: scroll()') && !calmo();
    var tick = false;
    function f() {
      tick = false;
      var y = scrollY, h = html.scrollHeight - innerHeight;
      if (head) head.classList.toggle('is-giu', y > 24);
      if (bar && !nativo) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
      if (barra) {
        var lim = hero ? hero.offsetHeight * 0.5 : 300, suCassa = false;
        if (cassa) { var r = cassa.getBoundingClientRect(); suCassa = r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; }
        barra.classList.toggle('is-su', y > lim && !suCassa);
      }
      if (!calmo()) {
        if (logo) logo.style.transform = 'rotate(' + (Math.sin(y / 260) * 2.2).toFixed(2) + 'deg)';
        par.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          var k = parseFloat(el.getAttribute('data-par')) || 0;
          el.style.translate = '0 ' + ((r.top + r.height / 2 - innerHeight / 2) * k).toFixed(1) + 'px';
        });
      }
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(f); } }, { passive: true });
    addEventListener('resize', f); f();
  });

  /* comparse con rete di sicurezza */
  run(function () {
    var els = $$('[data-r]'); if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (ent) {
      ent.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
    addEventListener('load', function () { setTimeout(function () { els.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight) e.classList.add('is-in'); }); }, 2500); });
  });

  /* testo che si riempie mentre si scorre */
  run(function () {
    var p = $('[data-riempi]'); if (!p) return;
    var w = $$('.w', p), tick = false;
    function f() {
      tick = false;
      var r = p.getBoundingClientRect();
      var k = calmo() ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      var n = Math.round(k * w.length);
      w.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(f); } }, { passive: true });
    f();
  });

  /* hero: la birra cambia insieme alla parola */
  var scegliHero = null;
  run(function () {
    var rot = $('[data-rot]'); if (!rot) return;
    var voci = $$('li', rot), hero = $('.lr-hero'), bott = $$('[data-bott]'), dischi = $$('[data-disco-sb]'), sb = $$('[data-scegli]');
    var i = 0, timer = null, fermo = false;
    function mostra(n, anima) {
      var vecchia = voci[i]; i = (n + voci.length) % voci.length;
      var nuova = voci[i], code = nuova.getAttribute('data-code');
      hero.style.setProperty('--c', getComputedStyle(nuova).getPropertyValue('--c'));
      rot.style.setProperty('--c', getComputedStyle(nuova).getPropertyValue('--c'));
      voci.forEach(function (v) { if (v !== nuova && v !== vecchia) { v.classList.remove('is-on'); v.getAnimations && v.getAnimations().forEach(function (a) { a.cancel(); }); } });
      if (vecchia !== nuova) {
        vecchia.getAnimations && vecchia.getAnimations().forEach(function (a) { a.cancel(); });
        if (anima && !calmo() && vecchia.animate) {
          vecchia.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-40%)' }], { duration: 260, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = function () { if (vecchia !== voci[i]) vecchia.classList.remove('is-on'); };
          nuova.animate([{ opacity: 0, transform: 'translateY(45%)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
        } else vecchia.classList.remove('is-on');
      }
      nuova.classList.add('is-on');
      bott.forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-bott') === code); });
      dischi.forEach(function (d) { d.classList.toggle('is-on', d.getAttribute('data-disco-sb') === code); });
      sb.forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-scegli') === code ? 'true' : 'false'); });
    }
    function giro() { clearInterval(timer); if (!calmo() && !fermo) timer = setInterval(function () { if (!doc.hidden) mostra(i + 1, true); }, 2800); }
    mostra(0, false); giro();
    scegliHero = function (code) { var k = voci.findIndex(function (v) { return v.getAttribute('data-code') === code; }); if (k > -1) mostra(k, true); };
    sb.forEach(function (b) { b.addEventListener('click', function () { fermo = true; clearInterval(timer); scegliHero(b.getAttribute('data-scegli')); }); });
    html.addEventListener('lr-calma', giro);
  });

  /* le birre: la bottiglia fissa segue la scheda; pillole su telefono */
  run(function () {
    var schede = $$('[data-birra]'); if (!schede.length) return;
    var bott = $$('[data-sticky]'), dischi = $$('[data-sticky-sb]'), pill = $$('.lr-birre__pill a');
    function attiva(code) {
      bott.forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-sticky') === code); });
      dischi.forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-sticky-sb') === code); });
      pill.forEach(function (a) {
        var on = a.getAttribute('href') === '#b' + code;
        a.setAttribute('aria-current', on ? 'true' : 'false');
        if (on && a.parentNode.parentNode.scrollTo) { var ol = a.parentNode.parentNode; ol.scrollTo({ left: a.parentNode.offsetLeft - 16, behavior: calmo() ? 'auto' : 'smooth' }); }
      });
    }
    var io = new IntersectionObserver(function (ent) {
      ent.forEach(function (x) { if (x.isIntersecting) attiva(x.target.getAttribute('data-birra')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    schede.forEach(function (s) { io.observe(s); });
  });

  /* cosa mangi stasera */
  run(function () {
    var box = $('[data-abb-chips]'), dati = $('#dati-abb'); if (!box || !dati) return;
    var mappa = JSON.parse(dati.textContent), lista = $('[data-abb-birre]'), esito = $('[data-abb-esito]');
    var nomi = {}; $$('[data-abb]').forEach(function (li) { nomi[li.getAttribute('data-abb')] = $('b', li).textContent; });
    $$('[data-cibo]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        $$('[data-cibo]', box).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (!on) { lista.classList.remove('is-filtro'); esito.textContent = 'Scegli un piatto qui sopra.'; return; }
        b.setAttribute('aria-pressed', 'true');
        var ok = mappa[b.getAttribute('data-cibo')] || [];
        lista.classList.add('is-filtro');
        $$('[data-abb]', lista).forEach(function (li) { li.classList.toggle('is-ok', ok.indexOf(li.getAttribute('data-abb')) > -1); });
        esito.textContent = b.textContent + ': ' + ok.map(function (c) { return nomi[c]; }).join(', ') + (ok.length > 1 ? '. Il birrificio le consiglia tutte e ' + ok.length + '.' : '. È quella che consiglia il birrificio.');
      });
    });
  });

  /* LA CASSA */
  run(function () {
    var dati = $('#dati-cassa'); if (!dati) return;
    dati = JSON.parse(dati.textContent);
    var posti = $('[data-posti]'), stato;
    var KEY = 'lr-cassa';
    try { stato = JSON.parse(localStorage.getItem(KEY)); } catch (e) { stato = null; }
    if (!stato || !stato.f) stato = { f: 'c33', b: [], q: 1 };
    function fmt() { return dati.formati.filter(function (x) { return x.id === stato.f; })[0] || dati.formati[0]; }
    function salva() { try { localStorage.setItem(KEY, JSON.stringify(stato)); } catch (e) {} }
    function tappo(code) {
      var b = dati.birre[code];
      return '<svg viewBox="0 0 60 60" aria-hidden="true" style="--c:' + b.c + '"><circle class="lr-tappo" cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="21" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/><text class="lr-tappo-n" x="30" y="37.5">' + code + '</text></svg>';
    }
    var nuovo = -1;
    function disegna() {
      var f = fmt(); stato.b = stato.b.slice(0, f.posti);
      posti.style.setProperty('--col', f.posti === 12 ? 4 : f.posti === 8 ? 4 : f.posti === 6 ? 3 : 2);
      var h = '';
      for (var i = 0; i < f.posti; i++) {
        var c = stato.b[i];
        h += '<li class="lr-posto' + (i === nuovo ? ' is-nuovo' : '') + '">' + (c ? '<button type="button" data-togli="' + i + '" aria-label="Togli la ' + c + ' ' + dati.birre[c].nome + '">' + tappo(c) + '</button>' : '<span class="lr-vh">posto vuoto</span>') + '</li>';
      }
      posti.innerHTML = h; nuovo = -1;
      $$('[data-fmt]').forEach(function (b) { var on = b.getAttribute('data-fmt') === f.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $('[data-cassa-nome]').textContent = f.nome;
      var pieni = stato.b.length, pieno = pieni >= f.posti;
      $$('[data-add]').forEach(function (b) { b.disabled = pieno; });
      $('[data-cassa-n]').textContent = pieni + ' di ' + f.posti;
      $('[data-qta-n]').textContent = stato.q;
      var sub = f.prezzo * stato.q, sp = sub >= dati.sped.gratis_da ? 0 : dati.sped.costo;
      $('[data-cassa-sped]').textContent = sp ? euro(sp) : 'gratis';
      $('[data-cassa-barra]').style.width = Math.min(100, sub / dati.sped.gratis_da * 100) + '%';
      $('[data-cassa-mancano]').textContent = sp ? 'Ti mancano ' + euro(dati.sped.gratis_da - sub) + ' alla spedizione gratuita. Il ritiro in birrificio è sempre gratis.' : 'Spedizione gratuita: hai superato 80 €.';
      $('[data-cassa-tot]').textContent = euro(sub + sp);
      var conta = {}; stato.b.forEach(function (c) { conta[c] = (conta[c] || 0) + 1; });
      $('[data-cassa-lista]').innerHTML = Object.keys(conta).sort().map(function (c) { return '<li style="--c:' + dati.birre[c].c + '">' + conta[c] + ' × ' + c + ' ' + dati.birre[c].nome + '</li>'; }).join('');
      var vai = $('[data-cassa-vai]');
      vai.href = f.url;
      vai.setAttribute('aria-disabled', pieno ? 'false' : 'true');
      $('span', vai).textContent = pieno ? 'Continua sullo shop' : 'Mancano ' + (f.posti - pieni) + (f.posti - pieni === 1 ? ' bottiglia' : ' bottiglie');
      salva();
    }
    function aggiungi(code) {
      var f = fmt(); if (stato.b.length >= f.posti) return false;
      stato.b.push(code); nuovo = stato.b.length - 1; disegna(); return true;
    }
    $$('[data-fmt]').forEach(function (b) { b.addEventListener('click', function () { stato.f = b.getAttribute('data-fmt'); disegna(); }); });
    $$('[data-add]').forEach(function (b) { b.addEventListener('click', function () { aggiungi(b.getAttribute('data-add')); }); });
    posti.addEventListener('click', function (ev) { var t = ev.target.closest('[data-togli]'); if (!t) return; stato.b.splice(+t.getAttribute('data-togli'), 1); disegna(); });
    $('[data-cassa-svuota]').addEventListener('click', function () { stato.b = []; disegna(); });
    $('[data-cassa-mix]').addEventListener('click', function () {
      var f = fmt(), codes = Object.keys(dati.birre); stato.b = [];
      for (var i = 0; i < f.posti; i++) stato.b.push(codes[i % codes.length]);
      stato.b.sort(); disegna();
    });
    $$('[data-qta]').forEach(function (b) { b.addEventListener('click', function () { stato.q = Math.max(1, Math.min(9, stato.q + (+b.getAttribute('data-qta')))); disegna(); }); });
    $('[data-cassa-copia]').addEventListener('click', function () {
      var f = fmt(), conta = {}; stato.b.forEach(function (c) { conta[c] = (conta[c] || 0) + 1; });
      var t = 'Luogo Raro · ' + f.nome + ' (' + f.nota + ') × ' + stato.q + '\n' + Object.keys(conta).sort().map(function (c) { return conta[c] + ' × ' + c + ' ' + dati.birre[c].nome; }).join('\n');
      var btn = this, sp = $('span', btn);
      function ok() { sp.textContent = 'Lista copiata'; setTimeout(function () { sp.textContent = 'Copia la lista'; }, 2200); }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { sp.textContent = 'Non è stato possibile copiare'; });
      else sp.textContent = 'Copia non disponibile qui';
    });
    $$('[data-in-cassa]').forEach(function (b) {
      b.addEventListener('click', function () {
        var code = b.getAttribute('data-in-cassa'), sp = $('span', b);
        if (aggiungi(code)) { sp.textContent = 'Aggiunta: ' + stato.b.length + ' di ' + fmt().posti; }
        else { sp.textContent = 'Cassa piena'; }
        setTimeout(function () { sp.textContent = 'Mettila in cassa'; }, 2200);
      });
    });
    disegna();
  });

  /* carosello delle serate */
  run(function () {
    var car = $('[data-car]'); if (!car) return;
    var l = $('[data-car-lista]', car), bar = $('[data-car-barra]', car);
    function passo() { var it = $('.lr-car__it', l); return it ? it.offsetWidth + 16 : 300; }
    function agg() {
      var max = l.scrollWidth - l.clientWidth, k = max > 0 ? l.scrollLeft / max : 0, vis = l.clientWidth / l.scrollWidth;
      bar.style.width = (vis * 100) + '%';
      bar.style.transform = 'translateX(' + (k * (1 / vis - 1) * 100) + '%)';
    }
    $('[data-car-prev]', car).addEventListener('click', function () { l.scrollBy({ left: -passo(), behavior: calmo() ? 'auto' : 'smooth' }); });
    $('[data-car-next]', car).addEventListener('click', function () { l.scrollBy({ left: passo(), behavior: calmo() ? 'auto' : 'smooth' }); });
    l.addEventListener('scroll', agg, { passive: true }); addEventListener('resize', agg); agg();
    var giu = false, x0 = 0, s0 = 0, mosso = false;
    l.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; giu = true; mosso = false; x0 = e.clientX; s0 = l.scrollLeft; l.classList.add('is-trascina'); });
    addEventListener('pointermove', function (e) { if (!giu) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) mosso = true; l.scrollLeft = s0 - dx; });
    addEventListener('pointerup', function () { if (!giu) return; giu = false; l.classList.remove('is-trascina'); });
    l.addEventListener('click', function (e) { if (mosso) { e.preventDefault(); e.stopPropagation(); } }, true);
    l.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { l.scrollBy({ left: passo() }); e.preventDefault(); } if (e.key === 'ArrowLeft') { l.scrollBy({ left: -passo() }); e.preventDefault(); } });
  });

  /* mappa solo al clic */
  run(function () {
    var m = $('[data-mappa]'); if (!m) return;
    $('[data-mappa-apri]', m).addEventListener('click', function () {
      var f = doc.createElement('iframe');
      f.src = m.getAttribute('data-src'); f.title = 'Mappa: Luogo Raro, Via Tessello 4236, Cesena'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.onerror = function () { m.querySelector('small').textContent = 'La mappa non si è caricata: usa il pulsante Come arrivare.'; };
      m.appendChild(f);
    });
  });

  /* modulo: apre l'email, non invia nulla */
  run(function () {
    var f = $('[data-form]'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var es = $('[data-form-esito]', f);
      if (!f.checkValidity()) { es.textContent = 'Manca qualcosa: scrivi nome, oggetto e messaggio, oppure chiama il 340 994 2980.'; f.reportValidity(); return; }
      var d = new FormData(f);
      location.href = 'mailto:info@luogoraro.com?subject=' + encodeURIComponent(d.get('oggetto')) + '&body=' + encodeURIComponent(d.get('messaggio') + '\n\n' + d.get('nome'));
      es.textContent = 'Si è aperto il tuo programma di posta: controlla e premi invia.';
    });
  });

  /* menu a tutta pagina */
  run(function () {
    var d = $('[data-menu]'), apri = $('[data-menu-apri]'); if (!d || !apri || !d.showModal) return;
    function chiudi() {
      if (!d.open) return;
      if (calmo()) { d.close(); return; }
      d.classList.add('is-chiude');
      setTimeout(function () { d.classList.remove('is-chiude'); d.close(); }, 280);
    }
    apri.addEventListener('click', function () { d.showModal(); });
    $('[data-menu-chiudi]', d).addEventListener('click', chiudi);
    d.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(); });
    $$('a', d).forEach(function (a) { a.addEventListener('click', function () { if (a.target !== '_blank') { d.classList.remove('is-chiude'); d.close(); } }); });
    d.addEventListener('close', function () { apri.focus(); });
  });

  /* ferma le animazioni */
  run(function () {
    var b = $('[data-calma]'); if (!b) return;
    function stato() { b.setAttribute('aria-pressed', html.classList.contains('calm') ? 'true' : 'false'); b.textContent = html.classList.contains('calm') ? 'Riattiva le animazioni' : 'Ferma le animazioni'; }
    b.addEventListener('click', function () {
      html.classList.toggle('calm');
      try { localStorage.setItem('lr-calma', html.classList.contains('calm') ? '1' : '0'); } catch (e) {}
      stato(); html.dispatchEvent(new Event('lr-calma'));
    });
    stato();
  });
})();
