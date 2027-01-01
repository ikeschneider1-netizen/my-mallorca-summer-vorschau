// Leben: Das Meer hört nicht auf, wenn das Scrollen aufhört. Licht, Buchstaben und Fotos bewegen sich weiter und reagieren auf die Maus.
// 1 Licht je Szene (ein WebGL-Bild, je Szene kopiert) · 2 Buchstaben im Wasser · 3 Farbe unter der Maus · 4 Wörter werden Fenster · 5 das „o“ als Begleiter · 6 kleine Reaktionen
(function () {
  'use strict';
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&](ruhe|still)\b/.test(location.search);
  var $ = function (s, o) { return (o || document).querySelector(s); }, alle = function (s, o) { return [].slice.call((o || document).querySelectorAll(s)); };
  var maus = matchMedia('(hover: hover) and (pointer: fine)').matches, breit = matchMedia('(min-width: 900px)').matches, wurzel = document.documentElement; if (ruhig && !breit) return; if (!ruhig) wurzel.classList.add('lebt-alles');
  var M = { x: innerWidth / 2, y: innerHeight / 2, da: 0, s: 0 }, zeit = 0, takte = [], B = '/my-mallorca-summer-vorschau/probe/bilder/', K = function () { return Math.min(innerWidth / 1440, innerHeight / 900); };
  addEventListener('pointermove', function (e) { M.x = e.clientX; M.y = e.clientY; M.da = 1; }, { passive: true }); document.addEventListener('pointerleave', function () { M.da = 0; }); addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') M.da = 0; }); addEventListener('pointercancel', function () { M.da = 0; });

  /* ---- 1 Licht: Meer (0), Wasserlicht auf der Wand (1) ---- */
  var FS = 'precision highp float;uniform vec2 R,S,M;uniform vec3 C;uniform vec4 Q,W;uniform float T,H,N,E,A,D,Z,L,G,P;uniform vec4 B[3];uniform sampler2D X;' +
    'float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(X,(i+f+.5)/256.).r;}float ru(vec4 q,vec2 u){vec2 d=max(abs(u-q.xy)-q.zw,0.)*vec2(A,1.);return q.z>0.?exp(-dot(d,d)*260.):0.;}float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}' +
    // Eine Lichtbahn: B = Richtung (0 = senkrecht, minus = nach links), Breite, Stärke, eigene Nummer. Schnurgerade, rechts schärfer als links, innen fein gestreift; y = Weg vom oberen Rand (0) bis zum Horizont (1), dort wird die Zeichnung weicher. Ein Wolkenschleier ändert langsam nur die Helligkeit
    'float st(vec4 b,float o,float y){float k=(o-b.x)/b.y;k*=k>0.?1.9:.8;float e=exp(-k*k);if(e<.006)return 0.;float f=n(vec2(o*27.+b.w,b.w+T*.03))*.56+n(vec2(o*63.+b.w*3.,b.w-T*.04))*.32+n(vec2(o*150.+b.w,b.w*5.))*.12;f=mix(smoothstep(.2,.8,f),.5,.32+.3*y);return e*b.z*(.3+1.25*f)*(.7+.3*n(vec2(T*.09+b.w,b.w*1.7)));}' +
    'void main(){vec2 u=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y),p=vec2((u.x-.5)*A,u.y);vec2 m=vec2((M.x-.5)*A,M.y),s=vec2((S.x-.5)*A,S.y);float a=0.;vec3 c=C;float dm=length((p-m)*vec2(1.,.8));' +
    // Netz aus Licht, wie es Wasser an eine Wand wirft
    'if(D>.5){vec2 q=p*3.1*Z+vec2(T*.05,-T*.035);q+=vec2(n(q*1.1+T*.11),n(q*1.1+9.-T*.09))*1.35;q+=(p-m)*exp(-dm*5.)*E*1.6;float x=1.-abs(2.*n(q*1.35+T*.07)-1.),y=1.-abs(2.*n(q*1.9-T*.08+31.)-1.);float k=pow(x,7.)*.62+pow(y,9.)*.5+pow(x*y,5.)*.7;float f=smoothstep(1.5,.1,length(p-vec2(A*.36,-.1)));a=k*(.24+.76*f+exp(-dm*3.4)*E*.75);a+=exp(-dm*4.2)*E*.16;}' +
    'else if(G>0.){float d=(u.y-H)/max(1.-H,.01);' +
    // Wasser: Der Glanz liegt fest unter der Sonne, am Horizont schmal, vorn breiter, in kurze Glanzlichter zerlegt. Er folgt weder der Maus noch dem Buchstaben
    'if(d>0.){float z=1./(d+.10);vec2 q=vec2(p.x*z*1.7,z*8.);float w=n(q*vec2(1.6,1.)+vec2(T*.16,T*.5))*.5+n(q*vec2(3.3,2.1)+vec2(-T*.2,T*.75)+17.)*.5,b=exp(-pow((p.x-s.x)/(.06+d*.36),2.));a=smoothstep(.64-.17*b,.80,w)*(.04+b*.96)*smoothstep(0.,.03,d)*(1.-.3*d);a+=b*.07*(1.-d);' +
    // Wo die Bahnen auf das Meer treffen, glitzert es am Horizont mit
    'if(d<.75){float o=atan(p.x-s.x,H-s.y),l=st(B[0],o,1.)+st(B[1],o,1.)+st(B[2],o,1.);a+=l*exp(-d*6.)*(.14+1.05*smoothstep(.48,.76,w))*smoothstep(0.,.02,d)*(1.-smoothstep(.5,.75,d));}}' +
    // Himmel: wenige breite Bahnen aus einem Punkt weit außerhalb des Bildes. Sie laufen bis zum Meer durch, werden stetig zarter und enden im hellen Dunst über dem Horizont
    'else{vec2 g=p-s;float r=length(g),o=atan(g.x,g.y),y=clamp(u.y/H,0.,1.),b=st(B[0],o,y)+st(B[1],o,y)+st(B[2],o,y);b+=.13*exp(-pow((o+.4)/.36,2.));b*=(1.-.44*y)*(1.-.4*smoothstep(.86,1.,y))*(.72+.28*smoothstep(-.02,.14,u.y+.1*n(vec2(p.x*3.,T*.03))));a=b+b*exp(-pow((1.-y)/.09,2.))*.35+exp(-r*2.)*.27*(.82+.18*n(vec2(p.x*2.2-T*.03,p.y*6.+3.)))*(1.-smoothstep(H*.5,H,u.y)*.5);}a+=(h(gl_FragCoord.xy*.013)-.5)*.012;a*=G;}' +
    'else{if(u.y>H){float d=(u.y-H)/max(1.-H,.01),z=1./(d+.055);vec2 q=vec2(p.x*z*2.1,z*5.5);float w1=n(q*vec2(1.6,1.)+vec2(T*.32,T*1.05)),w2=n(q*vec2(3.1,2.3)+vec2(-T*.41,T*1.5)+17.),w=w1*.55+w2*.55;' +
    'float bahn=exp(-pow((p.x-s.x)/(.10+d*.42),2.)),hand=exp(-pow((p.x-m.x)/(.07+abs(u.y-m.y)*.35+.07),2.))*exp(-pow((u.y-max(m.y,H+.04))/.24,2.))*E;bahn*=L;float r=.13+bahn*.95+hand*1.25;' +
    'a=smoothstep(.70-.20*min(r,1.),.86,w)*r*smoothstep(0.,.035,d);a+=smoothstep(.83,.90,w2)*smoothstep(.45,.8,n(q*7.+T*2.))*(.2+r)*1.1;a+=(bahn*.05+hand*.10)*(1.-d*.6);}' +
    'else{vec2 g=p-s;float r=length(g);vec2 w=g/max(r,.001);float e=n(w*3.4+T*.05+20.)*n(w*7.6-T*.07+40.)*1.9;a=e*exp(-r*1.5)*.34*P*L;a+=exp(-r*(5.+.5*sin(T*.8)*max(P,N)))*.10*L;a+=exp(-dm*4.)*E*.13;' +
    'if(N>0.){vec2 q=p*26.,i=floor(q),f=fract(q)-.5;float k=h(i);if(k>.80){vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7;float b=.35+.65*pow(.5+.5*sin(T*(.7+2.2*h(i+5.))+k*40.),2.);a+=N*b*smoothstep(.055*(.5+h(i+1.)),0.,length(f-o))*1.2*smoothstep(H,H-.16,u.y);}' +
    'float t=mod(T,8.5),e=floor(T/8.5);if(t<1.1){vec2 v=normalize(vec2(-1.,.36)),b=vec2(A*(.12+.34*h(vec2(e,1.))),.05+.16*h(vec2(e,2.)))+v*t*.95,l=p-b;float x=dot(l,-v),y=abs(dot(l,vec2(v.y,-v.x)));a+=N*smoothstep(.0028,0.,y)*step(0.,x)*exp(-x*7.)*sin(t/1.1*3.1416)*1.4;}}}}' +
    'a*=1.-.9*max(ru(Q,u),ru(W,u));a=clamp(a,0.,.95);gl_FragColor=vec4(c*a,a);}';
  var licht = (function () {
    var g = document.createElement('canvas'), gl = g.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var d = new Uint8Array(65536), r = 7; for (var i = 0; i < d.length; i++) { r = (r * 16807) % 2147483647; d[i] = r % 256; } gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var o = {}, u = function (n) { return n in o ? o[n] : o[n] = gl.getUniformLocation(pr, n); };
    return function (s) { var c = s.c, w = c.width, h = c.height; if (g.width !== w || g.height !== h) { g.width = w; g.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u('R'), w, h); gl.uniform1f(u('A'), w / h); gl.uniform1f(u('T'), zeit + s.v); gl.uniform1f(u('H'), s.hy === undefined ? 2 : s.hy); gl.uniform2f(u('S'), s.sx, s.sy); gl.uniform3f(u('C'), s.f[0], s.f[1], s.f[2]); gl.uniform1f(u('N'), s.n || 0); gl.uniform1f(u('D'), s.wand ? 1 : 0); gl.uniform1f(u('L'), s.still ? 0 : 1); gl.uniform1f(u('G'), s.bahnen ? 1 : 0); gl.uniform1f(u('P'), s.stern ? 1 : 0); if (s.bahnen) gl.uniform4fv(u('B'), s.bahnen); gl.uniform1f(u('Z'), breit ? 1 : .55);
      [['Q', 0], ['W', 1]].forEach(function (q) { var r = s.r[q[1]] || [0, 0, 0, 0]; gl.uniform4f(u(q[0]), r[0], r[1], r[2], r[3]); }); gl.uniform2f(u('M'), s.mx, s.my); gl.uniform1f(u('E'), M.s); gl.drawArrays(gl.TRIANGLES, 0, 3); s.x.clearRect(0, 0, w, h); s.x.drawImage(g, 0, 0); };
  })();
  var warm = [1, .93, .68], weiss = [1, .985, .9], mond = [.86, .93, 1];
  // hz: Horizont als Anteil der Höhe oder Funktion, sx/sy: Lichtquelle
  var kuerz = function (n) { return function (h) { return .5 + n * K() / h; }; }, szenen = [];
  var szene = function (el, o) { if (!el || !licht) return; var c = document.createElement('canvas'); c.className = 'lb-licht'; c.setAttribute('aria-hidden', 'true'); if (o.vor) o.vor.before(c); else if (o.in) o.in.appendChild(c); else el.prepend(c); if (o.kraft) c.style.opacity = o.kraft; var s = Object.assign({ el: el, c: c, x: c.getContext('2d'), sx: .5, sy: .2, f: warm, v: szenen.length * 13, mx: .5, my: .5, r: [] }, o); szenen.push(s); return s; };
  window.Leben = { szene: szene, M: M, warm: warm, weiss: weiss, mond: mond, kuerz: kuerz, takte: takte };
  var sd = function (n) { return $('.sz.s-' + n); };
  // Saison und Bonus: Die Sonne steht rechts über dem Bild (sy < 0). Jedes Kapitel hat eigene Bahnen: Richtung, Breite, Stärke, Nummer
  var sonnig = function () { szene(sd('wann'), { hz: .525, sx: .88, sy: -.42, bahnen: [-.165, .1, .7, 3, -.43, .14, .6, 11, -.74, .1, .4, 23], f: [1, .9, .62], ruhe: ['.wn-tx'], vor: $('.s-wann .fl') }); szene(sd('bonus'), { hz: .525, sx: .97, sy: -.55, bahnen: [-.3, .115, .34, 31, -.62, .14, .24, 47, 0, 1, 0, 0], ruhe: ['.bo-t'] }); };
  var mass = function () { szenen.forEach(function (s) { var w = s.el.clientWidth, h = s.el.clientHeight; if (!w || !h) return; var f = (breit ? .6 : .8) * Math.min(1, 1920 / w); f = Math.min(f, Math.sqrt(900000 / (w * h))); s.w = w; s.h = h; var cw = Math.max(2, Math.round(w * f)), ch = Math.max(2, Math.round(h * f)); if (s.c.width !== cw || s.c.height !== ch) { s.c.width = cw; s.c.height = ch; } if (s.ruhe && breit) { var a = s.el.getBoundingClientRect(); s.r = s.ruhe.map(function (q) { var x = 0, y = 0, n = $(q, s.el), e = n; if (!n) return null; while (e && e !== s.el) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [(x + n.offsetWidth / 2) / w, (y + n.offsetHeight / 2) / h, n.offsetWidth / 2 / w, n.offsetHeight / 2 / h]; }).filter(Boolean); } s.hy = typeof s.hz === 'function' ? s.hz(h) : s.hz; }); };
  if (ruhig) { if (!$('.sz-weg') || !licht) return; zeit = 40; sonnig(); szenen.forEach(function (s) { s.c.classList.add('steht'); }); var steh = function () { mass(); szenen.forEach(function (s) { if (s.w) licht(s); }); }; steh(); addEventListener('resize', steh); addEventListener('load', steh); return; }   // reduzierte Bewegung: ein fertiges Standbild
  if ($('.sz-weg')) {
    szene(sd('satz'), { wand: 1, f: [1, .98, .84], kraft: .8 }); szene(sd('geld'), { wand: 1, f: [1, .98, .84], kraft: .8 }); szene(sd('wo'), { wand: 1, f: [1, 1, .97], kraft: .75 }); szene(sd('haus'), { wand: 1, f: [.62, .9, 1], kraft: .3, ruhe: ['.ha-1', '.ha-2'] });
    if (breit) { szene(sd('job'), { hz: .522, sx: .31, sy: .14, stern: 1, ruhe: ['.jo-was', '.jo-intro'] }); sonnig(); szene(sd('los'), { hz: .522, still: 1, f: [.74, .9, 1], ruhe: ['.lo-t', '.lo-4'] });   // Schluss: ruhiges Wasser ohne Sonne, darum still = keine Strahlen, kein Lichtweg
     
      szene(sd('ort'), { wand: 1, f: [.62, .9, 1], kraft: .5 }); szene(sd('galerie'), { hz: kuerz(178), sx: .3, sy: .2, f: weiss, in: $('.gl-ort') }); szene(sd('fragen'), { hz: kuerz(262), sx: .13, sy: .5, n: 1, f: [1, .95, .8], ruhe: ['.fq-wa'], in: $('.fq-ort') }); szene(sd('ablauf'), { hz: kuerz(-114.5), sx: .4, sy: .22, f: weiss, ruhe: ['.ab-liste'], in: $('.ab-wand') }); }
    else { szene(sd('fragen'), { hz: .42, sx: .22, sy: .2, n: 1, f: [1, .95, .8], in: $('.fq-ort') }); szene(sd('los'), { hz: .522, still: 1, f: [.74, .9, 1] });
      // Finalpass: Auch am Handy fällt bei Saison und Bonus Licht von rechts oben außerhalb des Bildes ein. Gleiche Machart wie am Computer, für das Hochformat steiler gestellt
      szene(sd('wann'), { hz: .56, sx: 1.25, sy: -.5, bahnen: [-.3, .05, .95, 3, -.5, .07, .8, 11, -.68, .05, .5, 23], f: [1, .9, .62], vor: $('.s-wann .fl') }); szene(sd('bonus'), { hz: .56, sx: 1.3, sy: -.55, bahnen: [-.36, .055, .5, 31, -.58, .07, .36, 47, 0, 1, 0, 0] }); }
  }
  if ($('.fs-wasser')) {
    szene($('.fs-wasser'), { hz: -.02, sx: .413, sy: 0, ruhe: ['.fs-kurz', '.fs-nav'], vor: $('.fs-wasser .fs-fl') });
  }

  /* ---- 2 Dünung: Unter der Maus hebt sich ein Wort weich wie eine Welle. Keine Drehung, keine Farbe ---- */
  var bst = [], teile = function (sel, auf) { alle(sel).forEach(function (e) { var t = e.textContent.trim(); if (!t || e.children.length) return; if (t.length > 1 && !e.closest('[aria-label],[aria-hidden]')) { var l = document.createElement('span'); l.className = 'sr'; l.textContent = t; e.before(l); e.setAttribute('aria-hidden', 'true'); } e.textContent = ''; e.classList.add('lb-wort');
      var wort = null; t.split('').forEach(function (z) { if (/\s/.test(z)) { e.appendChild(document.createTextNode(' ')); wort = null; return; } if (!wort) { wort = document.createElement('span'); wort.className = 'lb-g'; e.appendChild(wort); } var s = document.createElement('span'); s.className = 'lb-b'; s.textContent = z; wort.appendChild(s); bst.push({ e: s, w: e, sz: e.closest('.sz, .bw-buehne'), i: bst.length, auf: auf || 0, y: 0, r: 0, n: 0, vy: 0, vr: 0 }); }); }); };
  teile('.jo-j, .jo-b, .bo-b, .bo-n, .lo-2, .lo-3', 1); teile('.wo-w, .wo-1, .wo-3, .wn-april, .ge-3, .ge-e, .gl-2, .gl-3, .fq-2, .ab-s, .ab-2, .ha-18, .al-5, .bw-gross', 0); teile('.na-2', 0);
  var schwimme = function (d) { var k = K(), f = Math.min(2, d / 16.7), sicht = new Map();
    bst.forEach(function (b) { var o = sicht.get(b.w); if (o === undefined) { if (!b.w.isConnected || !sichtbar(b.sz)) o = null; else { var r = b.w.getBoundingClientRect(); o = r.width && r.bottom > 0 && r.top < innerHeight ? r : null; } sicht.set(b.w, o); } if (!o) return;
      var zy = b.auf ? Math.sin(zeit * .6 + b.i * .55) * 3.5 * k : 0;
      if (maus && M.s > .02) { var dx = M.x - (o.left + b.e.offsetLeft + b.e.offsetWidth / 2), dy = (M.y - o.top - o.height / 2) * .7, w = Math.max(320 * k, b.e.offsetWidth * 1.7); zy -= Math.exp(-(dx * dx + dy * dy) / (w * w)) * M.s * 13 * k; }
      b.y += (zy - b.y) * Math.min(1, .055 * f); b.e.style.transform = 'translate3d(0,' + b.y.toFixed(2) + 'px,0)'; }); };
  window.Leben.teile = teile; window.Leben.tief = function (f, m) { tief(f, m); };
  // Eine Szene ist sichtbar, wenn sie im Bild ist und die nächste sie noch nicht ganz verdeckt
  var liste = alle('.sz'), sichtig = new Map(), sichtbar = function (el) { if (!el) return true; if (sichtig.has(el)) return sichtig.get(el); var r = el.getBoundingClientRect(), n = liste[liste.indexOf(el) + 1], ok = r.bottom > 0 && r.top < innerHeight && r.width > 0; if (ok && window.Fluss) ok = window.Fluss.sichtbar(el); else if (ok && n && liste.indexOf(el) >= 0 && r.top <= 0 && getComputedStyle(n).position === 'sticky') { ok = n.getBoundingClientRect().top > 1 || n.matches('.s-nacht, .s-los'); } if (ok && el.matches('.s-satz') && $('.o-fliegt:not(.o-voll)')) ok = false; sichtig.set(el, ok); return ok; };

  /* ---- 3 Fotos: atmen, wechseln, und die Maus bringt die Farbe zurück ---- */
  // Farbfoto je Schwarzweißfoto und wo der Ausschnitt darin liegt: Breite, Mitte x, Mitte y (Anteile). So liegt die Farbe deckungsgleich, nichts springt
  var farbig = { 'job-was': ['gl-11', .82, .5, .5], 'job-wo': ['gl-05', .82, .5, .529], 'job-verdienst': ['gl-10', .86, .522, .515], 'job-voraus': ['gl-12', .86, .565, .515], 'job-unterkunft': ['gl-13', .82, .5, .5], 'job-zeiten': ['gl-08', .8, .52, .5], 'vt-bonus': ['gl-03', .5, .4, .535] };
  var fertig = {}, hol = function (n) { return fertig[n] || (fertig[n] = (function () { var b = new Image(); b.src = B + n + '.webp'; return b.decode().then(function () { return b; }); })()); };
  var linse = function (f) { var i = $('img', f); if (!i) return; var name = (/([\w-]+)\.webp/.exec(i.getAttribute('src')) || [])[1]; f.classList.add('lb-foto'); if ((!maus && breit) || !farbig[name]) return;
    var h = document.createElement('span'), c = new Image(), nr = 0; h.className = 'lb-farbe'; h.setAttribute('aria-hidden', 'true'); c.alt = ''; h.appendChild(c); i.after(h); f._name = name;
    var ort = function (e) { var r = f.getBoundingClientRect(); h.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); h.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); };
    var lege = function (d) { var w = h.offsetWidth, hh = h.offsetHeight, s = Math.max(w, hh * (i.naturalWidth / i.naturalHeight || .6176)) / d[1], hs = s * 741 / 520; c.style.cssText = 'left:' + (w / 2 - d[2] * s).toFixed(1) + 'px;top:' + (hh / 2 - d[3] * hs).toFixed(1) + 'px;width:' + s.toFixed(1) + 'px;height:' + hs.toFixed(1) + 'px'; };
    if (window.IntersectionObserver) new IntersectionObserver(function (es, io) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); hol(farbig[f._name][0] + (breit ? '' : '-klein')).catch(function () {}); } }, { rootMargin: '60%' }).observe(f);
    var an = function (e) { var d = farbig[f._name], ich = ++nr; f._halt = true; if (!d) return; if (!h.classList.contains('an')) { if (e && e.clientX !== undefined) ort(e); else { h.style.setProperty('--x', '50%'); h.style.setProperty('--y', '42%'); } } hol(d[0] + (breit ? '' : '-klein')).then(function (b) { if (ich !== nr) return; c.src = b.src; lege(d); return c.decode().then(function () { if (ich === nr) h.classList.add('an'); }); }).catch(function () {}); }, aus = function () { nr++; h.classList.remove('an'); f._halt = false; };
    if (maus) { f.addEventListener('pointerenter', an); f.addEventListener('pointerleave', aus); }
    // Finalpass: In der Handyfassung kommt die Farbe von selbst (Touch-Geräte mit breitem Fenster bleiben wie bisher). Steht das Fenster in der Lesezone, werden die Menschen darin farbig, verlässt es sie, wird es wieder Druck. So hat auch das Handy die Idee der Seite: Im „o“ ist man nah dran
    else if (!breit && window.IntersectionObserver) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) an(); else aus(); }); }, { rootMargin: '-16% 0px -30% 0px', threshold: .6 }).observe(f); };
  alle('.jo-o, .wo-o, .ge-n, .bo-o').forEach(linse);
  // Tiefe: Das Foto liegt hinter dem Fenster und bleibt bei Maus und Scrollen etwas zurück
  var tief = function (f, m) { var x = 0, y = 0, sz = f.closest('.sz, .bw-buehne'); takte.push(function (d) { if (!sichtbar(sz)) return; var r = f.getBoundingClientRect(), a = 1 - Math.exp(-d / 240), zx = maus ? M.s * (r.left + r.width / 2 - M.x) / innerWidth * m : 0, zy = (maus ? M.s * (r.top + r.height / 2 - M.y) / innerHeight * m : 0) - Math.max(-1, Math.min(1, (r.top + r.height / 2) / innerHeight - .5)) * m * .7; x += (zx - x) * a; y += (zy - y) * a; f.style.setProperty('--tx', x.toFixed(2) + '%'); f.style.setProperty('--ty', y.toFixed(2) + '%'); }); };
  alle('.jo-o, .wo-o, .ge-n').forEach(function (f) { f.classList.add('lb-tief'); tief(f, 7); });
  // Das nächste Foto deckt das vorige in einer knappen halben Sekunde von unten auf. Es gibt nie zwei Gesichter übereinander. Unter der Maus bleibt das Bild stehen
  var reihe = function (f, namen, takt) { if (!f) return; var i = 0, geladen = false, vorn = $('img', f), laeuft = false; setInterval(function () { if (document.hidden || laeuft || f._halt || !sichtbar(f.closest('.sz'))) return; if (!geladen) { geladen = true; namen.forEach(function (n) { hol(n).catch(function () {}); }); return; } var n = namen[(i + 1) % namen.length]; laeuft = true;
      hol(n).then(function (b) { var neu = new Image(); neu.alt = ''; neu.className = 'lb-neu'; neu.src = b.src; return neu.decode().then(function () { if (f._halt) { laeuft = false; return; } i = (i + 1) % namen.length; vorn.after(neu); void neu.offsetWidth; neu.classList.add('auf'); f._name = n; if ((maus || !breit) && farbig[n]) hol(farbig[n][0] + (breit ? '' : '-klein')).catch(function () {}); setTimeout(function () { vorn.remove(); vorn = neu; laeuft = false; }, 560); }); }).catch(function () { laeuft = false; }); }, takt); };
  reihe($('.jo-o'), ['job-was', 'job-verdienst', 'job-zeiten', 'job-voraus', 'job-unterkunft'], 5000);
  // Verdienst: Die beiden Nullen zeigen nacheinander die nächsten Fotos
  reihe($('.ge-n1'), ['job-verdienst', 'job-was', 'job-zeiten'], 5600); setTimeout(function () { reihe($('.ge-n2'), ['job-voraus', 'job-unterkunft', 'job-wo'], 5600); }, 2800);

  /* ---- 4 Satz: Die harten Wörter sind Fenster ---- */
  (function () { var sa = $('.sa'); if (!sa || !breit) return; var w = alle('.sa b'), bild = ['gl-11', 'gl-08', 'gl-07', 'gl-05', 'gl-02'], f = document.createElement('span'), im = [], jetzt = -1, x = 0, y = 0, zx = 0, zy = 0, hand = false, n = -1, sz = sa.closest('.sz'); f.className = 'lb-fenster'; f.setAttribute('aria-hidden', 'true');
    w.forEach(function (b, i) { b.classList.add('lb-wink'); var g = new Image(); g.alt = ''; g.loading = 'lazy'; g.src = B + bild[i % bild.length] + '-blau.webp'; f.appendChild(g); im.push(g); if (maus) { b.addEventListener('pointerenter', function () { hand = true; zeig(i); }); b.addEventListener('pointerleave', function () { hand = false; zeig(-1); }); } }); $('.fl', sz).appendChild(f);
    var zeig = function (i) { if (i === jetzt) return; jetzt = i; f.classList.toggle('an', i >= 0); im.forEach(function (g, k) { if (i >= 0) g.classList.toggle('an', k === i); }); w.forEach(function (b, k) { b.classList.toggle('an', k === i); }); if (i >= 0) { ziel(); if (!f._da) { x = zx; y = zy; } f._da = true; } else f._da = false; };
    var ziel = function () { var r = w[jetzt].getBoundingClientRect(), z = f.parentNode.getBoundingClientRect(), k = K(); zx = (hand ? M.x : r.right) - z.left + 150 * k; zy = (hand ? M.y : r.top + r.height / 2) - z.top; zx = Math.min(zx, z.width - 150 * k); };
    // Ohne Maus leuchten die Wörter der Reihe nach auf: Das Foto liegt dann in den Buchstaben und verdeckt nichts
    w.forEach(function (b, i) { b.style.setProperty('--foto', 'url(' + B + bild[i % bild.length] + '-blau.webp)'); });
    setInterval(function () { var los = !hand && !document.hidden && sichtbar(sz) && Math.abs(sz.getBoundingClientRect().top) < 5; n = los ? (n + 1) % (w.length + 1) : -1; w.forEach(function (b, k) { b.classList.toggle('foto', k === n); }); }, 2300);
    takte.push(function (d) { if (jetzt < 0) return; ziel(); var a = 1 - Math.exp(-d / 130), dx = (zx - x) * a; x += dx; y += (zy - y) * a; f.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px'; f.style.rotate = Math.max(-3, Math.min(3, dx * .2)).toFixed(2) + 'deg'; }); })();

  /* ---- 5 Das „o“ begleitet die Maus ---- */
  if (maus) (function () { var o = document.createElement('i'), x = M.x, y = M.y, an = 0; o.className = 'lb-o weg'; o.setAttribute('aria-hidden', 'true'); document.body.appendChild(o);
    var art = 'weg'; document.addEventListener('pointerover', function (e) { var t = e.target; if (!t.closest) return; var n = t.closest('.lb-foto, .lb-wink') ? '' : 'weg';   // nur dort, wo ein Foto auf die Maus antwortet. Sonst gilt allein der normale Zeiger
      if (n !== art) { if (art) o.classList.remove(art); if (n) o.classList.add(n); art = n; } });
    addEventListener('pointerdown', function () { o.classList.add('druck'); }); addEventListener('pointerup', function () { o.classList.remove('druck'); });
    takte.push(function (d) { var a = 1 - Math.exp(-d / 85), dx = (M.x - x) * a, dy = (M.y - y) * a; x += dx; y += dy; an += ((M.da ? 1 : 0) - an) * .15;
      o.style.opacity = an.toFixed(2); o.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; }); })();

  /* ---- 6 Kleine Reaktionen ---- */
  // Knöpfe ziehen sich zur Maus
  if (maus) alle('.los, .lo-o, .menue-knopf').forEach(function (b) { var t = b.querySelector('span'); b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.setProperty('--gx', (50 + x * 100).toFixed(1) + '%'); b.style.setProperty('--gy', (50 + y * 100).toFixed(1) + '%'); if (t && b.matches('.los')) t.style.translate = (x * 12).toFixed(1) + 'px ' + (y * 8).toFixed(1) + 'px'; }); b.addEventListener('pointerleave', function () { if (t) t.style.translate = ''; }); });
  // Bändchen: Der Schriftzug läuft immer, beim Scrollen schneller
  (function () { var t = $('.bo-o textPath'), sz = $('.s-bonus'); if (!t) return; var o = 0, ly = scrollY; takte.push(function (d) { var y = scrollY, v = Math.min(60, Math.abs(y - ly)); ly = y; if (!sichtbar(sz)) return; o = (o + d * .026 + v * .5) % 363.75; t.setAttribute('startOffset', o.toFixed(1)); }); })();
  // Startbild: Die Gruppe steht vor dem Himmel
  if (maus && breit && $('.pp-team')) (function () { var t = $('.pp-team'), x = 0, y = 0; takte.push(function (d) { if (scrollY > innerHeight || !$('.pp').dataset.fertig) return; var a = 1 - Math.exp(-d / 260), zx = M.s * (.5 - M.x / innerWidth) * 16, zy = M.s * (.5 - M.y / innerHeight) * 6; x += (zx - x) * a; y += (zy - y) * a; t.style.translate = x.toFixed(2) + 'px ' + Math.max(-3, y).toFixed(2) + 'px'; }); })();
  // Spiegelung der großen Buchstaben im Wasser
  if (breit) [['.s-job', '.jo-j, .jo-o, .jo-b', .20], ['.s-bonus', '.bo-b, .bo-o, .bo-n', .22], ['.s-los', '.lo-2, .lo-o, .lo-3', .26]].forEach(function (a) { var sz = $(a[0]), fl = sz && $('.fl', sz); if (!fl) return; var c = document.createElement('canvas'), x = c.getContext('2d'), q = document.createElement('canvas'), k, H, b, oben; c.className = 'lb-spiegel'; c.setAttribute('aria-hidden', 'true'); fl.before(c);
    var bau = function () { k = K(); var W = fl.offsetWidth; H = Math.round(170 * k); c.width = q.width = W; c.height = q.height = H; var y = q.getContext('2d'), g = []; oben = 0;
      alle(a[1], fl).forEach(function (e) { var s = getComputedStyle(e), f = parseFloat(s.fontSize); if (e.matches('b')) { y.font = '400 ' + f + 'px Anton'; var m = y.measureText('H'), l = (e.offsetHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent; oben = Math.max(oben, e.offsetTop + l); g.push([e, f, e.offsetTop + l]); } else g.push([e]); });
      y.setTransform(1, 0, 0, -1, 0, 0); g.forEach(function (n) { var e = n[0]; if (n[1]) { y.font = '400 ' + n[1] + 'px Anton'; y.fillStyle = '#fffaf0'; y.fillText(e.textContent.toUpperCase(), e.offsetLeft, n[2] - oben); } else { y.strokeStyle = '#ffd257'; y.lineWidth = 15 * k; y.beginPath(); y.ellipse(e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2 - oben - Math.max(0, e.offsetTop + e.offsetHeight - oben), e.offsetWidth / 2 - 8 * k, e.offsetHeight / 2 - 8 * k, 0, 0, 7); y.stroke(); } });
      c.style.left = fl.offsetLeft + 'px'; c.style.top = fl.offsetTop + oben + 4 * k + 'px'; };
    document.fonts.ready.then(bau); addEventListener('resize', bau);
    takte.push(function () { if (!H || !sichtbar(sz)) return; var r = sz.getBoundingClientRect().top / innerHeight, da = window.Fluss ? Math.max(0, (window.Fluss.p(sz) - .7) / .3) * (+fl.style.opacity || 1) : Math.max(0, 1 - Math.max(0, r) / .22); if (sz.matches('.s-los') && $('.lo-team')) da *= 1 - Math.min(1, +getComputedStyle($('.lo-team')).opacity); c.style.opacity = (da * a[2]).toFixed(3); if (da < .02) return; x.clearRect(0, 0, c.width, H); for (var y = 0; y < H; y += 3) { var t = y / H; x.globalAlpha = Math.pow(1 - t, 1.5) * (.55 + .45 * Math.sin(y * .9 / k + zeit * 2.2)); x.drawImage(q, 0, y, q.width, 3, (Math.sin(y * .13 / k - zeit * 2.6) * (2 + t * 13) + Math.sin(y * .05 / k + zeit * 1.3) * t * 10) * k, y, q.width, 3); } }); });

  /* ---- Takt ---- */
  mass(); addEventListener('resize', mass); addEventListener('load', mass); if (window.ResizeObserver) { var ro = new ResizeObserver(mass); szenen.forEach(function (s) { ro.observe(s.el); }); }
  // Schwächere Computer: Dauern die Bilder im Schnitt zu lange, läuft das Wasser nur noch mit einem Drittel der Bildrate
  var mittel = 12, traege = false, letzte = 0, bildnr = 0, lauf = function (t) { requestAnimationFrame(lauf); if (document.hidden) return; var d = Math.min(60, t - letzte || 16); letzte = t; zeit += d / 1000; bildnr++; if (bildnr > 90) { mittel += (d - mittel) * .02; if (!traege && mittel > 26) traege = true; else if (traege && mittel < 17) traege = false; } M.s += ((M.da ? 1 : 0) - M.s) * (1 - Math.exp(-d / 260)); sichtig.clear();
    if (wurzel.classList.contains('menue-offen')) { return; }
    // Licht mit halber Bildrate: Wasser wirkt dadurch nicht langsamer, der Rechner bleibt ruhig
    szenen.forEach(function (s, i) { if ((bildnr + i) % 2 || !s.w || !sichtbar(s.el) || (window.Fluss && window.Fluss.verlaesst(s.el))) return; if (traege && (bildnr + i) % 6 > 1) return; var r = s.el.getBoundingClientRect(), x = (M.x - r.left) / r.width, y = (M.y - r.top) / r.height, a = 1 - Math.exp(-d / 90); s.mx += (x - s.mx) * a; s.my += (y - s.my) * a; licht(s); });
    schwimme(d); takte.forEach(function (f) { f(d); }); };
  requestAnimationFrame(lauf);
})();
