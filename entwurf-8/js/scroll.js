// Startbild: Himmel, Meer und Gegenlicht werden gerechnet. Ohne auftritt.js steht hier das fertige Standbild.
// Z: s Tageslicht 0–1, t Zeit fürs Wasser, h Wasserlinie, ax/ay Lichtquelle, g Glut vor Sonnenaufgang, bx Spitze der Wasserspur, bw ihre Stärke (Längen in u, 1440 × 900).
(function () {
  'use strict';
  var w = document.querySelector('.pp'); if (!w || matchMedia('(max-width: 899.98px)').matches) return; // am Handy steht das eigene Plakat (handy.css)
  var q = new URLSearchParams(location.search), P = { c: [1, .82, .52], s: [.012, .055, .105], h: [1, .985, .945], f: '#' + (q.get('farbe') || 'fffaf0') };
  w.style.setProperty('--farbe', P.f); w.dataset.knopf = q.get('knopf') || '2';
  if (q.get('r') === 'schwarz') w.style.setProperty('--r', 'url(#pp-akzent)');
  ['R', 'G', 'B'].forEach(function (k, i) { w.querySelector('.t' + k.toLowerCase()).setAttribute('tableValues', [0, .19, .46, .77, 1].map(function (t) { return (P.s[i] + (P.h[i] - P.s[i]) * t).toFixed(3); }).join(' ')); });
  var KOPF = 'precision highp float;uniform vec2 R,M;uniform float E;uniform vec3 a,b,c,d;uniform sampler2D N;float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/256.).r;}float f(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;k*=.5;}return s;}';
  // Himmel und Meer in der Struktur des alten „O“: feine waagerechte Linien, die zu Punkten zerfallen. Dunkle Druckfarbe auf leuchtendem Grund.
  var HIMMEL = KOPF + 'uniform float K,hz,S,T,G;uniform vec2 A;uniform vec4 B;uniform vec3 Q;void main(){vec2 x=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=(x-M)/E;float r=length(q),y=q.y-hz,sx=q.x-A.x*(1.-S);' +
    'float see=smoothstep(-.0015,.0015,y),t=max(y,0.);' +
    'float wolke=f(q*vec2(1.3,4.2)+vec2(4.,9.));float himmel=.30+.42*smoothstep(.15,1.15,r)-.34*smoothstep(.46,.74,wolke)*smoothstep(1.5,.2,r);' +
    // Wellen: vorne groß, hinten fein; Glitzern unter der Sonne
    'vec2 wp=vec2(q.x/(t*1.7+.085),1.5/(t+.052));float w1=f(wp*vec2(1.5,2.1)+vec2(T*.03,T*.13)),w2=f(wp*vec2(3.7,4.6)+5.+vec2(-T*.045,T*.20));float bahn=exp(-pow(abs(sx)/(.16+t*.95),1.6));float gl=smoothstep(.50-.10*bahn,.66-.06*bahn,w1*.55+w2*.45);gl*=1.-.82*smoothstep(.25,.33,t);' +
    'float meer=.60+.30*smoothstep(0.,.42,t)-(.40+.42*bahn)*gl+(w1-.5)*.5;' +
    'float m=mix(himmel,meer,see);m=mix(m,0.,exp(-pow(r/.27,2.2)));m=clamp(m,.0,1.);' +
    'vec3 g=mix(vec3(.74,.93,.92),vec3(.04,.65,.76),smoothstep(.26,.80,r));vec3 gs=mix(vec3(.28,.80,.82),vec3(.0,.55,.70),smoothstep(0.,.4,t));gs=mix(gs,vec3(1.,.90,.64),gl*(.45+.55*bahn));g=mix(g,gs,see);' +
    'g=mix(g,vec3(1.,.80,.66),exp(-pow((r-.43)/.125,2.))*.62*(1.-see));g=mix(g,vec3(1.,.835,.45),exp(-pow(r/.345,2.5))*.95);g=mix(g,vec3(1.,.972,.86),1.-smoothstep(.07,.25,r));vec3 tin=mix(vec3(.0,.34,.50),mix(vec3(.0,.18,.38),vec3(.0,.12,.30),smoothstep(.12,.45,t)),see);tin=mix(tin,vec3(.90,.62,.26),exp(-pow(r/.38,3.))*(1.-see));' +
    // Linienraster in Bildschirmpunkten: Abstand 5, Zerfall in Punkte je nach Gebiet
    'vec2 s=x/K;float ab=5.;float lin=.5+.5*cos(6.28318*s.y/ab);float vers=mod(floor(s.y/ab+.5),2.)*.5;float pkt=.5+.5*cos(6.28318*(s.x/ab+vers));float ort=smoothstep(.36,.62,n(q*vec2(5.,3.2)+2.)*.65+n(q*vec2(12.,7.))*.35);' +
    'float ras=mix(lin,lin*.62+pkt*.38,ort);float br=.75/ab*3.14/K;float d=smoothstep(1.-m-br,1.-m+br,ras*.94+.03);' +
    'float tief=smoothstep(.36,.60,r)*smoothstep(.0,-.35,q.x)*(1.-smoothstep(-.05,.45,q.y));g=mix(g,vec3(.0,.39,.56),tief*.95);tin=mix(tin,vec3(.0,.19,.37),tief);vec3 k=mix(g,tin,d*.80);' +
    // Vor Sonnenaufgang: Nachtblau, an der Wasserlinie heller, um die Lichtquelle erst Türkis, dann Gelb. Das Tageslicht breitet sich von dort aus.
    'if(S<1.){float da=length((q-A)*vec2(1.,1.25));vec3 ng=mix(vec3(.0,.17,.33),vec3(.0,.31,.46),exp(-abs(y)*4.5)),nt=mix(vec3(.0,.075,.20),vec3(.0,.13,.29),exp(-abs(y)*5.));float weit=clamp(G*exp(-da*2.6),0.,1.),nah=clamp(G*.86*exp(-pow(da/.17,1.15)),0.,1.);ng=mix(ng,vec3(.16,.62,.68),weit*.75);nt=mix(nt,vec3(.0,.33,.46),weit*.8);ng=mix(ng,vec3(1.,.84,.47),nah*(1.-.75*see));nt=mix(nt,vec3(.80,.72,.42),nah*(1.-.75*see));' +
    'float gb=exp(-pow(abs(sx)/(.05+t*.42),1.7))*exp(-t*3.2);ng=mix(ng,vec3(1.,.86,.50),clamp(gl*1.35*gb*G*1.5*see,0.,1.));nt=mix(nt,vec3(.85,.70,.38),clamp(gl*gb*G*see,0.,1.));float wo=S*3.4-da*1.15;k=mix(mix(ng,nt,d*.80),k,smoothstep(-.05,.85,wo));}' +
    // Spur im Wasser: zwei feine Bugwellen, die hinter einem unsichtbaren Boot auseinanderlaufen. Hell nur dort, wo Sonnenlicht aufs Wasser fällt.
    'float hx=q.x-B.x;if(B.w>0.&&hx>0.&&see>.5){float br=.0016+hx*.011,kr=(n(vec2(q.x*26.-T*1.5,y*230.))-.5);float o1=exp(-pow((y-B.y+hx*.034+kr*hx*.03)/br,2.)),o2=exp(-pow((y-B.y-hx*.12+kr*hx*.06)/(br*1.8),2.)),mi=smoothstep(-.034*hx,.01*hx,y-B.y)*smoothstep(.12*hx,.05*hx,y-B.y);float au=exp(-hx/.30)*smoothstep(0.,.07,hx),so=exp(-pow(abs(sx)/(.09+t*.7),2.));float st=smoothstep(.50,.64,n(vec2(q.x*15.+T*.9,y*330.))*.6+n(vec2(q.x*41.-T*1.3,y*560.))*.4+(o1+o2)*.16);k=mix(k,vec3(.0,.15,.31),mi*au*B.w*.5);k=mix(k,mix(vec3(.30,.68,.74),vec3(1.,.90,.58),so),clamp((o1+o2*.85)*st*au*B.w*(.30+.70*so)*1.5,0.,.92));}' +
    // Licht unter Maus oder Finger: Auf dem Wasser glitzern die Wellen, am Himmel wird es nur einen Hauch heller
    'if(Q.z>.01){vec2 mv=(q-Q.xy)*vec2(1.,see>.5?1.9:1.);float mq=exp(-dot(mv,mv)/.026)*Q.z;k=mix(k,vec3(1.,.90,.60),clamp((smoothstep(.40,.60,w1*.55+w2*.45)*(.35+.65*lin)*.95+.10)*mq*see,0.,.85));k=mix(k,mix(vec3(.20,.74,.80),vec3(1.,.97,.86),smoothstep(.55,.30,r)),mq*(1.-see)*.34*(.3+.7*lin));}' +
    'k+=(texture2D(N,gl_FragCoord.xy/256.).g-.5)*.05;gl_FragColor=vec4(k,1.);}';
  var LICHT = KOPF + 'void main(){vec2 x=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=(x-M)/E;float r=length(q);float g=exp(-pow(r/.19,1.5))*.42+exp(-r*4.2)*.12;vec3 k=mix(c,vec3(1.,.9,.62),exp(-r*5.))*g;gl_FragColor=vec4(k,1.);}';
  var z = 9, ra = new Uint8Array(256 * 256 * 4); for (var i = 0; i < ra.length; i++) { z = Math.imul(z, 1664525) + 1013904223 | 0; ra[i] = z >>> 24; }
  var Z = { s: 1, t: 0, h: 474.5, ax: 884, ay: 554, g: 0, bx: -78, bw: 0 };
  var rand = function (e) { return Math.max(0, Math.min(84, (innerWidth - 1440 * e) * .26)); };   // Abstand des Satzes zur rechten Kante, wie --v in prada.css
  function bild(el, F) {
    var gl = el.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return;
    var s = function (t, q) { var o = gl.createShader(t); gl.shaderSource(o, q); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    var p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(p, s(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ra); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    var L = {}, u = function (n) { return n in L ? L[n] : L[n] = gl.getUniformLocation(p, n); };
    var stand = function () { gl.uniform1f(u('S'), Z.s); gl.uniform1f(u('T'), Z.t); gl.uniform1f(u('G'), Z.g); gl.uniform1f(u('hz'), (Z.h - 128) / 900); gl.uniform2f(u('A'), (Z.ax - 968) / 900, (Z.ay - 128) / 900); gl.uniform4f(u('B'), (Z.bx - 968) / 900, 84 / 900, 0, Z.bw); gl.uniform3f(u('Q'), Z.mx || 0, Z.my || 0, Z.ms || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    return function (nur) {
      if (nur === true) return stand();
      var k = Math.min(2, devicePixelRatio || 1), B = el.clientWidth, H = el.clientHeight, e = Math.min(B / 1440, H / 900); el.width = B * k; el.height = H * k; gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(u('R'), el.width, el.height); gl.uniform2f(u('M'), (B - (1440 - 968) * e - rand(e)) * k, (H - (900 - 128) * e) * k); gl.uniform1f(u('E'), 900 * e * k); gl.uniform3fv(u('c'), P.c); gl.uniform1f(u('K'), k); stand();
    };
  }
  var m = [bild(w.querySelector('.pp-himmel'), HIMMEL), bild(w.querySelector('.pp-licht'), LICHT)].filter(Boolean), alle = function () { m.forEach(function (f) { f(); }); };
  alle(); addEventListener('resize', alle);
  if (m.length === 2) window.__pp = { Z: Z, v: rand, himmel: function () { m[0](true); } };
})();

// Der Auftritt: Das gelbe „o“ geht hinter der Wasserlinie auf und legt mit seinem Licht Wort, Himmel und Gruppe frei.
// Hauptrolle: „o“ und Licht. Nebenrolle: PRO steigt auf und rastet in „Werde“ ein. Alles andere bewegt sich nicht, es wird beleuchtet.
// Gerechnet wird auf einer eigenen Ebene (.pp-auftritt). Am Ende übernimmt das echte, scharfe Startbild.
(function () {
  'use strict';
  var w = document.querySelector('.pp'), html = document.documentElement, P = window.__pp, G = window.gsap, q = new URLSearchParams(location.search);
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still') || q.has('ruhe');
  if (!w || !P || !G || ruhig) { html.classList.remove('intro'); if (P && P.Z) { P.himmel(); } return; }
  var $ = function (s) { return w.querySelector(s); }, Z = P.Z, el = $('.pp-auftritt'), team = $('.pp-team'), buehne = $('.pp-buehne'), nav = document.querySelectorAll('.kopf .nav a');
  var gl = el.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) { html.classList.remove('intro'); return; }

  /* ---- Lichtebene ---- */
  var F = 'precision highp float;uniform vec2 R,V;uniform float e,h,oy,fest,Lr,gt,rw,ka,gy,gr,gv,T,ms,ra,tag;uniform vec3 po;uniform sampler2D tW,tP,tM,tO,tG,tA;' +
    'vec4 L(sampler2D t,vec2 p){vec2 u=p/vec2(1440.,900.);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);return texture2D(t,u);}' +
    'float lin;float K(sampler2D t,vec2 p,vec2 d){float a=L(t,p).a;return max(a-L(t,p-d*1.6).a,0.)*.6+max(a-L(t,p-d*5.).a,0.)*.4;}float st(float d){return d>=1.?1.:d<=0.?0.:smoothstep(1.-d-.14,1.-d+.14,lin);}' + // Linien, die zur Fläche zusammenwachsen
    'void main(){vec2 p=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-V)/e;lin=.5+.5*cos(6.28318*p.y/5.);' +
    'vec2 lq=vec2(884.,min(554.+oy,h-14.));vec2 di=p-lq;float dl=length(di);vec2 dn=di/max(dl,1.);vec3 warm=vec3(1.,.88,.56);float nah=exp(-dl/340.),si=0.;vec4 C=vec4(0.);' +
    // Gruppe: erst nur Umrisse im Gegenlicht, dann läuft das Licht von der Mitte über die Gesichter
    'vec2 gp=p-vec2(0.,gy);float ga=L(tG,gp).a;if(ga>0.){float lg=smoothstep(-190.,190.,gr-length((p-vec2(884.,470.))*vec2(.92,1.)));float n=ga-.25*(L(tG,gp+vec2(2.6,0.)).a+L(tG,gp-vec2(2.6,0.)).a+L(tG,gp+vec2(0.,2.6)).a+L(tG,gp-vec2(0.,2.6)).a);float sa=ga*(1.-lg)*gv;si=sa;C=vec4(mix(vec3(.0,.105,.245),vec3(.0,.225,.39),lin*.55)*sa+vec3(1.,.92,.68)*max(n,0.)*.8*sa*ra*(.4+.6*lin),sa);}' +
    // Spiegelung des „o“ im Wasser
    'if(p.y>h&&fest<1.){float ti=p.y-h;vec2 sp=vec2(p.x+sin(p.y*.42+T*3.4)*(2.+ti*.10)+sin(p.y*.17-T*2.1)*ti*.07,2.*h-p.y);float a=L(tO,sp-vec2(0.,oy)).a*(1.-fest)*exp(-ti/85.)*.62*smoothstep(.0,16.,ti)*smoothstep(.35,.8,lin);C.rgb=C.rgb*(1.-a*.6)+vec3(1.,.83,.42)*a*.9;C.a=C.a*(1.-a*.6)+a*.6;}' +
    // „Werde“ entsteht aus Linien, von links nach rechts
    'float wa=L(tW,p).a*st((rw*1.55-clamp((p.x-20.)/560.,0.,1.))/.55);float wr=K(tW,p,dn);C=C*(1.-wa)+vec4(mix(vec3(.80,.88,.90),vec3(1.,.98,.941),tag)*wa+warm*wr*wa*ra*nah*.5,wa);' +
    // m, t, e, r stehen im Dunkeln und werden vom Licht freigelegt
    'vec4 m=L(tM,p)*ms;if(m.a>0.){float lm=smoothstep(-120.,150.,Lr-dl),ring=exp(-pow((Lr-dl-10.)/130.,2.));float mr=K(tM,p,dn)*ms;vec3 nm=vec3(.0,.115,.25)*m.a;m.rgb=mix(mix(nm,vec3(.16,.50,.62)*m.a,smoothstep(0.,.45,lm)),m.rgb,smoothstep(.25,1.,lm));m.rgb+=warm*m.a*ring*.16*ra;m.rgb+=vec3(.62,.86,.82)*mr*ra*nah*1.2*(1.-lm);m.rgb=min(m.rgb,vec3(m.a));C=C*(1.-m.a)+m;}' +
    // PRO steigt auf; unten löst es sich in Linien auf, wo es „Werde“ trifft, färbt sich „Werde“ um
    'float of=p.x<191.?po.x:(p.x<346.5?po.y:po.z);vec4 b=L(tP,p-vec2(0.,of))*st((ka-p.y)/64.);if(b.a>0.){float br=K(tP,p-vec2(0.,of),dn);b.rgb*=mix(vec3(.70,.83,.92),vec3(1.),tag);b.rgb=mix(b.rgb,vec3(.027,.282,.431)*b.a,wa);b.rgb+=warm*br*b.a*ra*nah*1.3;b.rgb=min(b.rgb,vec3(b.a));C=C*(1.-b.a)+b;}' +
    // Das „o“: über der Wasserlinie voll, darunter wächst es aus Linien zusammen
    'vec4 o=L(tO,p-vec2(0.,oy));float un=smoothstep(h-1.,h+1.,p.y);o*=mix(1.,st(fest*2.-(p.y-h)/300.),un);o.rgb=mix(o.rgb,vec3(1.,.90,.58)*o.a,clamp(gt*.7,0.,.6));' +
    'C=C*(1.-o.a)+o;' +
    // Abnutzung der Schrift, dieselbe Maske wie im Startbild. Sie gilt nur für Buchstaben; die Figuren bleiben glatt, solange sie im Schatten stehen
    'float ma=L(tA,p).a;C*=mix(ma+.62*(1.-ma),1.,si*(1.-wa)*(1.-m.a)*(1.-b.a)*(1.-o.a));' +
    'float ha=gt*(exp(-dl/70.)*.34+exp(-dl/230.)*.20)*mix(1.,.45,un*(1.-fest));C.rgb+=vec3(1.,.82,.44)*ha*(1.-o.a*.6)*(1.-si*.85);C.rgb=min(C.rgb,1.);C.a=max(C.a,0.);gl_FragColor=C;}';
  var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var orte = {}, u = function (n) { return n in orte ? orte[n] : orte[n] = gl.getUniformLocation(pr, n); };
  // A: ob Höhe des „o“ über der Wasserlinie, Lr Lichtkreis auf den Buchstaben, gr Licht auf der Gruppe, ra Lichtkante, ka Unterkante, an der PRO auftaucht
  var A = { ob: 78, fest: 0, Lr: 0, gt: .28, rw: 0, ka: 768, gy: 30, gr: -200, gv: 0, ms: 0, ra: 0, tag: 0, p: 480, r: 480, o: 480 };
  var mass = function () {
    var k = Math.min(2, devicePixelRatio || 1), B = buehne.clientWidth, H = buehne.clientHeight, e = Math.min(innerWidth / 1440, innerHeight / 900) * k; el.width = Math.round(1440 * e); el.height = Math.round(900 * e); gl.viewport(0, 0, el.width, el.height);
    gl.uniform2f(u('R'), el.width, el.height); gl.uniform2f(u('V'), 0, 0); gl.uniform1f(u('e'), el.width / 1440);
  };
  var male = function () {
    var oy = Z.h - A.ob - 372; Z.ax = 884; Z.ay = Math.min(554 + oy, Z.h - 10); P.himmel();
    gl.uniform1f(u('h'), Z.h); gl.uniform1f(u('oy'), oy); gl.uniform1f(u('T'), Z.t); gl.uniform3f(u('po'), A.p, A.r, A.o);
    ['fest', 'Lr', 'gt', 'rw', 'ka', 'gy', 'gr', 'gv', 'ms', 'ra', 'tag'].forEach(function (n) { gl.uniform1f(u(n), A[n]); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /* ---- Buchstaben als Bilder: dieselben SVG-Formen wie im Startbild, Schriften eingebettet ---- */
  var b64 = function (url) { return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return new Promise(function (ja, nein) { var l = new FileReader(); l.onload = function () { ja(String(l.result).split(',')[1]); }; l.onerror = nein; l.readAsDataURL(b); }); }); };
  var textur = function (n, name, bild) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.uniform1i(u(name), n); };
  var bild = function (url) { var im = new Image(); im.src = url; return im.decode().then(function () { return im; }); };
  var vorbereiten = function () {
    var S = new XMLSerializer(), defs = [].map.call(w.querySelectorAll('pattern'), function (p) { return S.serializeToString(p); }).join(''), oben = [].filter.call($('.pp-grund .oben').children, function (k) { return k.tagName === 'text'; }), B = el.width, H = el.height;
    var teil = { tW: [$('.pp-grund .unten text')], tP: oben.slice(1, 4), tM: [oben[0]].concat(oben.slice(4, 7)), tO: [oben[7]] };
    return Promise.all([b64('fonts/anton.woff2'), b64('fonts/abril.woff2'), b64('/my-mallorca-summer-vorschau/probe/fonts/bodoni-moda-kursiv.woff2')]).then(function (f) {
      var ff = function (n, d, x) { return '@font-face{font-family:"' + n + '";src:url(data:font/woff2;base64,' + d + ') format("woff2");' + x + '}'; };
      var css = ff('Anton', f[0], '') + ff('Abril Fatface', f[1], '') + ff('Bodoni Prada', f[2], 'font-style:italic;font-weight:400 700') + '.v.c{fill:#fffaf0}.v.t{fill:url(#pp-taube)}.v.s{fill:url(#pp-sonne)}.pp-w{font:italic 500 229px "Bodoni Prada";font-variation-settings:"opsz" 30;letter-spacing:-.07em}';
      return Promise.all(Object.keys(teil).map(function (n, i) {
        var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + B + '" height="' + H + '" viewBox="0 0 1440 900" style="font-size:1000px"><style>' + css + '</style><defs>' + defs + '</defs>' + teil[n].map(function (t) { return S.serializeToString(t); }).join('') + '</svg>';
        var url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })), im = new Image(); im.src = url;
        return im.decode().then(function () { var c = document.createElement('canvas'); c.width = B; c.height = H; c.getContext('2d').drawImage(im, 0, 0, B, H); textur(i, n, c); URL.revokeObjectURL(url); });
      }).concat(bild('/my-mallorca-summer-vorschau/probe/bilder/schrift-maske.webp').then(function (im) {
        var c = document.createElement('canvas'), x = c.getContext('2d'), b = B * 1.18, h = b * im.naturalHeight / im.naturalWidth; c.width = B; c.height = H; x.imageSmoothingQuality = 'high'; for (var y = 0; y < H; y += h) x.drawImage(im, 0, y, b, h); textur(5, 'tA', c);
      }), team.decode().then(function () { // Umriss der Gruppe mit demselben weichen Auslauf wie im Startbild
        var c = document.createElement('canvas'), x = c.getContext('2d'), k = B / 1440, v; c.width = B; c.height = H; x.drawImage(team, 410 * k, 34 * k, 1030 * k, 1030 * k * 800 / 1536); v = x.createLinearGradient(0, 352 * k, 0, 428 * k); v.addColorStop(0, '#000'); v.addColorStop(1, 'transparent'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = v; x.fillRect(0, 0, B, H); var re = P.v(innerHeightU()) * 1.3 * k / innerHeightU(); if (re > 1) { v = x.createLinearGradient(B - re, 0, B, 0); v.addColorStop(0, '#000'); v.addColorStop(1, 'transparent'); x.fillStyle = v; x.fillRect(0, 0, B, H); } textur(4, 'tG', c);
      })));
    });
  };

  /* ---- Ablauf ---- */
  // Zeiten ab Beginn: erste Gesichter bei .8, ganzes Team, Titel und Ort bei 1.6, Sonne und Wasser kommen danach ruhig zum Stehen
  var fertig = false, NAV = [.956, .948, .96, .972, 1.004, 1.057], tl = G.timeline({ paused: true });
  Z.s = 0; Z.h = 690; Z.g = .6; Z.bx = 1080; G.set(buehne, { '--staub': .10 }); Z.bw = 1;
  var raum = '.pp-licht, .pp-waerme';
  G.set('.pp-tiefe, .pp-licht, .pp-waerme', { opacity: 0 }); G.set(team, { opacity: 0 }); G.set(nav, { color: '#fffaf0' }); G.set('.pp-ort', { opacity: 1, '--an': 0 });
  tl.fromTo('.pp-himmel, .pp-auftritt', { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power1.out' }, 0)
    // eine Kamerafahrt: Die Wasserlinie hebt sich, alles andere hängt daran
    .to(Z, { h: 474.5, duration: 2.5, ease: 'sine.inOut' }, 0)
    .to(A, { gy: 0, duration: 2.5, ease: 'sine.inOut' }, 0)
    .fromTo(team, { y: function () { return 30 * innerHeightU(); } }, { y: 0, duration: 2.5, ease: 'sine.inOut' }, 0)
    // „Werde“, dann PRO. Schwer, ohne Nachfedern
    .to(A, { rw: 1, duration: .8, ease: 'power2.inOut' }, .05)
    .to(A, { p: 0, duration: 1.0, ease: 'expo.out' }, .2).to(A, { r: 0, duration: 1.0, ease: 'expo.out' }, .28).to(A, { o: 0, duration: 1.0, ease: 'expo.out' }, .36)
    .to(A, { ka: 850, duration: .5, ease: 'sine.inOut' }, .75)
    .to(A, { ob: 100, duration: 1.3, ease: 'sine.in' }, .05).to(A, { ob: 102.5, duration: 1.1, ease: 'sine.out' }, 1.35)
    .to(Z, { g: 1.0, duration: 1.1, ease: 'power1.in' }, .05).to(A, { gt: .7, duration: 1.1, ease: 'power1.in' }, .05)
    // Das Licht geht an. Es läuft vom „o“ zuerst über die Gesichter, dann über Buchstaben und Himmel
    .to(A, { ra: 1, duration: .5, ease: 'power1.inOut' }, .3)
    .to(A, { gv: .975, duration: .25, ease: 'sine.inOut' }, .05)
    .to(team, { opacity: 1, duration: .06, ease: 'none' }, .3) // das Foto liegt erst unter dem fertigen Schatten, sonst scheint es durch
    .to(A, { gr: 1000, duration: 1.15, ease: 'power1.inOut' }, .3)
    .to(A, { ms: 1, duration: .45, ease: 'sine.inOut' }, .3)
    .to(A, { fest: 1, duration: 1.0, ease: 'power1.inOut' }, .5)
    .to(Z, { s: 1, duration: 1.7, ease: 'sine.inOut' }, .3)
    .to(A, { Lr: 820, duration: 1.15, ease: 'power1.inOut' }, .45)
    .to(A, { tag: 1, duration: 1.0, ease: 'sine.inOut' }, .6)
    .to('.pp-tiefe', { opacity: 1, duration: .9, ease: 'sine.inOut' }, .7)
    .to(raum, { opacity: 1, duration: 1.0, ease: 'sine.inOut' }, 1.3)
    .to(buehne, { '--staub': .05, duration: .3, ease: 'none' }, .5).to(buehne, { '--staub': .17, duration: .8, ease: 'none' }, 1.5)
    .to(A, { gt: 0, duration: 1.2, ease: 'sine.inOut' }, 1.25).to(A, { ra: 0, duration: .9, ease: 'sine.inOut' }, 1.5)
    // Ort: wächst aus denselben Linien wie „Werde“
    .to('.pp-ort', { '--an': 1.4, duration: .75, ease: 'power2.inOut' }, .85)
    // Spur im Wasser: zieht durch den Sonnenstreifen und verläuft sich, bevor das Licht angeht
    .to(Z, { bx: 420, duration: 1.7, ease: 'sine.out' }, 0).to(Z, { bw: 0, duration: .8, ease: 'sine.inOut' }, .7)
    .call(uebergabe, [], 2.8);
  // Menü: Jedes Wort wechselt genau dann auf dunkel, wenn das Licht hinter ihm hell genug ist (gemessen, siehe Kontrast)
  if (!matchMedia('(max-aspect-ratio: 6/5)').matches) [].forEach.call(nav, function (a, i) { tl.set(a, { color: '#0a2c3a' }, NAV[Math.min(i, NAV.length - 1)]); });
  // Staub und Kratzer springen wie auf altem Film, kurz, dann stehen sie
  for (var i = 0; i < 14; i++) tl.set(buehne, { '--fx': [7, -11, 4, -6, 13, -3][i % 6] * (1 - i / 14) + 'px', '--fy': [-9, 5, 12, -7, 3, -13][i % 6] * (1 - i / 14) + 'px' }, i * .125);
  tl.set(buehne, { '--fx': '0px', '--fy': '0px' }, 14 * .125);
  function innerHeightU() { return Math.min(innerWidth / 1440, innerHeight / 900); }
  function uebergabe() { // das echte Startbild liegt bereit, die Lichtebene blendet darüber aus
    if (fertig) return; fertig = true; w.classList.remove('laeuft'); el.style.display = 'block';
    G.to(el, { opacity: 0, duration: .4, ease: 'none', onComplete: function () { el.style.display = 'none'; G.set([team, nav, '.pp-tiefe', raum, '.pp-ort', '.pp-himmel'], { clearProps: 'all' }); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); removeEventListener('resize', mass); w.dataset.fertig = '1'; } });
  }

  /* ---- Start ---- */
  w.classList.add('laeuft'); mass(); addEventListener('resize', mass);
  var da = true, zuletzt = 0, fest = q.get('t'), los = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { da = x[0].isIntersecting; }).observe(buehne);
  var takt = function (zeit) { // während des Auftritts jedes Bild, danach glitzert nur das Wasser mit 24 Bildern pro Sekunde
    if (!los || !da || P.zu) { zuletzt = zeit; return; } if (fertig && zeit - zuletzt < .040) return; Z.t += Math.min(.1, zeit - zuletzt); zuletzt = zeit; if (fertig && w.dataset.fertig) { Z.ax = 884; P.himmel(); } else male();
  };
  var abbruch = function () { fertig = true; w.classList.remove('laeuft'); html.classList.remove('intro'); G.set([team, nav, '.pp-tiefe', raum, '.pp-ort', '.pp-himmel'], { clearProps: 'all' }); tl.kill(); Z.s = 1; Z.h = 474.5; Z.bw = 0; P.himmel(); };
  vorbereiten().then(function () {
    los = true; w.dataset.bereit = '1'; tl.progress(0); html.classList.remove('intro');
    if (fest !== null) { tl.pause(+fest); Z.t = +fest; male(); los = false; return; }
    male(); requestAnimationFrame(function () { requestAnimationFrame(function () { G.ticker.add(takt); tl.play(0); }); }); // erst alles einmal zeichnen, dann ohne Hänger starten
    // Wer sofort weiter will, muss nicht warten
    var eil = function () { if (!fertig) tl.timeScale(3.5); ['wheel', 'touchmove', 'keydown'].forEach(function (n) { removeEventListener(n, eil); }); }; ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, eil, { passive: true }); });
  }).catch(function (f) { if (window.console) console.error('Auftritt', f); abbruch(); });
  window.__auftritt = { ablauf: tl, bild: function (t) { tl.pause(t); Z.t = t; male(); } }; // für Prüfbilder
})();

// Entwurf 8 – Scroll-Szenen mit GSAP + ScrollTrigger (wird erst nach dem Laden von js/seite.js nachgeladen).
// Riss Hero → Kapitel 01 (an den Scroll gekoppelt) und Ablauf (angeheftet, Karten fliegen ein).
// gsap.matchMedia räumt alles wieder ab, wenn Breite oder Bewegungs-Einstellung wechseln.
(function () {
  'use strict';
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (!gsap || !ST) return;
  gsap.registerPlugin(ST);
  var html = document.documentElement;
  var e8 = window.__e8 = window.__e8 || {};
  var mm = gsap.matchMedia();

  // ---------- Weiches Scrollen (Runde B): Lenis treibt das Scrollen, ScrollTrigger hört mit ----------
  // Nur wenn seite.js Lenis geladen hat (Maus/Trackpad, keine reduzierte Bewegung). Tastatur und Anker bleiben nativ.
  if (window.Lenis && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: false, autoRaf: false });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (zeit) { lenis.raf(zeit * 1000); });
    gsap.ticker.lagSmoothing(0);
    e8.lenis = lenis;
    // Das Menü hängt als Zettel über der sichtbaren Seite (05.11.2026): Die Seite scrollt weiter, seite.js schließt dann das Menü.
  }
  // Anker, die vor dem Laden von GSAP angesprungen wurden (Klick in der ersten Sekunde, Aufruf mit #kontakt):
  // Die Bremspunkte schieben das Ziel nachträglich weg. Einmal nachjustieren, wenn der Sprung frisch ist und niemand selbst scrollt.
  // „Frisch“ zählt ab dem späteren von Sprung und Einrichten der Bremspunkte: Safari kennt kein requestIdleCallback und lädt
  // GSAP erst nach „load“ (bei #kontakt nach 4,7 s), bei langsamem Netz auch Chrome. Sonst käme das Nachjustieren zu spät.
  var bremsenSeit = performance.now();
  function ankerNachjustieren() {
    if (location.hash.length < 2 || e8.selbstGescrollt || performance.now() - Math.max(e8.ankerZeit || 0, bremsenSeit) > 4000) return;
    var ziel; try { ziel = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (f) { return; }
    if (!ziel) return;
    var y = Math.round(ziel.getBoundingClientRect().top + window.scrollY);
    if (Math.abs(window.scrollY - y) < 4) return;
    // Lenis hat die Seitenhöhe vor den Bremspunkten gemessen: erst neu messen, sonst begrenzt es auf die alte Länge
    if (e8.lenis) { e8.lenis.resize(); e8.lenis.scrollTo(y, { immediate: true, force: true }); }
    else window.scrollTo(0, y);
  }
  ST.addEventListener('refresh', function () { if (e8.lenis) e8.lenis.resize(); ankerNachjustieren(); });
  requestAnimationFrame(function () { ST.refresh(); });

  // Schriften verändern Höhen: danach einmal neu messen.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();

// Fluss: Kein Kapitel schiebt sich mehr über das vorige. Jedes steht still, das nächste geht darin auf.
// Zwei Wege: „flug“ = die Kamera fliegt durch das „o“ ins nächste Bild, „licht“ = das nächste Bild breitet sich weich aus wie Licht.
// Aufbau: Das nächste Kapitel klebt schon unsichtbar an seinem Platz (y), danach laufen R Bildschirmhöhen Übergang, dann ruht es.
(function () {
  'use strict';
  var G = window.gsap, ST = window.ScrollTrigger, weg = document.querySelector('.sz-weg'), $ = function (s, o) { return (o || document).querySelector(s); };
  if (!G || !ST || !weg || !matchMedia('(min-width: 900px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&](ruhe|still)\b/.test(location.search)) return;
  var R = .8, GELB = '#ffd257', TINTE = '#0a2c3a', K = function () { return Math.min(innerWidth / 1440, innerHeight / 900); }, klemme = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, weich = function (x) { x = klemme(x); return x * x * (3 - 2 * x); }, aus = function (x) { return 1 - Math.pow(1 - klemme(x), 3); };
  // x, y: woher das Licht kommt, als Anteil des Bildes. ring: Breite und Farbe des Rings, durch den wir fliegen
  var ART = {
    's-job': { x: .5, y: 1.12 }, 's-wo': { o: '.jo-o', ring: 15 }, 's-wann': { x: .88, y: -.12 }, 's-nacht': { o: '.wn-sonne', ring: 12, voll: 1 }, 's-geld': { x: .3, y: 1.12 }, 's-bonus': { o: '.ge-n2', ring: 48, farbe: TINTE },
    's-haus': { x: -.1, y: .5 }, 's-ort': { x: .3, y: .5 }, 's-galerie': { o: '.or-o', ring: 30 }, 's-fragen': { x: .5, y: -.12 }, 's-ablauf': { o: '.fq-mond', ring: 12, voll: 1 }, 's-allein': { x: .5, y: -.12 }, 's-los': { fest: 1 }
  };
  weg.classList.add('fluss');
  var sz = [].slice.call(weg.querySelectorAll('.sz')), liste = sz.map(function (e) { var a = ART[e.className.split(' ').filter(function (n) { return ART[n]; })[0]] || null; return { e: e, fl: $('.fl', e), a: a, y: 0, p: a ? 0 : 1, war: NaN }; });
  weg.insertAdjacentHTML('beforeend', '<svg class="fl-ring" aria-hidden="true"><ellipse fill="none"/></svg>'); var ring = $('.fl-ring'), el = ring.firstChild;

  var leer = function (e) { var s = e.style; s.transform = s.transformOrigin = s.clipPath = s.maskImage = s.webkitMaskImage = ''; };
  // Mitte und Innenmaß des „o“, durch das geflogen wird. Einmal je Flug, solange das vorige Bild noch stillsteht
  var miss = function (n, vor) { var k = K(), z = $(n.a.o, vor.e), r = z.getBoundingClientRect(), b = n.a.voll ? 0 : n.a.ring * k, o = { x: r.left + r.width / 2, y: r.top + r.height / 2, rx: r.width / 2 - b, ry: r.height / 2 - b };
    if (z.matches('.wn-sonne')) { var f = parseFloat(getComputedStyle(z).fontSize); o.x = r.left + r.width / 2; o.y = r.top + f * .592; o.rx = f * .245; o.ry = f * .283; }
    var W = innerWidth, H = innerHeight, m = 0; [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (q) { m = Math.max(m, Math.hypot((q[0] - W / 2) / o.rx, (q[1] - H / 2) / o.ry)); }); o.max = m * 1.06; return o; };
  var flug = function (n, vor, p) {
    if (!n.o) { vor.e.style.transform = ''; n.o = miss(n, vor); }
    var o = n.o, z = klemme(p / .92), s = Math.pow(o.max, Math.pow(z, 1.5)), t = weich(z), W = innerWidth, H = innerHeight, rand = function (z, a, l, s) { return Math.max(l - (l - a) * s, Math.min(a * s, z)); }, x = rand(o.x + (W / 2 - o.x) * t, o.x, W, s), y = rand(o.y + (H / 2 - o.y) * t, o.y, H, s),
      // Die Öffnung wächst frei, das alte Bild höchstens dreifach. Es würde sonst bis zu 39-fach groß gezeichnet, der Grafikspeicher liefe voll und Bildteile fielen aus
      sa = s < 1.5 ? s : 3 - 1.5 * Math.exp((1.5 - s) / 1.5), xa = rand(x, o.x, W, sa), ya = rand(y, o.y, H, sa), rx = o.rx * s, ry = o.ry * s, b = n.a.ring * K() * Math.pow(s, .5) * (n.a.voll ? weich(p / .3) : 1);
    vor.e.style.transformOrigin = o.x.toFixed(1) + 'px ' + o.y.toFixed(1) + 'px'; vor.e.style.transform = 'translate3d(' + (xa - o.x).toFixed(1) + 'px,' + (ya - o.y).toFixed(1) + 'px,0) scale(' + sa.toFixed(4) + ')';
    n.e.style.clipPath = z >= 1 ? '' : 'ellipse(' + rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)'; n.e.style.opacity = weich(p / .24).toFixed(3);
    el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.setAttribute('rx', (rx + b / 2).toFixed(1)); el.setAttribute('ry', (ry + b / 2).toFixed(1)); el.setAttribute('stroke-width', b.toFixed(1)); el.setAttribute('stroke', n.a.farbe || GELB); ring.style.opacity = z >= 1 ? 0 : Math.min(1, p / .03).toFixed(2);
    n.fl.style.willChange = 'transform'; n.fl.style.transform = 'scale(' + (.86 + .14 * aus(p)).toFixed(4) + ')';
  };
  // Licht: große weiche Ellipse, sieben Stufen gegen sichtbare Ringe
  var ST7 = [0, .14, .3, .5, .7, .86, 1].map(function (x) { return [x, 1 - weich(x)]; });
  var licht = function (n, vor, p) {
    // p kommt gedämpft aus folge(): Anlauf und Auslauf sind weich, die Überschriften blenden mit dem Licht statt nach Uhr (Ike, 01.01.2027: „zu abgehakt“)
    var W = innerWidth, H = innerHeight, A = W * .95, B = H, x = n.a.x * W, y = n.a.y * H, fern = 0; [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (q) { fern = Math.max(fern, Math.hypot((q[0] - x) / A, (q[1] - y) / B)); });
    var saum = .72, nah = Math.max(0, Math.hypot(Math.max(0, -x, x - W) / A, Math.max(0, -y, y - H) / B)), r = nah + (fern + saum - nah) * p, i = Math.max(0, r - saum), m = 'radial-gradient(ellipse ' + (A * r).toFixed(1) + 'px ' + (B * r).toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px,#000 0%,' + ST7.map(function (q) { return 'rgb(0 0 0/' + q[1].toFixed(3) + ') ' + ((i + (r - i) * q[0]) / r * 100).toFixed(2) + '%'; }).join(',') + ')';
    n.e.style.webkitMaskImage = n.e.style.maskImage = m; n.e.style.opacity = 1;
    var geht = weich((p - .2) / .36), kommt = weich((p - .44) / .42);   // erst geht die eine, dann kommt die andere: nie zwei lesbare Überschriften übereinander
    vor.fl.style.opacity = (1 - geht).toFixed(3); n.fl.style.opacity = kommt.toFixed(3);
    vor.fl.style.transform = 'translate3d(0,' + (-weich((p - .12) / .5) * 56 * K()).toFixed(1) + 'px,0)'; n.fl.style.transform = 'translate3d(0,' + ((1 - weich((p - .36) / .64)) * 48 * K()).toFixed(1) + 'px,0)';
  };
  var ruhe = function (n) { leer(n.e); if (!n.a || !n.a.fest) { n.fl.style.transform = n.fl.style.opacity = n.fl.style.willChange = ''; } n.e.style.opacity = ''; n.war = NaN; n.o = null; war0 = -1; };
  var war0 = -1;
  // Küchenschublade: Jeder Übergang folgt dem Scrollen an einer gedämpften Feder. Er läuft sanft an, wird nie schneller als TEMPO (Anteil je Sekunde) und schließt weich, vor wie zurück.
  // Bleibt jemand mitten im Licht stehen, gleitet es zur näheren Seite, damit immer eine Überschrift lesbar ist. Große Sprünge (Menü, Tastatur, Neuberechnung) gelten sofort
  var FEDER = 8.5, TEMPO = 1.05, zeit = 0, sAlt = NaN, ruhtSeit = 0, offen = false;
  var folge = function (sofort) {
    var s = scrollY, H = innerHeight, t = performance.now(), dt = Math.min(.05, (t - zeit) / 1000); zeit = t; if (Math.abs(s - sAlt) > H * 1.2 || sAlt !== sAlt) sofort = true; if (Math.abs(s - sAlt) > .3) ruhtSeit = t; sAlt = s; offen = false;
    for (var i = 1; i < liste.length; i++) { var n = liste[i], vor = liste[i - 1], nach = liste[i + 1], roh = klemme((s - n.y) / (R * H)), ziel = roh; if (n.a.fest) { n.q = s >= n.y - .5 ? 1 : 0; continue; }
      if (sofort || n.q == null || s < vor.y - (n.a.o ? 0 : H * .45) || (nach && s > nach.y + (nach.a.fest ? -1 : R * H))) { n.q = roh; n.v = 0; continue; }   // schon ein ganzes Kapitel weiter: nicht nachholen
      if (!n.a.o && roh > 0 && roh < 1 && t - ruhtSeit > 140) ziel = roh < .5 ? Math.min(roh, .2) : Math.max(roh, .9);
      if (vor.q < 1 && vor.a) ziel = 0; if (nach && nach.q > 0 && !nach.a.fest) ziel = 1;   // immer nur ein Übergang zur Zeit
      if (n.q === ziel && !n.v) { if (ziel !== roh) offen = true; continue; }
      var drueber = Math.max(0, n.y - s, s - n.y - R * H) / H, grenze = TEMPO * (1 + 1.8 * drueber), x = n.q - ziel, e = Math.exp(-FEDER * dt), c = (n.v || 0) + FEDER * x, neu = ziel + (x + c * dt) * e, v = (n.v - FEDER * c * dt) * e;
      if (Math.abs(neu - n.q) > grenze * dt) { neu = n.q + Math.sign(neu - n.q) * grenze * dt; v = Math.sign(neu - n.q) * grenze; }
      if (Math.abs(neu - ziel) < .0012 && Math.abs(v) < .03) { neu = ziel; v = 0; } n.q = klemme(neu); n.v = v; offen = true; }
  };
  var setz = function (alles) {
    folge(alles === true); var s = scrollY, H = innerHeight, fliegt = false;
    for (var i = 1; i < liste.length; i++) { var n = liste[i], vor = liste[i - 1], p = n.q; n.p = p; if (!n.a.fest && n.a.o && p > 0 && p < .92) fliegt = true; if (p > 0 && !n.a.fest) { var tief = s < n.y - .5 ? 'translate3d(0,' + (s - n.y).toFixed(1) + 'px,0)' : ''; var nx = liste[i + 1]; if ((p < 1 || !nx || !nx.a.o || nx.q <= 0) && n.e.style.transform !== tief) n.e.style.transform = tief; } if (p === n.war && !alles) continue; var war = n.war; n.war = p;
      if (n.a.fest) { n.e.classList.toggle('da', !!p); vor.e.style.opacity = p || vor.p <= 0 ? 0 : ''; continue; }   // beides im selben Bild, sonst blitzt eine leere Stelle auf
      // .001 statt 0: Bei 0 hält Chrome das wartende Kapitel beim Zurückscrollen für deckend und lässt darunter das sichtbare weg (helle Fläche)
      if (p <= 0) { n.e.style.opacity = .001; n.e.style.pointerEvents = 'none'; if (war !== 0) { leer(n.e); leer(vor.e); vor.fl.style.opacity = vor.fl.style.transform = ''; n.fl.style.transform = n.fl.style.opacity = n.fl.style.willChange = ''; n.o = null; } }
      else if (p >= 1) { leer(n.e); n.e.style.opacity = ''; n.e.style.pointerEvents = ''; n.fl.style.transform = n.fl.style.opacity = n.fl.style.willChange = ''; leer(vor.e); vor.fl.style.opacity = vor.fl.style.transform = ''; n.o = null; }
      else { n.e.style.pointerEvents = p > .6 ? '' : 'none'; (n.a.o ? flug : licht)(n, vor, p); } }
    // Nur das Kapitel im Bild und seine Nachbarn halten Bildflächen (fluss.css: .fern). Texte und Links bleiben für Tastatur und Vorlesen erreichbar.
    // Wer einen Flug vor sich oder gerade hinter sich hat, liegt fertig in Normalgröße bereit (willChange, Deckkraft .001). Sonst zeichnet der Browser ihn beim Zurückscrollen zuerst riesig
    var hier = 0; for (i = 1; i < liste.length; i++) if (liste[i].p > 0) hier = i;
    if (hier !== war0) { war0 = hier; for (i = 0; i < liste.length; i++) { var nach = liste[i + 1]; liste[i].e.classList.toggle('fern', i < hier - 1 || i > hier + 1); liste[i].e.style.willChange = nach && nach.a.o && (i === hier || i === hier - 1) ? 'transform' : ''; } }
    // ganz verdeckte Kapitel nicht mitzeichnen
    for (i = 0; i < liste.length - 1; i++) { var weiter = liste[i + 1]; if (weiter.p >= 1) liste[i].e.style.pointerEvents = 'none'; else if (!i || liste[i].p >= 1) liste[i].e.style.pointerEvents = '';   // Verdeckte Kapitel fangen keine Klicks ab
      if (weiter.p >= 1) liste[i].e.style.opacity = i === hier - 1 && weiter.a.o ? .001 : 0; else if (weiter.p <= 0 && liste[i].p >= 1 && liste[i].e.style.opacity !== '') liste[i].e.style.opacity = ''; else if (weiter.p > 0 && liste[i].p >= 1) liste[i].e.style.opacity = ''; }
    if (!fliegt) ring.style.opacity = 0;
  };
  var mass = function () { sz.forEach(function (e) { e.style.position = 'relative'; }); liste.forEach(function (n) { n.y = n.e.getBoundingClientRect().top + scrollY; }); sz.forEach(function (e) { e.style.position = ''; }); setz(true); letzt = scrollY; }, letzt = NaN;
  ST.addEventListener('refreshInit', function () { liste.forEach(ruhe); }); ST.addEventListener('refresh', mass);
  var takt = function () { if (scrollY !== letzt || offen || performance.now() - ruhtSeit < 400) { letzt = scrollY; setz(); } else zeit = performance.now(); };

  var L = window.__e8 && window.__e8.lenis; if (L) { L.options.lerp = .066; L.options.wheelMultiplier = .92; }
  var hin = function (y) { if (L) { L.resize(); L.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y); };
  // Ist das Kapitel zu sehen? Welches führt gerade?
  var nr = function (e) { return sz.indexOf(e); };
  window.Fluss = { R: R, scrub: L ? true : .4, zu: function (t) { return 1 - Math.pow(1 - t, 4) * (1 + 4 * t); },   // zu: Schublade. Anlauf aus der Ruhe, langer weicher Auslauf
    start: function () { mass(); G.ticker.add(takt); },
    p: function (e) { var i = nr(e); return i < 0 ? 1 : liste[i].p; }, sichtbar: function (e) { var i = nr(e); return i < 0 || (liste[i].p > 0 && (i === liste.length - 1 || liste[i + 1].p < 1)); },
    // Aus diesem Kapitel fliegen wir gerade hinaus: Sein Wasser darf kurz stillstehen, das spart Rechenzeit
    verlaesst: function (e) { var n = liste[nr(e) + 1]; return !!n && !!n.a && !!n.a.o && n.p > .06 && n.p < 1; },
    vorn: function () { for (var i = liste.length - 1; i > 0; i--) if (liste[i].p > .5) return sz[i]; return sz[0]; } };

  // Tastatur: Wer mit Tab in ein verdecktes Kapitel springt, bekommt es auch zu sehen
  document.addEventListener('focusin', function (e) { if (e.target.closest && e.target.closest('.fs') && e.target.matches(':focus-visible')) { requestAnimationFrame(function () { hin(document.documentElement.scrollHeight - innerHeight); }); return; } var s = e.target.closest && e.target.closest('.sz'); if (!s || !e.target.matches(':focus-visible')) return; requestAnimationFrame(function () { var i = nr(s), n = liste[i], ende = liste[i + 1] ? liste[i + 1].y : Infinity, y = n.y + (n.a && n.a.fest ? 1.45 : R + .12) * innerHeight; if (scrollY < n.y + R * innerHeight * .9 || scrollY >= ende) hin(Math.min(y, ende - 2)); }); });

  // Sprung über das Menü: Das „o“ schließt sich über dem alten Bild und gibt das neue frei. Mit Tastatur sofort
  var wisch = document.createElement('i'); wisch.className = 'fl-wisch'; wisch.setAttribute('aria-hidden', 'true'); document.body.appendChild(wisch); var laeuft = false;
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || laeuft || e.detail === 0 || e.ctrlKey || e.metaKey || e.shiftKey || a.closest('.menue') || !wisch.animate) return; var z = document.getElementById(a.getAttribute('href').slice(1)); if (!z) return; e.preventDefault(); laeuft = true;
    var auf = 'ellipse(150vw 150vh at ', wo = e.clientX + 'px ' + e.clientY + 'px)', mitte = innerWidth / 2 + 'px ' + innerHeight / 2 + 'px)'; wisch.style.visibility = 'visible';
    wisch.animate([{ clipPath: 'ellipse(0px 0px at ' + wo }, { clipPath: auf + wo }], { duration: 480, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.then(function () { var alt = document.documentElement.style.scrollBehavior; document.documentElement.style.scrollBehavior = 'auto'; if (location.hash === a.getAttribute('href')) z.scrollIntoView(); else location.hash = a.getAttribute('href'); document.documentElement.style.scrollBehavior = alt; if (L) hin(scrollY); return new Promise(function (r) { setTimeout(r, 90); }); })
      .then(function () { return wisch.animate([{ clipPath: 'ellipse(150vw 150vh at ' + mitte }, { clipPath: 'ellipse(0px 0px at ' + mitte }], { duration: 620, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished; }).catch(function () {}).then(function () { wisch.style.visibility = ''; wisch.getAnimations().forEach(function (x) { x.cancel(); }); laeuft = false; });
  });
})();

// Übergang: Das „o“ löst sich aus „Promoter“, kommt näher und füllt das Bild. Danach der stille Satz und „Der Job auf einen Blick“.
(function () {
  'use strict';
  var w = document.querySelector('.pp'), G = window.gsap, ST = window.ScrollTrigger, P = window.__pp; if (!w) return;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&](ruhe|still)\b/.test(location.search), $ = function (s, o) { return (o || document).querySelector(s); }, alle = function (s, o) { return [].slice.call((o || document).querySelectorAll(s)); };

  if (ruhig || !G || !ST) return;

  /* ---- Der Flug des „o“ ---- */
  var weg = $('.pp-weg'), buehne = $('.pp-buehne'), satz = $('.pp-satz'), c = document.createElement('canvas'), x = c.getContext('2d'), k, B, H, e, max, muster, letzt = -1;
  c.className = 'pp-oflug'; c.setAttribute('aria-hidden', 'true'); buehne.appendChild(c); weg.classList.add('hat-uebergang');
  var FX = 813, FY = 554, SX = .434, SY = .728, HW = matchMedia('(max-width: 899.98px)').matches && $('.hw'); // dickste Stelle des „o“ in der Fläche 1440 × 900: Hierhin fliegt die Kamera
  var mass = function () { k = Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth); B = buehne.clientWidth; H = buehne.clientHeight; e = Math.min(innerWidth / 1440, innerHeight / 900); if (HW) { var a = HW.getBoundingClientRect(), z = buehne.getBoundingClientRect(), m = Math.max(1, new DOMMatrix(getComputedStyle(satz).transform).a); if (m > 1) return; e = 1; SX = .42 * a.width / 1000; SY = .5 * a.height / 985; FX = a.left - z.left + 344.5 * a.width / 1000; FY = a.top - z.top + 856 * a.height / 985; } c.width = Math.round(B * k); c.height = Math.round(H * k); max = Math.max(B / (184 * SX * e), H / (295 * SY * e)) * 1.3; letzt = -1; };
  (function () { var t = document.createElement('canvas'), y = t.getContext('2d'), ps = alle('#pp-sonne path'); t.width = t.height = 600; y.lineCap = 'round'; ps.forEach(function (p) { y.lineWidth = +p.getAttribute('stroke-width'); y.strokeStyle = p.getAttribute('stroke'); y.stroke(new Path2D(p.getAttribute('d'))); }); muster = x.createPattern(t, 'repeat'); })();
  var Q = { p: 0, frei: 0 };
  var male = function () {
    var p = Q.p * Q.frei; if (p === letzt) return; letzt = p; w.classList.toggle('o-fliegt', p > .001); w.classList.toggle('o-los', p > .05); w.classList.toggle('o-voll', p > .94); c.style.opacity = Math.min(1, p / .05); if (P) P.zu = p > .03;
    if (p <= .001) { G.set(satz, { clearProps: 'transform,transformOrigin' }); return; }
    var z = Math.min(1, p / .94), s = Math.pow(max, Math.pow(z, 1.35)), ziel = z * z * (3 - 2 * z), fx = HW ? FX : B - (1440 - FX) * e - (P && P.v ? P.v(e) : 0), fy = HW ? FY : H - (900 - FY) * e, cx = fx + (B / 2 - fx) * ziel, cy = fy + (H / 2 - fy) * ziel;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    if (z >= 1) { x.fillStyle = '#ffd257'; x.fillRect(0, 0, c.width, c.height); return; }
    // warmer Schein, der dem „o“ vorauseilt
    var g = x.createRadialGradient(cx * k, cy * k, 0, cx * k, cy * k, Math.max(B, H) * k * (.25 + z)); g.addColorStop(0, 'rgba(255,214,110,' + (.75 * Math.min(1, z * 1.7)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    var m = e * s * k; x.setTransform(m, 0, 0, m, cx * k - FX * m, cy * k - FY * m); x.transform(SX, 0, 0, SY, FX - 110 * SX, FY + 234 * SY); x.font = '1000px "Abril Fatface"';
    x.fillStyle = '#ffd257'; x.fillText('o', 0, 0); var li = Math.max(0, Math.min(1, (2.6 - s) / 1.5)); if (li > 0) { x.globalAlpha = li; x.fillStyle = muster; x.fillText('o', 0, 0); x.globalAlpha = 1; }
    G.set(satz, { scale: 1 + z * .16, transformOrigin: FX * e + 'px ' + FY * e + 'px' });
  };
  mass(); addEventListener('resize', function () { mass(); male(); });
  G.to(Q, { p: 1, ease: 'none', onUpdate: male, scrollTrigger: { trigger: weg, start: 'top top', end: 'bottom bottom', scrub: window.Fluss ? window.Fluss.scrub : .35 } });
  var warte = function () { if (w.dataset.fertig || !w.classList.contains('laeuft')) G.to(Q, { frei: 1, duration: .5, ease: 'sine.inOut', onUpdate: male }); else setTimeout(warte, 80); }; document.fonts.load('1000px "Abril Fatface"', 'o').then(warte, warte);

  /* ---- Szenen: Jede kommt über die vorige, das „o“ führt jedes Mal anders weiter ---- */
  // Ring als Lupe über der blauen Wand: Darin zeigt sie dieselben Fotos in Farbe (Ike, 31.12.2026). Wegpunkte [x in Einheiten, y als Anteil der Wand]. Mit Maus folgt er ihr und kehrt danach zurück
  function lupe(gl, wd, weg, start, ende, maus) {
    var fa = $('.gl-farbe', gl), ri = $('.gl-ring', gl), L = { p: 0 }, ax, ay, zx = 0, zy = 0, m = 0, zm = 0, aktiv = false;
    // Finalpass, ohne Maus: Wegpunkte sind die Gesichter der Fotos (x in Einheiten der Wand, --v). Die Lupe bleibt auf jedem Foto stehen und geht dann zügig zum nächsten, statt gleichmäßig über Ränder und Böden zu wandern. Ihre Größe wächst mit den Fotos
    var setz = function (d) { var k = maus ? Math.min(innerWidth / 1440, innerHeight / 900) : (innerWidth - 14) / 474, hoch = wd.clientHeight, n = weg.length - 1, f = Math.min(n - 1e-6, Math.max(0, L.p) * n), i = Math.floor(f), t = f - i, g = maus ? function (a) { var P = weg[Math.max(0, i - 1)][a], A = weg[i][a], B = weg[i + 1][a], C = weg[Math.min(n, i + 2)][a]; return A + .5 * t * (B - P + t * (2 * P - 5 * A + 4 * B - C + t * (3 * (A - B) + C - P))); } : function (a) { var u = Math.min(1, Math.max(0, (t - .3) / .4)); u = u * u * (3 - 2 * u); return weg[i][a] + (weg[i + 1][a] - weg[i][a]) * u; };
      var a = d ? 1 - Math.exp(-d / 150) : 1; m += (zm - m) * (d ? 1 - Math.exp(-d / 420) : 1); var x = g(0) * k * (1 - m) + zx * m, y = g(1) * hoch * (1 - m) + zy * m; if (ax === undefined) { ax = x; ay = y; } ax += (x - ax) * a; ay += (y - ay) * a;
      var rx = maus ? 164 * k : 123.6 * k, ry = maus ? 224 * k : 169 * k; fa.style.clipPath = 'ellipse(' + rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px at ' + ax.toFixed(1) + 'px ' + ay.toFixed(1) + 'px)'; ri.style.transform = 'translate3d(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px,0)'; };
    G.to(L, { p: 1, ease: 'none', scrollTrigger: { trigger: gl, start: start, end: ende, scrub: window.Fluss ? window.Fluss.scrub : .5 } });
    ST.create({ trigger: gl, start: maus ? 'top -70%' : 'top bottom', end: ende === '+=136%' ? '+=430%' : 'bottom top', onToggle: function (s) { aktiv = s.isActive; } });
    if (maus && matchMedia('(hover: hover) and (pointer: fine)').matches) { wd.addEventListener('pointermove', function (e) { var r = wd.getBoundingClientRect(); zx = e.clientX - r.left; zy = e.clientY - r.top; zm = 1; }, { passive: true }); wd.addEventListener('pointerleave', function () { zm = 0; }); addEventListener('wheel', function () { zm = 0; }, { passive: true }); }
    setz(0); G.ticker.add(function (t, d) { if (aktiv) setz(d); });
  }
  var sz = alle('.sz'), breit = matchMedia('(min-width: 900px)').matches; if (!breit && $('.gl-wand')) lupe($('.gl-wand'), $('.gl-wand'), [[113, .142], [353, .132], [353, .471], [113, .491], [113, .846], [353, .814]], 'top 41%', 'bottom 60%', 0);
  if (sz.length && breit && window.Fluss) { var F = window.Fluss, SC = F.scrub, ZU = F.zu;   // F: Übergänge zwischen den Kapiteln, siehe fluss.js. Ein Kapitel ist ab „top -80%“ ganz da
    var K = function () { return Math.min(innerWidth / 1440, innerHeight / 900); }, q = function (n) { return function () { return n * K(); }; };
    var rein = function (s, von, bis) { return { trigger: s, start: von || 'top -16%', end: bis || 'top -92%', scrub: .7, invalidateOnRefresh: true }; };
    // Auftritt einmal beim Erreichen, zurück beim Zurückscrollen. Startzustand fest gesetzt, damit ein Neuberechnen ihn nicht löscht
    var tritt = function (ziel, von, trigger, start, dauer, versatz) { var da = { duration: dauer * 1.3, ease: ZU, stagger: versatz || 0, overwrite: true }, weg = { duration: .55, ease: 'sine.inOut', overwrite: true };
      if ('autoAlpha' in von) { von.opacity = von.autoAlpha; delete von.autoAlpha; } Object.keys(von).forEach(function (n) { da[n] = n === 'opacity' ? 1 : 0; weg[n] = von[n]; }); G.set(ziel, von);   // Deckkraft statt Verstecken: Mit Tab bleibt alles erreichbar
      ST.create({ trigger: trigger, start: start, end: 'max', invalidateOnRefresh: true, onEnter: function () { G.to(ziel, da); }, onLeaveBack: function () { G.to(ziel, weg); } }); };
    // Satz: Zeilen steigen hinter ihrer Kante hoch
    tritt('.sa .ze > span', { yPercent: 112 }, '.s-satz', 'top 27%', 1, .09);
    tritt('.sa-rest, .sa-fakt', { autoAlpha: 0 }, '.s-satz', 'top 1%', .6);
    // Job: Buchstaben kommen aus der Tiefe, das Fenster geht auf
    G.timeline({ scrollTrigger: rein('.s-job', 'top -10%', 'top -104%') }).from('.jo-j', { y: q(190), ease: ZU }, 0).from('.jo-b', { y: q(280), ease: ZU }, 0).from('.jo-o', { scale: .8, y: q(110), ease: ZU }, 0).fromTo('.jo-bild', { scale: 1.4 }, { scale: 1.04, ease: ZU }, 0).from('.jo-der', { x: q(-90), ease: ZU }, .1).from('.jo-auf', { x: q(90), ease: ZU }, .1);
    tritt('.jo-intro, .jo-was', { autoAlpha: 0, y: q(34) }, '.s-job', 'top -42%', .8, .06);
    // Wo: das W schiebt von links, das „o“ rollt dagegen
    G.timeline({ scrollTrigger: rein('.s-wo', 'top -14%', 'top -122%') }).from('.wo-w', { x: q(-200), ease: ZU }, 0).from('.wo-o', { x: q(300), rotation: 12, ease: ZU }, 0).from('.wo-1', { x: q(190), ease: ZU }, .1).from('.wo-3', { x: q(260), ease: ZU }, .1).from('.wo-2', { opacity: 0, duration: .3, ease: 'sine.inOut' }, .22);
    tritt('.wo-4, .wo-5', { autoAlpha: 0, y: q(34) }, '.s-wo', 'top -78%', .8, .08);
    // Wann: Die Sonne zieht über die Saison und wird das „o“ in Oktober
    // Liegt das „o“ hinter „Die Saison läuft von“ oder „bis“, wird die Schrift genau in seiner Form dunkel (Überdruck). So bleibt sie an jeder Stelle lesbar. d = Umriss des „o“ aus der Abril, 1000 Einheiten je Schrifthöhe
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="wn-schnitt"><path clip-rule="evenodd" d="M524 649L524 666L523 682L521 698L518 715L514 731L509 747L504 763L497 778L489 793L480 807L469 821L457 833L445 844L431 854L416 862L401 870L385 876L369 881L353 885L337 888L321 890L305 892L289 893L273 893L257 893L241 893L225 891L209 889L193 886L177 882L161 877L145 871L130 864L115 856L101 846L87 835L75 823L64 810L54 796L46 780L38 765L32 749L28 733L24 716L21 699L19 683L18 666L17 649L17 632L18 616L20 599L23 582L26 565L31 549L37 533L44 517L53 502L62 487L74 474L86 461L99 450L113 440L128 431L143 423L159 416L175 411L191 406L207 403L224 400L240 398L257 397L273 397L290 397L307 398L323 399L340 401L357 404L373 408L390 413L406 419L422 427L437 435L452 446L465 457L477 471L487 485L496 500L504 516L510 533L515 549L519 566L521 583L523 599L524 616L525 633ZM333 649L333 653L333 657L333 661L333 665L333 669L333 674L333 678L333 683L333 689L333 694L333 701L332 708L332 716L332 726L332 737L332 750L331 766L330 785L328 809L323 833L314 853L302 866L288 873L273 875L259 874L245 868L232 856L223 837L216 817L213 796L211 775L210 758L210 744L210 732L209 722L209 713L210 705L209 698L209 692L209 686L209 681L209 676L209 671L209 666L209 662L209 658L209 653L209 649L209 645L209 641L209 636L209 632L209 627L209 623L209 618L209 612L209 606L209 600L210 593L209 585L209 576L210 566L210 555L211 540L212 524L213 504L216 481L222 456L231 436L244 423L258 417L273 415L289 417L303 425L315 440L323 464L327 490L330 513L331 533L332 548L332 561L332 572L332 582L332 590L333 597L333 604L333 609L333 615L333 620L333 625L333 629L333 633L333 637L333 641L333 645Z"/></clipPath></svg>');
    ['.wn-saison', '.wn-bis'].forEach(function (n) { var e = $(n), h = document.createElement('span'); h.className = 'wn-dunkel'; h.appendChild(e.cloneNode(true)); e.after(h); });
    var bahn = { t: 0 }, sonne = $('.wn-sonne'), schnitt = $('#wn-schnitt path'), laufe = function () { var t = bahn.t, k = K(), b = t * t * (3 - 2 * t), f = 340 * k, w = .543 * f, x = (b - 1) * 560 * k, y = (-Math.sin(Math.PI * Math.min(1, t * .86 + .14)) * 510 - (1 - t) * 40) * k, s = 1.25 - .25 * t; G.set(sonne, { x: x, y: y, scale: s });
      schnitt.setAttribute('transform', 'translate(' + (645.6 * k + w / 2 * (1 - s) + x).toFixed(2) + ' ' + (402 * k + f / 2 * (1 - s) + y).toFixed(2) + ') scale(' + (s * f / 1000).toFixed(5) + ')'); };
    G.set('.wn-abend', { opacity: .55 }); G.set('.wn-nacht', { opacity: 0 }); laufe();
    G.timeline({ scrollTrigger: { trigger: '.s-wann', start: 'top -12%', endTrigger: '.s-nacht', end: 'top 62%', scrub: SC, invalidateOnRefresh: true } }).to(bahn, { t: 1, ease: 'none', duration: 1, onUpdate: laufe }, 0).to('.wn-abend', { opacity: 1, ease: 'none', duration: .45 }, .3).to('.wn-nacht', { opacity: .8, ease: 'none', duration: .4 }, .62);
    G.timeline({ scrollTrigger: rein('.s-wann', 'top -8%', 'top -64%') }).from('.wn-april', { y: q(260), ease: ZU }, 0).from('.wn-okt', { y: q(380), ease: ZU }, 0).from('.wn-bis', { x: q(260), opacity: 0, ease: ZU }, .1);
    tritt('.wn-tx', { autoAlpha: 0, y: q(34) }, '.s-wann', 'top -56%', .9);
    // Nacht: Wir fliegen in die Sonne, dahinter ist es dunkel
    var na = $('.s-nacht'), ort = function () { var k = K(); na.style.setProperty('--ox', innerWidth / 2 + (646 + 92 - 720) * k + 'px'); na.style.setProperty('--oy', innerHeight / 2 + (402 + 196 - 450) * k + 'px'); }; ort(); addEventListener('resize', ort);
    tritt('.na-1, .na-3, .s-nacht .mk', { autoAlpha: 0, y: q(40) }, na, 'top+=44% top', .7, .06);
    tritt('.na-2', { yPercent: 105 }, na, 'top+=38% top', .8);
    // Taschenlampe: ruht erst auf den Gesichtern, wandert dann von allein mit Pausen, bis Maus oder Finger übernimmt
    var li = { x: 50, y: 28 }, setze = function () { na.style.setProperty('--lx', li.x + '%'); na.style.setProperty('--ly', li.y + '%'); }, wandert = G.timeline({ repeat: -1, yoyo: true, onUpdate: setze }).to({}, { duration: 2.2 }).to(li, { x: 78, y: 30, duration: 2.4, ease: 'sine.inOut' }).to({}, { duration: 1.6 }).to(li, { x: 24, y: 30, duration: 3.4, ease: 'sine.inOut' }).to({}, { duration: 1.6 }), selbst = false;
    ST.create({ trigger: na, start: 'top top', end: '+=220%', onToggle: function (t) { selbst = false; wandert.paused(!t.isActive); } }); wandert.pause();
    var leuchte = function (ev) { if (!selbst) { selbst = true; wandert.pause(); } G.to(li, { x: ev.clientX / innerWidth * 100, y: ev.clientY / innerHeight * 100, duration: .45, ease: 'power3.out', overwrite: true, onUpdate: setze }); };
    na.addEventListener('pointermove', leuchte, { passive: true }); na.addEventListener('pointerdown', leuchte, { passive: true });
    // Verdienst: Die Nullen rollen wie Münzen herein
    G.timeline({ scrollTrigger: rein('.s-geld', 'top -4%', 'top -50%') }).from('.ge-3', { y: q(380), ease: ZU }, 0).from('.ge-e', { y: q(560), ease: ZU }, 0).from('.ge-n1', { x: q(620), rotation: 36, ease: ZU }, .05).from('.ge-n2', { x: q(620), rotation: 36, ease: ZU }, .16);
    tritt('.ge-2, .ge-4', { x: q(-80), autoAlpha: 0 }, '.s-geld', 'top -31%', .6, .06);
    tritt('.ge-1, .ge-los, .ge-ohne', { y: q(50), autoAlpha: 0 }, '.s-geld', 'top -48%', .8, .06);
    // Bonus: Das Bändchen legt sich um, der Schriftzug läuft mit
    G.timeline({ scrollTrigger: rein('.s-bonus') }).from('.bo-b', { x: q(-240), ease: ZU }, 0).from('.bo-n', { x: q(400), ease: ZU }, 0).from('.bo-o', { scale: 1.35, rotation: -24, y: q(120), ease: ZU }, 0).from('.bo-1', { x: q(-360), ease: ZU }, .1);
    tritt('.bo-t', { autoAlpha: 0, y: q(50) }, '.s-bonus', 'top -58%', .9);
    // Vor Ort: Das Plakat wird angeschlagen, der Ring zieht sich um das Team zu und wird das „O“
    G.timeline({ scrollTrigger: rein('.s-ort', 'top -2%', 'top -74%') }).from('.or-plakat', { x: q(-300), y: q(90), rotation: -8, ease: ZU, duration: .8 }, 0).from('.or-rt', { x: q(420), ease: ZU, duration: .8 }, .06).from('.or-rt s', { x: q(520), rotation: 16, transformOrigin: '50% 100%', ease: ZU, duration: .36 }, .64).from('.or-1', { x: q(120), ease: ZU, duration: .7 }, .12).from('.or-2', { opacity: 0, duration: .2 }, .55).from('.or-o', { scale: 1.4, rotation: 20, ease: 'power2.inOut', duration: .56 }, .44).from('.or-o', { opacity: 0, ease: 'none', duration: .07 }, .44).fromTo('.or-blau', { clipPath: 'ellipse(0% 0%)' }, { clipPath: 'ellipse(50% 50%)', ease: ZU, duration: .3 }, .9);
    G.to('.or-kuehl', { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.s-galerie', start: 'top 78%', end: 'top 50%', scrub: SC } });
    tritt('.or-t, .or-e', { autoAlpha: 0, y: q(50) }, '.s-ort', 'top -60%', .9, .1);
    // Galerie: Die Wand schiebt sich herein, die Spalten laufen gegeneinander. Der Ring zeigt die Farbe darunter
    var gl = $('.s-galerie'), wd = $('.gl-wand'); gl.classList.add('lebt');
    G.timeline({ scrollTrigger: rein(gl) }).from(wd, { x: q(260), ease: ZU }, 0).from('.gl-1', { x: q(-260), ease: ZU }, 0).from('.gl-2', { x: q(-340), ease: ZU }, .08).from('.gl-3', { x: q(-340), ease: ZU }, .16).from('.gl-4', { y: q(120), ease: ZU }, .1);
    var v = function (n) { return function () { return n * innerHeight / 900; }; };
    [['odd', 0, -94], ['even', -94, 0]].forEach(function (a) { G.fromTo('.gl-sp:nth-child(' + a[0] + ')', { y: v(a[1]) }, { y: v(a[2]), ease: 'none', scrollTrigger: { trigger: gl, start: 'top -72%', end: '+=215%', scrub: SC, invalidateOnRefresh: true } }); });
    lupe(gl, wd, [[-60, .3], [250, .3], [560, .62], [230, .74], [330, .42]], 'top -76%', '+=136%', 1);
    // Fragen: Der Mond geht mit dem Fragezeichen auf
    var fq = $('.s-fragen'); fq.classList.add('lebt');
    G.timeline({ scrollTrigger: rein(fq, 'top -6%', 'top -56%') }).from('.fq-z', { y: q(260), rotation: -14, ease: ZU }, 0).from('.fq-schein', { y: q(260), opacity: .2, ease: ZU }, 0).from('.fq-1', { x: q(70), ease: ZU }, 0).from('.fq-2', { x: q(90), ease: ZU }, .06).from('.fq-3', { x: q(110), ease: ZU }, .12);
    tritt('.fq-liste details', { y: q(60), autoAlpha: 0 }, fq, 'top -34%', .7, .05); tritt('.fq-wa', { y: q(40), autoAlpha: 0 }, fq, 'top -44%', .8);
    var mondlicht = G.fromTo('.fq-glanz', { xPercent: -.5, opacity: .75 }, { xPercent: .5, opacity: 1, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true });
    ST.create({ trigger: fq, start: 'top bottom', end: '+=380%', onToggle: function (s) { s.isActive ? mondlicht.play() : mondlicht.pause(); } });
    // Ablauf: Die Zahlen rollen durch das „o“, der Ring füllt sich, innen wird es heller. Beim letzten Schritt weicht das Gelb dem kühlen Himmel
    var ab = $('.s-ablauf'), li = alle('.ab-li'), zz = alle('.ab-z u'), bb = alle('.ab-b'), jetzt = -2; ab.classList.add('lebt');
    var schritt = function (n, dauer) { if (n === jetzt) return; jetzt = n; var d = dauer === undefined ? 1 : dauer;
      li.forEach(function (e, i) { G.to(e, i === n ? { opacity: 1, y: 0, duration: 1.05 * d, delay: .2 * d, ease: ZU, overwrite: true } : { opacity: 0, y: (i < n ? -70 : 90) * K(), duration: .4 * d, ease: 'sine.inOut', overwrite: true }); e.style.pointerEvents = i === n ? '' : 'none'; });
      zz.forEach(function (e, i) { G.to(e, { yPercent: (i - Math.max(0, n)) * 112, duration: 1.15 * d, ease: ZU, overwrite: true }); }); bb.forEach(function (e, i) { G.to(e, { opacity: i <= Math.max(0, n) ? 1 : 0, duration: .8 * d, ease: 'sine.inOut', overwrite: true }); });
      var i = Math.max(0, n), hin = function (z, w) { G.to(z, Object.assign({ duration: 1.3 * d, ease: 'sine.inOut', overwrite: 'auto' }, w)); };
      hin('.ab-morgen', { opacity: i === 0 ? 1 : 0 }); hin('.ab-dunst', { opacity: i === 1 || i === 2 ? 1 : 0 }); hin('.ab-gold', { opacity: [0, .3, 1, 0][i] }); hin('.ab-licht', { opacity: [.4, .75, 1, .35][i] }); hin('.ab-glanz', { opacity: [.35, .7, 1, .3][i] }); };
    schritt(-1, 0);
    ST.create({ trigger: '.s-haus', start: 'top bottom', once: true, onEnter: function () { ['ab-see', 'ab-glanz', 'ab-wolken', 'gl-see'].forEach(function (n) { var b = new Image(); b.src = '/my-mallorca-summer-vorschau/probe/bilder/' + n + '.webp'; if (b.decode) b.decode().catch(function () {}); }); } });
    // Licht wächst mit dem Weg, Wolken ziehen, das Wasser glitzert nur, solange die Szene im Bild ist
    G.fromTo('.ab-licht', { scale: .45, y: q(150) }, { scale: 1.12, y: 0, ease: 'none', scrollTrigger: { trigger: ab, start: 'top -10%', end: '+=300%', scrub: SC, invalidateOnRefresh: true } });
    G.fromTo('.ab-wolken', { xPercent: 1.6 }, { xPercent: -1.6, ease: 'none', scrollTrigger: { trigger: ab, start: 'top bottom', end: '+=480%', scrub: SC } });
    var wasser = G.fromTo('.ab-glanz', { xPercent: -.7 }, { xPercent: .7, duration: 3.6, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true });
    ST.create({ trigger: ab, start: 'top bottom', end: '+=520%', onToggle: function (s) { s.isActive ? wasser.play() : wasser.pause(); } });
    G.timeline({ scrollTrigger: rein('.s-ablauf') }).from('.ab-s', { x: q(-300), ease: ZU }, 0).from('.ab-o', { x: q(420), rotation: 60, ease: ZU }, 0).from('.ab-1', { x: q(-400), ease: ZU }, .1).from('.ab-2', { y: q(200), ease: ZU }, .05);
    var zaehl = function (s) { schritt(s.progress <= 0 && !s.isActive ? -1 : Math.min(3, Math.floor(Math.max(0, s.progress - .04) / .96 * 4))); };
    ST.create({ trigger: ab, start: 'top -62%', end: '+=246%', onUpdate: zaehl, onToggle: zaehl, onRefresh: zaehl });
    G.fromTo('.ab-lauf', { strokeDashoffset: 100 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: ab, start: 'top -62%', end: '+=226%', scrub: SC } });
    tritt('.ab-los', { autoAlpha: 0, y: q(40) }, ab, 'top -60%', .9);
    // Unterkunft
    G.timeline({ scrollTrigger: rein('.s-haus', 'top -8%', 'top -66%') }).fromTo('.ha-foto img', { scale: 1.2 }, { scale: 1.02, ease: 'power1.out' }, 0).fromTo('.ha-1 h3', { x: q(150), '--vx': 150 }, { x: 0, '--vx': 0, ease: ZU }, 0).from('.ha-18', { y: q(240), ease: ZU }, .2);
    tritt('.ha-1 p, .ha-2 .mk, .ha-m, .ha-j, .ha-t', { autoAlpha: 0, y: q(34) }, '.s-haus', 'top -36%', .7, .05);
    // Allein anreisen: erst kühler, leerer Himmel. Die Kamera fährt zurück, mit dem Team kommt die Farbe
    var al = $('.s-allein'), lo = $('.s-los'), bild = $('.al-bild'); al.classList.add('lebt'); lo.classList.add('lebt');
    ST.create({ trigger: '.s-wann', start: 'top bottom', once: true, onEnter: function () { alle('.s-geld img, .s-bonus img, .ha-foto img, .s-ort img, .s-galerie img, .ab-b, .al-foto, .lo-team img').forEach(function (i) { i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); } });   // Foto früh bereitlegen, damit nichts stockt
    G.timeline({ scrollTrigger: { trigger: al, start: 'top -20%', end: '+=175%', scrub: SC, invalidateOnRefresh: true, onUpdate: function (s) { bild.style.setProperty('--dunst', Math.max(0, 1 - s.progress / .42).toFixed(3)); } } })
      .fromTo('.al-foto', { scale: 1.95 }, { scale: 1, ease: 'sine.inOut', duration: .82 }, .12).fromTo('.al-kalt, .al-kuehl', { opacity: 1 }, { opacity: 0, ease: 'sine.inOut', duration: .42 }, .4).to({}, { duration: .06 }, .94);
    tritt('.al-1, .al-2, .al-3', { y: q(60), autoAlpha: 0 }, al, 'top -31%', .7, .06);
    tritt('.al-4, .al-5, .al-6', { y: q(90), autoAlpha: 0 }, al, function () { return 'top+=' + Math.round(innerHeight * 1.62) + ' top'; }, .9, .1);
    // Schluss: Das Bild zieht sich um das Team zusammen und wird das „o“ in Saison. Dann ist das „o“ leer: Platz für dich
    var S = { t: 0 }, team = $('.lo-team'), tb = $('.lo-team img'), glatt = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, zieh = function () {
      var t = S.t, k = K(), W = innerWidth, H = innerHeight, bw = Math.max(2.4 * H, W), bh = bw / 2.4, e = glatt(t), cx = W / 2 + 281 * k, cy = H / 2 - 33 * k, mx = W / 2 + (cx - W / 2) * e, my = H * .5 + (cy - H * .5) * e, z = Math.pow(1 - e, 1.5);
      var rx = 169 * k + (W * .74 - 169 * k) * z, ry = 259 * k + (H * .74 - 259 * k) * z, px = .602, ax = (W - bw) / 2 + px * bw, hx = ax + (cx - ax) * e, unten = Math.min(H, my + ry) + e, oben = Math.max(0, my - ry), s = 1 + (.86 * 900 * k / bh - 1) * e;
      s = Math.max(s, (unten - oben) / bh, (hx - Math.max(0, mx - rx)) / (px * bw), (Math.min(W, mx + rx) - hx) / ((1 - px) * bw)); if (t <= .001) s = 1;   // Bildrand bleibt außerhalb des Ausschnitts
      team.style.clipPath = t <= .001 ? 'none' : 'ellipse(' + rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px at ' + mx.toFixed(1) + 'px ' + my.toFixed(1) + 'px)'; G.set(tb, { x: hx - px * bw * s - (W - bw) / 2, y: unten - bh * s - (H - bh), scale: s }); };
    zieh(); addEventListener('resize', zieh);
    G.to('.s-allein .fl', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: lo, start: 'top 45%', end: 'top 12%', scrub: true } });
    G.timeline({ scrollTrigger: { trigger: lo, start: 'top top', end: '+=140%', scrub: SC, invalidateOnRefresh: true } })
      .to(S, { t: 1, ease: 'none', duration: .62, onUpdate: zieh }, 0).from('.lo-2', { x: q(-420), ease: ZU, duration: .5 }, .12).from('.lo-3', { x: q(420), ease: ZU, duration: .5 }, .12)
      .from('.lo-1', { y: q(-160), opacity: 0, ease: ZU, duration: .3 }, .38).from('.lo-4', { y: q(120), opacity: 0, ease: ZU, duration: .3 }, .42).from('.lo-t', { y: q(60), opacity: 0, ease: ZU, duration: .28 }, .48)
      .to(team, { opacity: 0, ease: 'sine.inOut', duration: .16 }, .76).from('.lo-o svg, .lo-o b, .lo-o i', { y: q(36), opacity: 0, ease: ZU, duration: .14, stagger: .02 }, .82);
    F.start();
    // Fuß: Das Schlussbild hebt sich wie ein Vorhang, dahinter liegt das Meer. Die Sonne sinkt in den Schriftzug
    if ($('.fs')) { G.timeline({ scrollTrigger: { trigger: '.fs', start: 'top bottom', end: 'bottom bottom', scrub: SC, invalidateOnRefresh: true } })
        .fromTo('.fs-buehne', { y: function () { return -innerHeight * .34; } }, { y: 0, ease: 'none', duration: 1 }, 0).fromTo('.fs', { '--saum': 1 }, { '--saum': 0, ease: 'power2.in', duration: 1 }, 0).fromTo('.fs-o', { y: q(-300) }, { y: 0, ease: 'sine.out', duration: .8 }, .2).fromTo('.fs-schein, .fs-glanz', { opacity: .15 }, { opacity: 1, ease: 'sine.in', duration: .7 }, .3).fromTo('.fs-spiegel', { opacity: 0 }, { opacity: .3, ease: 'none', duration: .3 }, .7);
      tritt('.fs-h > *', { y: q(50), opacity: 0 }, '.fs', 'top 45%', .9, .08); tritt('.fs-wege li', { y: q(40), opacity: 0 }, '.fs', 'top 40%', .8, .08); }
    // Tiefe unter der Maus
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) { var tief = alle('.sz [data-t]').map(function (x) { return { x: x, t: +x.dataset.t }; }), px = 0, py = 0, ax = 0, ay = 0;
      addEventListener('pointermove', function (ev) { px = ev.clientX / innerWidth - .5; py = ev.clientY / innerHeight - .5; }, { passive: true });
      G.ticker.add(function (t, d) { if (Math.abs(px - ax) + Math.abs(py - ay) < .0006) return; var a = 1 - Math.exp(-d / 220); ax += (px - ax) * a; ay += (py - ay) * a; var k = K(); tief.forEach(function (o) { o.x.style.translate = (-ax * o.t * 2 * k).toFixed(2) + 'px ' + (-ay * o.t * 1.4 * k).toFixed(2) + 'px'; }); }); }
  }

  /* ---- Licht auf dem Wasser folgt Maus oder Finger ---- */
  if (P && P.Z) { var Z = P.Z, zx = 0, zy = 0, zs = 0; Z.mx = Z.my = Z.ms = 0;
    var folgt = function (ev) { var r = buehne.getBoundingClientRect(); zx = (ev.clientX - r.left - (B - 472 * e - P.v(e))) / (900 * e); zy = (ev.clientY - r.top - (H - 772 * e)) / (900 * e); if (Z.ms < .02) { Z.mx = zx; Z.my = zy; } zs = 1; };
    buehne.addEventListener('pointermove', folgt, { passive: true }); buehne.addEventListener('pointerdown', folgt, { passive: true }); buehne.addEventListener('pointerleave', function () { zs = 0; }); buehne.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') zs = 0; }); buehne.addEventListener('pointercancel', function () { zs = 0; });
    G.ticker.add(function (t, d) { var a = 1 - Math.exp(-d / 170); Z.mx += (zx - Z.mx) * a; Z.my += (zy - Z.my) * a; Z.ms += (zs - Z.ms) * (1 - Math.exp(-d / 320)); }); }
})();

// Bewegung am Handy: Jedes Kapitel setzt sich beim Scrollen zusammen wie am Computer, aber ohne Festhalten. Der Finger führt, nichts läuft davon.
// Nur Verschieben, Drehen, Größe und Deckkraft. Ohne GSAP oder bei reduzierter Bewegung steht alles fertig da.
(function () {
  'use strict';
  var G = window.gsap, ST = window.ScrollTrigger, $ = function (s) { return document.querySelector(s); }, alle = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  if (!G || !ST || !$('.sz') || !matchMedia('(max-width: 899.98px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&](ruhe|still)\b/.test(location.search)) return;
  var w = function (n) { return function () { return n * innerWidth / 100; }; }, aus = 'power2.out';
  var bau = function (t, von, bis) { return G.timeline({ defaults: { ease: aus }, scrollTrigger: { trigger: t, start: von || 'top 98%', end: bis || 'top 54%', scrub: .45, invalidateOnRefresh: true } }); };
  // einmal hereinkommen, für kleine Texte und Knöpfe
  var tritt = function (z, von) { alle(z).forEach(function (e) { G.from(e, Object.assign({ opacity: 0, y: 34, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } }, von || {})); }); };
  // 1 Satz: steht sofort ganz und kräftig da. Nur die drei betonten Wörter setzen sich beim Scrollen fest
  alle('.sa .ze b:not(.nb)').forEach(function (e) { bau(e, 'top 100%', 'top 72%').from(e, { x: w(7) }, 0); });
  // 2 Job: J und B schieben sich an das Fenster, das Fenster geht auf
  bau('.s-job h2').from('.jo-der', { x: w(-60) }, 0).from('.jo-j', { x: w(-70) }, 0).from('.jo-b', { x: w(80) }, 0).from('.jo-o', { scale: .35, rotation: -24 }, 0).fromTo('.jo-bild', { scale: 1.6 }, { scale: 1.04 }, 0).from('.jo-auf', { x: w(70) }, .15);
  // 3 Wo: Das „o“ rollt gegen das W
  bau('.s-wo h3').from('.wo-w', { x: w(-70) }, 0).from('.wo-o', { x: w(110), rotation: 170 }, 0); bau('.wo-1', 'top 96%', 'top 55%').from('.wo-1', { x: w(60) }, 0).from('.wo-2', { autoAlpha: 0 }, .1).from('.wo-3', { x: w(80) }, .1);
  // 4 Wann: Die Sonne zieht im Bogen über die Saison und wird das „o“ in Oktober. Dabei wird es Abend
  // Finalpass: Die Sonne steht rechts neben „April“, sinkt durch den freien Raum neben „bis“ und setzt sich von oben in „Oktober“. Sie liegt in keiner Phase auf einer Zeile. Der Weg wird aus der Lage der Wörter gerechnet und stimmt darum bei jeder Breite
  var b = { t: 0 }, so = $('.wn-platz'), okt = $('.wn-okt'), wg = null, ort = function (e) { var x = 0, y = 0, n = e; while (n && !n.matches('.s-wann')) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight }; };
  var mess = function () { var a = ort($('.wn-april')), o = ort(okt), p = ort(so), W = innerWidth, cx = p.x + p.w / 2, cy = o.y + o.h * .62, gy = (a.y + a.h * .772 + o.y + o.h * .14) / 2, s0 = Math.max(1, Math.min(1.7, (W - a.x - a.w - 8) / p.w)), bx = Math.min(W - p.w * s0 / 2 - 4, (a.x + a.w + W) / 2 + 2); wg = { cx: cx, cy: cy, p0: [bx, a.y + a.h * .5], c1: [bx, gy], m: [(bx + cx) / 2, gy], c2: [cx, gy], s0: s0 }; };
  var kurve = function (A, B, C, u, i) { return (1 - u) * (1 - u) * A[i] + 2 * (1 - u) * u * B[i] + u * u * C[i]; };
  var zieh = function () { if (!wg) mess(); var t = b.t, u = t < .5 ? t * 2 : t * 2 - 1, A = t < .5 ? wg.p0 : wg.m, B = t < .5 ? wg.c1 : wg.c2, C = t < .5 ? wg.m : [wg.cx, wg.cy]; G.set(so, { x: kurve(A, B, C, u, 0) - wg.cx - (+G.getProperty(okt, 'x') || 0), y: kurve(A, B, C, u, 1) - wg.cy, scale: wg.s0 - (wg.s0 - 1) * Math.pow(t, .8), transformOrigin: '50% 62%' }); };
  ST.addEventListener('refreshInit', function () { wg = null; });
  G.set('.wn-nacht', { opacity: 0 }); G.set('.wn-abend', { opacity: 0 });
  // „bau“ zuerst: Der Weg der Sonne gleicht das Hereinschieben von „Oktober“ aus
  bau('.s-wann .wn').from('.wn-april', { x: w(-90) }, 0).from('.wn-bis', { x: w(60) }, .1).from('.wn-okt', { x: w(-40) }, .1).eventCallback('onUpdate', function () { zieh(); });
  G.timeline({ scrollTrigger: { trigger: okt, start: 'top 112%', end: 'top 70%', scrub: .5, invalidateOnRefresh: true } }).to(b, { t: 1, ease: 'none', duration: 1, onUpdate: zieh }, 0).to('.wn-abend', { opacity: 1, ease: 'none', duration: .6 }, .4).to('.s-wann', { '--abend': 1, ease: 'none', duration: .6 }, .4); zieh();
  // 5 Nacht: Das Scrollen führt die Taschenlampe
  var na = $('.s-nacht'), li = { x: 14, y: 24 }, setz = function () { na.style.setProperty('--lx', li.x.toFixed(1) + '%'); na.style.setProperty('--ly', li.y.toFixed(1) + '%'); }; na.style.setProperty('--lr', '92px'); setz();
  G.timeline({ defaults: { ease: 'sine.inOut', onUpdate: setz }, scrollTrigger: { trigger: na, start: 'top 60%', end: 'top -55%', scrub: .6 } }).to(li, { x: 50, y: 40, duration: .8 }).to({}, { duration: .7 }).to(li, { x: 80, y: 30, duration: .9 }).to({}, { duration: .5 });
  bau('.na-1', 'top 96%', 'top 60%').from('.na-1', { x: w(-50), autoAlpha: 0 }, 0).from('.na-2', { x: w(70) }, .1);
  // 6 Verdienst: Die Nullen rollen wie Münzen herein
  bau('.ge', 'top 86%', 'top 30%').from('.ge-2', { x: w(-60), autoAlpha: 0 }, 0).from('.ge-3', { y: 260 }, 0).from('.ge-n1', { x: w(120), rotation: 340 }, .05).from('.ge-n2', { x: w(120), rotation: 340 }, .16).from('.ge-e', { x: w(110) }, .24).from('.ge-4', { x: w(-40), autoAlpha: 0 }, .36);
  tritt('.ge-los', { y: 60, scale: .9 });
  // 6b Bonus
  bau('.bo').from('.bo-1', { x: w(-70) }, 0).from('.bo-b', { x: w(-60) }, 0).from('.bo-o', { scale: 2.1, rotation: -60 }, 0).from('.bo-n', { x: w(90) }, 0);
  // 7 Unterkunft, ab 18
  G.fromTo('.ha-foto img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.s-haus', start: 'top bottom', end: 'top -20%', scrub: .4 } }); bau('.ha-1', 'top 96%', 'top 58%').from('.ha-1 h3', { x: w(80) }, 0); bau('.ha-2', 'top 90%', 'top 50%').from('.ha-m', { x: w(-60) }, 0).from('.ha-18', { y: 130, autoAlpha: 0 }, .05).from('.ha-j', { x: w(60) }, .1);
  G.fromTo('.or-kuehl', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.or-plakat', start: 'top 22%', end: 'top -6%', scrub: .4 } });
  // 7b Vor Ort: Das Plakat wird angeschlagen, der Ring zieht sich zu
  bau('.or-plakat', 'top 98%', 'top 38%').from('.or-plakat', { rotation: -9, x: w(-46), y: 60 }, 0); bau('.or').from('.or-1', { x: w(40) }, 0).from('.or-2', { autoAlpha: 0 }, .2).from('.or-ort', { x: w(64) }, 0);   // Bild und „rt“ kommen als ein Wort
  bau('.gl').from('.gl-1', { x: w(-60) }, 0).from('.gl-2', { x: w(-90) }, .05).from('.gl-3', { x: w(90) }, .1).from('.gl-4', { x: w(-50) }, .2);
  // Fragen: Der Mond geht auf
  G.from('.fq-z', { y: 190, rotation: -24, ease: aus, scrollTrigger: { trigger: '.s-fragen', start: 'top 80%', end: 'top 8%', scrub: .5 } }); bau('.fq').from('.fq-1', { x: w(60) }, 0).from('.fq-2', { x: w(90) }, .06).from('.fq-3', { x: w(60), autoAlpha: 0 }, .14);
  // Ablauf: Der Ring füllt sich, die vier Schritte kommen einzeln
  bau('.ab').from('.ab-s', { x: w(-60) }, 0).from('.ab-o', { x: w(100), rotation: 200 }, 0).from('.ab-1', { x: w(-70) }, .1).from('.ab-2', { x: w(80) }, .14); G.fromTo('.ab-lauf', { strokeDashoffset: 100 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.ab', start: 'top 40%', end: 'top -20%', scrub: .4 } });
  alle('.ab-li').forEach(function (l) { bau(l, 'top 94%', 'top 66%').from(l.querySelector('.ab-n'), { scale: .4, rotation: -30, autoAlpha: 0 }, 0).from(l.querySelector('h3'), { x: w(46) }, 0).from(l.querySelector('.tx'), { autoAlpha: 0, y: 26 }, .2); });
  // Allein: Die Kamera fährt zurück, man sieht das ganze Team
  G.fromTo('.al-warm', { scale: 1.5 }, { scale: 1, ease: 'none', transformOrigin: '50% 72%', scrollTrigger: { trigger: '.s-allein', start: 'top 90%', end: 'top -12%', scrub: .4 } }); bau('.al-h', 'top 94%', 'top 60%').from('.al-1', { x: w(-50) }, 0).from('.al-2', { x: w(-50) }, .06).from('.al-3', { x: w(60) }, .06); bau('.al-p', 'top 94%', 'top 60%').from('.al-4', { x: w(-50) }, 0).from('.al-5', { x: w(60) }, .06);
  // Schluss: Der leere Platz im „o“ springt auf
  bau('.s-los .fl', 'top 90%', 'top 26%').from('.lo-1', { x: w(-60) }, 0).from('.lo-2', { x: w(-70) }, 0).from('.lo-3', { x: w(60) }, 0).from('.lo-4', { x: w(80) }, .14); tritt('.lo-m', { y: 60, scale: .9 });
  // Schluss (31.12.2026): Die Gruppe aus dem Kapitel davor sitzt im „o“. Es kommt groß und quer herein, richtet sich auf, setzt sich ins Wort
  // und gibt das WhatsApp-Zeichen frei. Das Foto bleibt dabei aufrecht. Ohne dieses Skript steht nur das Zeichen da.
  (function () { var o = $('.lo-o'); if (!o) return; var b = document.createElement('i'); b.className = 'lo-bild'; b.setAttribute('aria-hidden', 'true'); o.insertBefore(b, o.firstChild); G.set(b, { opacity: 1 });
    G.timeline({ defaults: { ease: 'power1.inOut', duration: 1 }, scrollTrigger: { trigger: '.s-los .fl', start: 'top 72%', end: 'top 22%', scrub: .45, invalidateOnRefresh: true } })
      .from(o, { scale: 2.4, rotation: 78, x: w(-13) }, 0).from(b, { rotation: -78, scale: 1.18 }, 0).to(b, { opacity: 0, duration: .26, ease: 'none' }, .7).from('.lo-o svg', { scale: 0, rotation: -60, duration: .32, ease: aus }, .68); })();
  // Fuß: Die Sonne sinkt in den Schriftzug
  bau('.fs-himmel .fs-marke', 'top 98%', 'top 62%').from('.fs-o', { y: -190 }, 0).from('.fs-schein', { opacity: .2 }, 0); tritt('.fs-h > *, .fs-wege li');
  // Fragen: Klappt darüber eine offene Antwort zu, bleibt die angetippte Zeile trotzdem unter dem Finger stehen. Eigenes Scrollen beendet das sofort
  alle('.fq-liste summary').forEach(function (s) { s.addEventListener('click', function () { var auf = $('.fq-liste details[open]'); if (!auf || !(auf.compareDocumentPosition(s.parentNode) & 4)) return; var y = s.getBoundingClientRect().top, bis = performance.now() + 620, stopp = function () { bis = 0; }; ['touchmove', 'wheel'].forEach(function (n) { addEventListener(n, stopp, { once: true, passive: true }); });
    (function halte() { var d = s.getBoundingClientRect().top - y; if (performance.now() > bis) return; if (Math.abs(d) > .5) scrollBy({ top: d, behavior: 'instant' }); requestAnimationFrame(halte); })(); }); });
  tritt('.sz .tx:not(.sa-fakt):not(.fq-liste .tx):not(.ab-li .tx), .sz .mk, .ab-los, .fq-wa, .fq-liste details');
  document.fonts.ready.then(function () { ST.refresh(); });
})();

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
