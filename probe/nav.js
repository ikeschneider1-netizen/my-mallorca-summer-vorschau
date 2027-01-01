// Navigation: Wann stehen „Menü“ und „Bewerben“ frei im Bild, in welcher Farbe, welches Kapitel ist dran, welches Foto zeigt das „o“.
// Auf und zu, Escape und die Tab-Reihenfolge regelt weiter js/seite.js. Läuft auf allen drei Seiten, „Bewerben“ gibt es nur auf der Startseite.
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, alle = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var kopf = $('#kopf'), knopf = $('.menue-knopf'), los = $('.duo-b'), menue = $('#menue'), navi = $('.nav', kopf), sz = alle('.sz, .fs'), wege = alle('.pp-los .los, .sz .los, .lo-o, .fs-wege li:first-child a'), handy = matchMedia('(max-width: 899.98px)'), start = !!$('.pp');
  if (!kopf || !knopf || !menue) return;

  /* ---- Beschriftung: sichtbares Wort und Name für Hilfstechnik sind immer dasselbe ---- */
  knopf.innerHTML = '<span class="mk" aria-hidden="true"><span class="r mk-m"><b>Menü</b><i>Menü</i></span><i class="mk-z">Schließen</i></span><span class="sr">Menü</span>'; knopf.removeAttribute('aria-label'); knopf.classList.add('neu');
  var name = $('.sr', knopf);
  // Finalpass: „Frage stellen“ im Menü führt in denselben Chat wie „bewerben“, aber ohne den vorgeschriebenen Bewerbungstext
  alle('a[data-frage]', menue).forEach(function (a) { a.setAttribute('href', a.getAttribute('href').split('?')[0]); });
  if (los) los.innerHTML = '<svg aria-hidden="true"><use href="#i-wa"/></svg><span class="r"><b>Bewerben</b><i aria-hidden="true">Bewerben</i></span>';

  var grund = document.createElement('i'); grund.className = 'schleier'; grund.setAttribute('aria-hidden', 'true'); kopf.before(grund);

  /* ---- Wechsel zwischen Handy- und Computerfassung: Beide sind verschieden gebaut, darum einmal frisch laden und an derselben Stelle weitermachen. Formular und Danke bleiben unberührt ---- */
  var fassung = null, stelle = -1;   // stelle: Kapitel vor dem Wechsel, laufend gemerkt
  if (start) (function () {
    fassung = handy.matches; var warte = 0, merke = 'mms-stelle';
    var lage = function () { sz.forEach(function (e) { e.style.position = 'relative'; }); var y = sz.map(function (e) { return e.getBoundingClientRect().top + scrollY; }); sz.forEach(function (e) { e.style.position = ''; }); return y; };
    addEventListener('resize', function () { clearTimeout(warte); warte = setTimeout(function () { if (handy.matches === fassung) return; try { if (stelle >= 0) sessionStorage.setItem(merke, stelle); } catch (e) {} history.scrollRestoration = 'manual'; location.reload(); }, 320); });
    var i = null; try { i = sessionStorage.getItem(merke); sessionStorage.removeItem(merke); } catch (e) {} if (i === null || !sz[+i]) return; history.scrollRestoration = 'manual';
    var versuch = 0, geh = function () { var fertig = handy.matches || matchMedia('(prefers-reduced-motion: reduce)').matches ? window.ScrollTrigger || versuch > 20 : window.Fluss && window.__e8 && $('.hat-uebergang'); if (!fertig && versuch++ < 60) { setTimeout(geh, 80); return; } setTimeout(function () { var y = lage()[+i] + (handy.matches ? -40 : innerHeight * .95), L = window.__e8 && window.__e8.lenis; if (L) { L.resize(); L.scrollTo(y, { immediate: true, force: true }); } else scrollTo({ top: y, behavior: 'instant' }); history.scrollRestoration = 'auto'; }, 120); };
    addEventListener('load', geh);
  })();

  /* ---- Welches Kapitel? ---- */
  var KAP = { 's-satz': 'der-job', 's-job': 'der-job', 's-wo': 'der-job', 's-wann': 'der-job', 's-nacht': 'der-job', 's-geld': 'der-job', 's-bonus': 'vorteile', 's-haus': 'vorteile', 's-ort': 'vorteile', 's-galerie': 'vorteile', 's-fragen': 'faq', 's-ablauf': 'ablauf', 's-allein': 'ablauf', 's-los': 'kontakt', 'fs': 'kontakt' };
  var art = function (s) { return s ? s.className.split(' ').filter(function (n) { return KAP[n]; })[0] || '' : ''; };
  // die letzte Szene, deren Oberkante über y liegt. Am Computer kleben alle früheren darunter weiter
  var bei = function (y) { var t = null; if (!sz.length) return null; if (window.Fluss && !handy.matches) { if (sz[0].getBoundingClientRect().top > y) return null; var fs = sz[sz.length - 1]; return fs.matches('.fs') && fs.getBoundingClientRect().top <= y ? fs : window.Fluss.vorn(); } for (var i = 0; i < sz.length; i++) if (sz[i].getBoundingClientRect().top <= y) t = sz[i]; return t; };
  var hell = function (s) { return !!s && s.dataset.ton === 'tinte'; };

  /* ---- Farbe: Am Bild gemessen. Am Computer kippt sie, sobald das neue Kapitel die Ecke oben rechts erreicht (Anteil der Öffnung) ---- */
  var TON = { 's-satz': [0, 0], 's-job': [1, .79], 's-wo': [0, .5], 's-wann': [1, .5], 's-nacht': [1, .5], 's-geld': [0, .82], 's-bonus': [0, .5], 's-haus': [1, .5], 's-ort': [1, .75], 's-galerie': [1, .5], 's-fragen': [1, .5], 's-ablauf': [0, .9], 's-allein': [0, .5], 's-los': [1, .9], 'fs': [1, 0] };
  var GRUND = { 's-wo': '190 212 219', 's-ablauf': '156 185 191', 's-allein': '152 170 177' };   // heller, aber nicht gelber Himmel: Der ruhige Grund hinter „Menü“ nimmt die Farbe des Kapitels an
  var schriftHell = function (y) {
    if (!start) return true;
    if (window.Fluss && !handy.matches) { if (sz[0].getBoundingClientRect().top > y) return false; for (var i = sz.length - 1; i >= 0; i--) { var a = TON[art(sz[i])]; if (a && (sz[i].matches('.fs') ? sz[i].getBoundingClientRect().top <= y : window.Fluss.p(sz[i]) > a[1])) return !!a[0]; } return false; }
    var s = bei(y); if (!s) return handy.matches && scrollY < innerHeight * .72; var b = s.matches('.s-allein') && $('.al-bild', s); if (b) return b.getBoundingClientRect().bottom < y; return !hell(s);
  };

  /* ---- Vorrang für Inhalte: Liegt Schrift, ein Foto oder ein Bedienelement unter dem Wort, tritt es zurück ---- */
  var SCHRIFT = 'h1, h2, h3, h4, p, b, i, span, a, li, dt, dd, summary, label, legend, button, small, strong, em, mark, abbr, td, th', TUN = 'a[href], button, summary, input, select, textarea, label', merk = new Map();
  var teile = function (s) { var t = merk.get(s); if (!t) { t = [s].concat(alle(SCHRIFT, s)).filter(function (e) { return !e.closest('[hidden]') && [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); }); }).concat(alle('input, select, textarea, .los, .fq-liste summary', s)).concat(alle(handy.matches ? 'img, .na-bild' : '.gl-wand img', s)); merk.set(s, t); } return t; };
  var trifft = function (r, z) { return r.width > 1 && r.height > 1 && r.left < z.r && r.right > z.l && r.top < z.b && r.bottom > z.t; }, da = function (e, bis) { var zu = e.closest('details:not([open])'); if (zu && !e.closest('summary')) return false; for (var o = 1; e && e !== bis; e = e.parentElement) { var s = getComputedStyle(e); if (s.visibility === 'hidden') return false; o *= +s.opacity; } return o > .15; };
  var unter = function (z, wurzeln, nurTun) { return wurzeln.some(function (s) { return s && (nurTun ? alle(TUN + ', h2, h3, .fq-liste p, .fq-wa *, .fehler', s) : teile(s)).some(function (e) { if (!trifft(e.getBoundingClientRect(), z) || !da(e, s)) return false; if (nurTun || e.matches('img, .na-bild, .los, input, select, textarea, summary')) return true; var g = document.createRange(); return [].some.call(e.childNodes, function (n) { if (n.nodeType !== 3 || !n.data.trim()) return false; g.selectNodeContents(n); return [].some.call(g.getClientRects(), function (r) { var h = r.height * .14; return trifft({ left: r.left, right: r.right, top: r.top + h, bottom: r.bottom - h, width: r.width, height: r.height }, z); }); }); }); }); };
  var feld = function (mitBewerben) { var r = $('.mk-m > b', knopf).parentNode.getBoundingClientRect(), y = knopf.offsetTop + knopf.offsetHeight / 2, h = r.height * .42, l = r.left; if (mitBewerben && !handy.matches && los) l = los.offsetLeft + 8; var luft = knopf.classList.contains('da') ? (handy.matches ? 2 : -3) : 4; return { l: l - (handy.matches ? 14 : 6), r: r.right + 6, t: y - h - luft, b: y + h + luft }; };   // steht das Wort schon, darf ein Buchstabe etwas näher kommen, ohne dass es gleich verschwindet
  var belegt = function (z) {
    if (!start) return unter(z, [$('main'), $('.fs')]);
    if (handy.matches || !window.Fluss) { var o = bei(z.t), u = bei(z.b), r = u && u.getBoundingClientRect().top; return (!u && scrollY > innerHeight * .3 && scrollY < innerHeight * .72) || (u && r > z.t - 56 && r < z.b) || unter(z, o === u ? [u || $('.pp-klein')] : [o || $('.pp-klein'), u]); }   // auch die weiche Naht zwischen zwei Kapiteln
    var v = window.Fluss.vorn(), n = sz.indexOf(v), f = sz[sz.length - 1]; return unter(z, [v, window.Fluss.p(v) < 1 ? sz[n - 1] : null, f.matches('.fs') && f.getBoundingClientRect().top < z.b ? f : null]);
  };
  // Erst wenn der Zustand kurz anhält, wird umgeschaltet. So flackert nichts
  var traege = function (rein, raus) { var ist = false, soll = false, seit = 0; return function (w, t) { if (w !== soll) { soll = w; seit = t; } if (soll !== ist && t - seit >= (soll ? rein : raus)) ist = soll; if (soll !== ist) nach(60); return ist; }; };
  var stopp = traege(70, 170), stoppUnten = traege(40, 200);

  /* ---- Zeigen beim bewussten Zurückscrollen: ab 26 px aufwärts da, ab 18 px abwärts weg ---- */
  var auf = false, letzt = scrollY, weg = 0, navUnten = 0, takt = false, uhr = 0, zuletzt = 0;
  var mass = function () { var r = navi && navi.getBoundingClientRect(), l = $('.logo', kopf); navUnten = handy.matches ? 30 : (r ? r.bottom + scrollY : 0); merk.clear(); };
  var nach = function (ms) { clearTimeout(uhr); uhr = setTimeout(spaeter, ms); };
  var pruef = function () {
    takt = false; var t = performance.now(), y = scrollY, d = y - letzt; letzt = y; if (d) { weg = d * weg < 0 ? d : weg + d; if (weg < -26) auf = true; else if (weg > 18) auf = false; }
    var oben = y < navUnten; if (oben && handy.matches) auf = true;
    if (t - zuletzt < 60 && d) { nach(70); return; } zuletzt = t;
    var h = innerHeight, mitte = bei(h * .5), vorne = bei(50), offen = knopf.getAttribute('aria-expanded') === 'true', flug = document.body.matches(':has(.o-fliegt:not(.o-voll))');
    if (handy.matches === fassung) stelle = sz.indexOf(mitte);
    // nie zwei Bewerben-Wege zugleich
    var schon = !los || wege.some(function (w) { var r = w.getBoundingClientRect(), s = w.closest('.sz, .fs'); return r.width > 0 && r.bottom > 10 && r.top < h - 20 && (handy.matches || !s || s === mitte) && !(!s && vorne); }) || (!handy.matches && art(vorne) === 's-nacht' && schriftHell(knopf.offsetTop + 22) && (!window.Fluss || window.Fluss.p(vorne) > .5));   // „Nacht“: dort läge das gelbe Wort auf der hellen Mütze
    var wunsch = auf && !flug && !offen && (handy.matches || !oben), tippt = handy.matches && document.activeElement && document.activeElement.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea'), frei = wunsch && !tippt,   // beim Ausfüllen am Handy gehört der Platz dem Feld
      besetzt = frei && !(handy.matches && oben) && (handy.matches || stopp(belegt(feld(!schon)), t));   // liegt etwas unter dem Wort, bekommt es ruhigen Grund. Am Handy immer, damit beim Scrollen nichts flackert
    knopf.classList.toggle('oben', !handy.matches && oben); knopf.classList.toggle('da', frei); var th = schriftHell(knopf.offsetTop + 22); kopf.classList.toggle('t-hell', th); grund.classList.toggle('da', !!besetzt); grund.classList.toggle('gelb', !th); if (besetzt) grund.style.setProperty('--sg', GRUND[art(vorne)] || '255 210 87');
    if (!los) return;
    var unten = false; if (handy.matches && wunsch && !schon) { var b = { l: innerWidth / 2 - 116, r: innerWidth / 2 + 116, t: los.offsetTop - 6, b: los.offsetTop + los.offsetHeight + 6 }; unten = stoppUnten(unter(b, [bei(b.t), bei(b.b)].filter(function (s, i, a) { return s && a.indexOf(s) === i; }), true), t); }
    los.classList.toggle('da', wunsch && !schon && (handy.matches ? !unten && y > 80 : frei)); kopf.classList.toggle('auf-hell', hell(vorne)); los.classList.toggle('unten-hell', hell(bei(h - 50)));
  };
  var spaeter = function () { if (!takt) { takt = true; requestAnimationFrame(pruef); } };
  addEventListener('scroll', spaeter, { passive: true }); addEventListener('resize', function () { mass(); spaeter(); }, { passive: true }); addEventListener('load', function () { mass(); spaeter(); });
  document.addEventListener('focusin', spaeter); document.addEventListener('focusout', spaeter); document.addEventListener('toggle', function () { nach(30); setTimeout(spaeter, 500); }, true);
  new MutationObserver(spaeter).observe(knopf, { attributes: true, attributeFilter: ['class'] });

  /* ---- Fotos im „o“ ---- */
  var bild = $('.menue-bild'), B = '/my-mallorca-summer-vorschau/probe/bilder/', FOTO = { 'der-job': ['gl-03', '42% 40%'], 'vorteile': ['gl-10', '50% 60%'], 'faq': ['gl-11', '50% 50%'], 'ablauf': ['gl-12', '46% 40%'], 'kontakt': ['sz-team-warm-1024', '50% 50%'] }, ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  var ziele = alle('.menue-liste a'), ziel = function (a) { return a.getAttribute('href').split('#')[1]; }, steht = 'der-job', will = steht, warte = 0, geholt = {}, nrJetzt = 0;
  var hole = function (z) { return geholt[z] || (geholt[z] = (function () { var b = new Image(); b.src = B + FOTO[z][0] + '.webp'; return b.decode(); })()); };
  var setze = function (z) { hole(z).then(function () { if (z !== will || z === steht) return; var b = new Image(), nr = ziele.findIndex(function (a) { return ziel(a) === z; }); b.alt = ''; b.className = 'mb-neu f-' + z; b.src = B + FOTO[z][0] + '.webp'; b.style.setProperty('--weg', nr < nrJetzt ? 'to bottom' : 'to top'); return b.decode().then(function () { if (z !== will || z === steht) return; steht = z; nrJetzt = nr; bild.appendChild(b); void b.offsetWidth; b.classList.add('auf'); setTimeout(function () { while (b.previousElementSibling && b.parentNode) b.previousElementSibling.remove(); }, ruhig.matches ? 0 : 360); }); }).catch(function () { delete geholt[z]; }); };
  var zeige = function (z) { if (!bild || handy.matches || !FOTO[z]) return; will = z; clearTimeout(warte); warte = setTimeout(function () { setze(z); }, 60); };
  // Nach dem Schließen liegt wieder das Teamfoto bereit, unsichtbar getauscht
  var anfang = function () { if (!bild || knopf.getAttribute('aria-expanded') === 'true' || steht === 'der-job') return; clearTimeout(warte); will = steht = 'der-job'; nrJetzt = 0; var b = new Image(); b.alt = ''; b.className = 'f-der-job'; b.src = B + FOTO['der-job'][0] + '.webp'; bild.replaceChildren(b); };
  ziele.forEach(function (a) { a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') zeige(ziel(a)); }); a.addEventListener('focus', function () { if (a.matches(':focus-visible')) zeige(ziel(a)); }); });
  var vorrat = function () { if (bild && !handy.matches) Object.keys(FOTO).forEach(function (z) { hole(z).catch(function () {}); }); };
  knopf.addEventListener('pointerenter', vorrat); knopf.addEventListener('focus', vorrat);

  /* ---- Beim Öffnen: Das Kapitel, in dem man gerade ist, steht schon in der Kursiven ---- */
  new MutationObserver(function () { var offen = knopf.getAttribute('aria-expanded') === 'true'; name.textContent = offen ? 'Schließen' : 'Menü'; kopf.toggleAttribute('data-lenis-prevent', offen); if (!offen) { auf = true; weg = 0; nach(20); setTimeout(anfang, 340); return; } vorrat(); menue.scrollTop = 0; var k = KAP[art(bei(innerHeight * .5))];
    ziele.forEach(function (a) { if (k && a.getAttribute('href') === '#' + k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); spaeter(); }).observe(knopf, { attributes: true, attributeFilter: ['aria-expanded'] });
  mass(); pruef();
})();
