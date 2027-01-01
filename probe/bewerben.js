// Bewerben und Danke. Die Prüfung der Angaben macht weiter js/formular.js, hier geht es nur um das Bild dazu.
(function () {
  'use strict';
  var $ = function (s, o) { return (o || document).querySelector(s); }, G = window.gsap, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || !G, L = window.Leben, form = $('form.bewerbung'), welt = $('.bw-welt'), breit = matchMedia('(min-width: 900px)').matches;
  var K = function () { return Math.min(innerWidth / 1440, innerHeight / 900); };
  var flut = function (el) { var f = document.createElement('i'); f.className = 'bw-flut'; f.setAttribute('aria-hidden', 'true'); document.body.appendChild(f); return f; };
  var oval = function (r, x, y) { return 'ellipse(' + (r * .72).toFixed(1) + 'px ' + r.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)'; }, voll = function () { return Math.hypot(innerWidth, innerHeight) * 1.45; };
  if (G) G.defaults({ ease: 'power4.out' });

  if (form && welt) {
    var Z = { s: 0 }, licht = L && L.szene(welt, { hz: function (h) { return breit ? .66 : 300 / h; }, sx: breit ? .5 : .76, sy: .7, n: 1, f: [1, .94, .74], vor: $('.bw-ueber', welt) });
    var male = function () { welt.style.setProperty('--s', Z.s.toFixed(4)); if (licht) { licht.sx = breit ? .5 - 168 * K() / innerWidth : .78; licht.sy = breit ? .66 + (112 - 304 * Z.s) * K() / innerHeight : (210 + 48 - 122 * Z.s) / innerHeight; licht.n = Math.max(0, 1 - Z.s * 1.5); if (breit) { var w = $('.form-wa'), h = innerHeight; licht.r = [[(w.offsetLeft + w.offsetWidth / 2) / innerWidth, (w.offsetTop + w.offsetHeight / 2) / h, w.offsetWidth / 2 / innerWidth, w.offsetHeight / 2 / h]]; } } };
    var name = $('#vorname'), PFLICHT = ['vorname', 'nachname', 'geburtsdatum', 'email', 'telefon', 'dauer', 'zeitraum', 'foto', 'datenschutz'], ZAHL = ['', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
    var da = function (n) { var f = form.elements[n], w; if (!f) return true; if (n === 'dauer') return !!f.value; if (n === 'datenschutz') return f.checked; if (n === 'foto') return !!(f.files && f.files.length) && f.getAttribute('aria-invalid') !== 'true'; w = f.value.trim(); if (!w) return false; if (n === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(w); if (n === 'telefon') return /^\+\d[\d\s/-]{6,}\d$/.test(w); if (n === 'geburtsdatum') { var d = new Date(w + 'T00:00:00'); return !isNaN(d) && d.getFullYear() > 1900 && new Date(d.getFullYear() + 18, d.getMonth(), d.getDate()) <= new Date(); } return true; };
    // Zeitraum: Nur wer einen Teil der Saison kann, wird danach gefragt. Was schon dasteht, bleibt beim Umschalten erhalten, zählt aber nur, solange es gefragt ist
    var zr = form.elements.zeitraum, zf = zr.closest('.feld'), teil = function () { return form.elements.dauer.value === 'teil'; }, zeit = function () { var an = teil(); if (zf.hidden === !an && zr.disabled === !an) return; zf.hidden = zr.disabled = !an; zr.required = an; if (!an) { zf.classList.remove('ist-fehler'); zr.removeAttribute('aria-invalid'); $('.fehler', zf).hidden = true; } };
    var letzt = '', stand = function (sofort) { zeit(); var noetig = PFLICHT.filter(function (n) { return n !== 'zeitraum' || teil(); }), n = noetig.filter(da).length, rest = noetig.length - n; if (n + '/' + rest === letzt) return; letzt = n + '/' + rest; [].forEach.call(document.querySelectorAll('[data-stand]'), function (e) { e.textContent = rest ? 'Noch ' + ZAHL[rest] + (rest === 1 ? ' Angabe' : ' Angaben') : 'Alles da.'; });
      if (!rest) { var sa = $('.fehler-sammel'); if (sa) sa.hidden = true; }
      // Mit Foto steht die Sonne so hoch, dass man das Gesicht sieht
      var s = n / noetig.length; if (da('foto')) s = Math.max(s, .8); if (ruhig || sofort) { Z.s = s; male(); } else G.to(Z, { s: s, duration: 1.7, ease: 'power3.out', overwrite: true, onUpdate: male }); };
    form.addEventListener('input', function () { stand(); }); form.addEventListener('change', function () { setTimeout(stand, 0); }); addEventListener('resize', male);

    // Der Vorname steht in der Überschrift
    var w1 = $('.bw-1'), w2 = $('.bw-2'), w3 = $('.bw-3'), jetzt = 'dich', uhr = 0;
    var setz = function (el, text, hart) { var neu = document.createElement('span'); if (hart) { neu.textContent = ''; Array.from(text).forEach(function (z) { var s = document.createElement('span'); s.style.display = 'inline-block'; s.style.whiteSpace = 'pre'; s.textContent = z; neu.appendChild(s); }); } else neu.textContent = text; return neu; };
    var tausch = function (el, text, hart) { var alt = el.firstElementChild, neu = setz(el, text, hart); if (ruhig) { el.replaceChildren(neu); if (hart) passt(neu); return; } G.to(hart && alt.children.length ? alt.children : alt, { yPercent: -112, duration: .38, ease: 'power3.in', stagger: hart ? .022 : 0, onComplete: function () { el.replaceChildren(neu); if (hart) passt(neu); G.from(hart ? neu.children : neu, { yPercent: 112, duration: .85, ease: 'expo.out', stagger: hart ? .035 : 0 }); } }); };
    var passt = function (s) { w2.style.setProperty('--passt', 1); var h1 = w2.parentNode, max = breit ? 412 * K() : innerWidth - 40; var p = Math.min(1, max / s.offsetWidth).toFixed(4); w2.style.setProperty('--passt', p); h1.style.setProperty('--tiefer', p); };
    var ruf = function () { var n = name.value.trim().split(/\s+/)[0]; if (n.length > 11) n = n.split('-')[0].slice(0, 14); var wort = n.length > 1 ? n : 'dich'; if (wort === jetzt) return; var hallo = wort !== 'dich', war = jetzt !== 'dich'; jetzt = wort; tausch(w2, wort, true); if (hallo !== war) tausch(w1, hallo ? 'Hallo' : 'Bewirb', false); };
    name.addEventListener('input', function () { clearTimeout(uhr); uhr = setTimeout(ruf, 650); }); name.addEventListener('change', function () { clearTimeout(uhr); ruf(); });

    // Das Foto geht mit der Sonne auf
    var quelle = $('.foto-bild img'), sonne = $('.bw-sonne img'), rahmen = $('.foto-bild'); new MutationObserver(function () { var an = !rahmen.hidden && !rahmen.classList.contains('ohne-vorschau') && quelle.src; if (!an) { sonne.hidden = true; sonne.classList.remove('da'); return; } if (sonne.src !== quelle.src || sonne.hidden) { sonne.classList.remove('da'); sonne.hidden = false; sonne.src = quelle.src; (sonne.decode ? sonne.decode() : Promise.resolve()).then(function () { void sonne.offsetWidth; sonne.classList.add('da'); }).catch(function () { sonne.hidden = true; }); } }).observe(rahmen, { attributes: true, subtree: true, attributeFilter: ['hidden', 'class', 'src'] });

    // Abschicken: Das Licht aus dem Knopf füllt das Bild, auf der Danke-Seite wird es zur Sonne
    window.bwWeiter = function (ziel) { if (ruhig) { location.href = ziel; return; } var r = $('.bw-ab').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, f = flut(), o = { r: r.height * .3 }; try { sessionStorage.setItem('mms-licht', '1'); } catch (e) {} f.style.clipPath = oval(o.r, x, y); G.to(o, { r: voll(), duration: .8, ease: 'power3.inOut', onUpdate: function () { f.style.clipPath = oval(o.r, x, y); }, onComplete: function () { location.href = ziel; } }); };
    addEventListener('pageshow', function (e) { if (e.persisted) [].forEach.call(document.querySelectorAll('.bw-flut'), function (f) { f.remove(); }); letzt = ''; stand(); ruf(); });

    // Himmel und Meer gehen am Ende mit der linken Spalte mit. Sonst liefe der Kleintext über die Sonne
    var bu = $('.bw-buehne'), mitgehen = function () { welt.style.setProperty('--ab', innerWidth < 900 ? '0px' : Math.min(0, bu.getBoundingClientRect().top).toFixed(1) + 'px'); }; addEventListener('scroll', mitgehen, { passive: true }); addEventListener('resize', mitgehen); mitgehen();
    // Unten führt das Abschicken: Kommt der Knopf ins Bild, tritt der WhatsApp-Weg links zurück
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { document.body.classList.toggle('am-ende', e[0].isIntersecting); }).observe($('.absenden'));
    stand(true); if (ruhig) return;
    // Auftritt: erst das Licht, dann die Schrift, dann das Formular
    G.timeline().from('.bw-schein', { opacity: 0, duration: 1.8, ease: 'sine.out' }, 0).from('.bw-buehne h1 > * > span', { yPercent: 115, duration: 1.15, stagger: .09, ease: 'expo.out' }, .12).from('.bw-unter, .bw-stand-gross, .form-wa', { autoAlpha: 0, y: 22, duration: .9, stagger: .08, clearProps: 'transform,opacity,visibility' }, .5).from('.bw-form form > .pflicht-hinweis, .bw-form form > .bw-teil:nth-of-type(1)', { autoAlpha: 0, y: 40, duration: 1, stagger: .09, clearProps: 'transform,opacity,visibility' }, .35);
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); G.to(e.target.children, { autoAlpha: 1, y: 0, duration: .95, stagger: .08, clearProps: 'transform,opacity,visibility' }); }); }, { rootMargin: '0px 0px -12% 0px' }); [].slice.call(form.querySelectorAll('.bw-teil')).slice(1).forEach(function (t) { if (t.getBoundingClientRect().top < innerHeight) return; G.set(t.children, { opacity: 0, y: 34 }); io.observe(t); }); form.addEventListener('focusin', function (e) { var t = e.target.closest('.bw-teil'); if (t) { io.unobserve(t); G.set(t.children, { clearProps: 'transform,opacity,visibility' }); } }); }
    return;
  }

  if ($('.dk-meer')) {
    if (L) L.szene($('.dk-meer'), { hz: -.02, sx: .5 + 232 * K() / innerWidth, sy: 0, f: [1, .94, .74], ruhe: ['.dk-lead', '.dk-weiter'], vor: $('.dk-inhalt') });
    if (ruhig) return; var kommt = false; try { kommt = sessionStorage.getItem('mms-licht') === '1'; sessionStorage.removeItem('mms-licht'); } catch (e) {}
    var so = $('.dk-sonne'), t = G.timeline(), los = 0;
    if (kommt) { var f2 = flut(), r2 = so.getBoundingClientRect(), o2 = { r: voll() }, x2 = r2.left + r2.width / 2, y2 = r2.top + r2.height / 2; t.to(o2, { r: r2.height * .5, duration: 1.15, ease: 'power3.inOut', onUpdate: function () { f2.style.clipPath = oval(o2.r, x2, y2); }, onComplete: function () { f2.remove(); } }, .1); los = .7; }
    else t.from(so, { y: 150 * K(), duration: 1.5, ease: 'power3.out' }, .1);
    t.from('.dk-wort b', { yPercent: 104, duration: 1.2, ease: 'expo.out' }, los + .1).from('.dk-ruf svg', { yPercent: -40, autoAlpha: 0, duration: 1 }, los + .4).from('.dk-an span', { autoAlpha: 0, y: 26, duration: .9, stagger: .08 }, los + .5).from('.dk-spiegel', { opacity: 0, duration: 1.2, ease: 'sine.out' }, los + .5).from('.dk-schein', { opacity: 0, duration: 1.6, ease: 'sine.out' }, los).from('.dk-lead, .dk-weiter h2, .dk-weiter li, .dk-aktion > *', { autoAlpha: 0, y: 24, duration: .85, stagger: .06, clearProps: 'transform,opacity,visibility' }, los + .65);
  }
})();
