// Bingkai jari (jendela filter di antara dua tangan) dan kerangka tangan berlabel.
import * as T from '../vendor/three/three.module.js';
const H = 10, A = 4 / 3, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const world = p => new T.Vector3((p.x - 2 / 3) * H, (.5 - p.y) * H, 0);
export const FILTER = { kartun: 'Kartun', termal: 'Termal', sketsa: 'Sketsa', neon: 'Neon', komik: 'Komik', piksel: 'Piksel', ascii: 'ASCII', bitmap: 'Bitmap', galaksi: 'Galaksi', kaca: 'Kaca Permen' };

/** Empat ujung jari (telunjuk dan jempol dua tangan) diurutkan keliling supaya sisinya tidak menyilang. Satuan tinggi panggung. */
export const sudut = (a, b) => urutkan([a.lm[8], b.lm[8], b.lm[4], a.lm[4]]);
function urutkan(titik) {
  const p = titik.map(q => ({ x: q.x, y: q.y })), c = { x: 0, y: 0 }; for (const q of p) { c.x += q.x / 4; c.y += q.y / 4; }
  p.sort((m, n) => Math.atan2(m.y - c.y, m.x - c.x) - Math.atan2(n.y - c.y, n.x - c.x));
  let luas = 0; p.forEach((q, i) => { const n = p[(i + 1) % 4]; luas += (q.x * n.y - n.x * q.y) / 2; }); return { p, c, luas: Math.abs(luas) };
}

/** Papan tulisan kecil yang selalu menghadap kamera. */
class Label {
  constructor(order) { this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 96; this.t = new T.CanvasTexture(this.c); this.s = new T.Sprite(new T.SpriteMaterial({ map: this.t, depthTest: false, depthWrite: false, transparent: true })); this.s.renderOrder = order; this.s.center.set(.5, 0); this.s.scale.set(3.2, .6, 1); this.s.visible = false; }
  tulis(teks, bg, fg) { const k = teks + bg; if (k === this.k) return; this.k = k; const x = this.c.getContext('2d'); x.clearRect(0, 0, 512, 96); x.font = '800 44px "Nunito", sans-serif'; const w = Math.min(500, x.measureText(teks).width + 56); x.fillStyle = bg; x.beginPath(); x.roundRect(256 - w / 2, 10, w, 76, 38); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(teks, 256, 50, 460); this.t.needsUpdate = true; }
}

export class BingkaiJari {
  filter = 'kartun'; buka = 0; laju = 0; ganti = 0; siap = new Map(); jeda = 0;
  constructor(scene, bg) {
    const u = this.u = { t: bg.t, r: bg.r, time: bg.time, q: { value: [0, 0, 0, 0].map(() => new T.Vector2(9, 9)) }, fx: { value: 0 }, op: { value: 0 }, kilat: { value: 0 } };
    this.m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
uniform sampler2D t;uniform vec4 r;uniform vec2 q[4];uniform float time,op,kilat;uniform int fx;varying vec2 u;
const float A=1.33333;const vec3 L=vec3(.3,.59,.11);
vec3 S(vec2 p){vec2 v=clamp(vec2(p.x/A,p.y),.001,.999);return texture2D(t,r.xy+vec2(1.-v.x,v.y)*r.zw).rgb;}
float Y(vec2 p){return dot(S(p),L);}
float tepi(vec2 p,float e){float a=Y(p+vec2(-e,e)),b=Y(p+vec2(0.,e)),c=Y(p+vec2(e,e)),d=Y(p+vec2(-e,0.)),f=Y(p+vec2(e,0.)),g=Y(p+vec2(-e,-e)),h=Y(p+vec2(0.,-e)),i=Y(p+vec2(e,-e));return length(vec2(c+2.*f+i-a-2.*d-g,a+2.*b+c-g-2.*h-i));}
float acak(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// Kuwahara: ambil kuadran paling rata, jadi kulit dan kain terlihat seperti dicat.
vec3 cat(vec2 p,float e){vec3 best=vec3(0.);float mv=9.;for(int k=0;k<4;k++){vec2 s=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.);vec3 m=vec3(0.),n=vec3(0.);for(int i=0;i<5;i++)for(int j=0;j<5;j++){vec3 c=S(p+s*vec2(float(i),float(j))*e);m+=c;n+=c*c;}m/=25.;n=abs(n/25.-m*m);float v=n.r+n.g+n.b;if(v<mv){mv=v;best=m;}}return best;}
vec3 panas(float v){v=clamp(v,0.,1.);vec3 c=mix(vec3(.04,.02,.25),vec3(.05,.25,.95),smoothstep(0.,.25,v));c=mix(c,vec3(.0,.85,.75),smoothstep(.25,.45,v));c=mix(c,vec3(.98,.92,.1),smoothstep(.45,.65,v));c=mix(c,vec3(1.,.25,.08),smoothstep(.65,.85,v));return mix(c,vec3(1.,.95,.9),smoothstep(.85,1.,v));}
vec3 warna(vec2 p,float dl){
 if(fx==0){vec3 c=cat(p,.0026);float y=dot(c,L),b=floor(y*5.+.5)/5.;c*=mix(1.,(b+.04)/(y+.04),.55);c=mix(vec3(dot(c,L)),c,1.5);c=pow(clamp(c,0.,1.),vec3(.86))*1.05;return mix(c,vec3(.23,.11,.16),smoothstep(.45,1.05,tepi(p,.0024))*.85);}
 if(fx==1)return panas((Y(p)-.08)*1.15+sin(p.y*260.)*.012);
 if(fx==2){float e=tepi(p,.002),y=Y(p),h=0.;float a=sin((p.x+p.y)*420.)*.5+.5,b=sin((p.x-p.y)*420.)*.5+.5;h+=step(y,.48)*step(.62,a)*.4;h+=step(y,.27)*step(.62,b)*.4;vec3 k=vec3(.99,.965,.91)-acak(floor(p*500.))*.035;return mix(k,vec3(.22,.17,.26),clamp(smoothstep(.18,.6,e)+h,0.,.92));}
 if(fx==3){float e=tepi(p,.0026),g=tepi(p,.007);vec3 c=mix(vec3(1.,.2,.65),vec3(.15,.9,1.),.5+.5*sin(p.x*5.+p.y*4.+time*1.6));return S(p)*vec3(.12,.07,.24)+c*smoothstep(.15,.8,e)*1.15+c*smoothstep(.15,1.6,g)*.5;}
 if(fx==4){float n=78.;vec2 g=mat2(.866,-.5,.5,.866)*p*n,f=fract(g)-.5;vec3 c=cat(p,.0022);c=mix(vec3(dot(c,L)),c,1.75);c=floor(clamp(c,0.,1.)*4.+.5)/4.;float y=Y(p),d=smoothstep(.07,-.07,length(f)-(1.-y)*.52);c=mix(c*1.12+.05,c*.55,d*.75*(1.-smoothstep(.72,.8,y)));return mix(c,vec3(.07,.05,.1),smoothstep(.4,.75,tepi(p,.0026)));}
 if(fx==5){float n=46.;vec2 g=(floor(p*n)+.5)/n,f=abs(fract(p*n)-.5);vec3 c=mix(vec3(Y(g)),S(g),1.45);c=floor(c*6.+.5)/6.;return c*(1.-.16*smoothstep(.4,.5,max(f.x,f.y)))+.03;}
 if(fx==6){float n=62.;vec2 g=p*vec2(n*1.25,n),c0=(floor(g)+.5)/vec2(n*1.25,n),f=fract(g);float y=clamp((Y(c0)-.08)*1.2,0.,.999);int k=int(y*8.),b=k==0?0:k==1?4096:k==2?65600:k==3?332772:k==4?15255086:k==5?23385164:k==6?15252014:11512810;ivec2 q0=ivec2(floor(vec2((1.-f.x)*6.-.5,f.y*6.-.5)));float on=q0.x>=0&&q0.x<5&&q0.y>=0&&q0.y<5?float((b>>(q0.x+q0.y*5))&1):0.;vec3 w=S(c0);w=w/max(max(w.r,max(w.g,w.b)),.25);return mix(vec3(.05,.04,.09)+y*.10,mix(vec3(.55,1.,.75),w,.55)*(.55+y*.6),on);}
 if(fx==7){float n=150.;vec2 g=floor(p*n);ivec2 m=ivec2(mod(g,4.));int i=m.x+m.y*4;float z[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);float y=smoothstep(.05,.9,Y((g+.5)/n));return y>(z[i]+.5)/16.?vec3(1.,.93,.96):vec3(.83,.10,.36);}
 if(fx==8){float y=Y(p);vec3 c=mix(vec3(.05,.02,.2),vec3(.95,.45,.95),smoothstep(.1,.75,y));c=mix(c,vec3(.75,.95,1.),smoothstep(.65,1.,y));float w=sin(p.x*6.+sin(p.y*5.+time*.5)*1.7+time*.4)*.5+.5;c+=vec3(.1,.16,.42)*w*(1.-y);for(int k=0;k<3;k++){float n=20.+float(k)*13.;vec2 m=p*n+vec2(time*(.25+float(k)*.22),float(k)*7.),g=floor(m),f=fract(m)-.5;float z=acak(g+float(k)*19.);vec2 o=vec2(acak(g+3.),acak(g+8.))*.6-.3;c+=step(.8,z)*smoothstep(.16,0.,length(f-o))*(.45+.55*sin(time*4.+z*60.))*vec3(1.,.93,1.);}return c+vec3(.5,.7,1.)*smoothstep(.35,1.1,tepi(p,.003))*.35;}
 vec2 g=p*9.,c0=floor(g),f=fract(g)-.5;vec2 o=f*(.5-dot(f,f))*.12;float ca=.004+.008*smoothstep(.1,.5,length(f));vec3 c=vec3(S(p-o+vec2(ca,0.)).r,S(p-o).g,S(p-o-vec2(ca,0.)).b);vec3 h=.5+.5*cos(6.283*(p.x*.9+p.y*.7+time*.12+acak(c0)*.12+vec3(0.,.33,.67)));return mix(c,h,.2)+smoothstep(.16,.0,length(f-vec2(-.2,.22)))*.4+smoothstep(.42,.5,max(abs(f.x),abs(f.y)))*.16;}
void main(){if(op<.01)discard;vec2 p=vec2(u.x*A,u.y);bool dalam=false;float d=9.,s=0.,run=0.;
 for(int i=0;i<4;i++){vec2 a=q[i],b=q[(i+1)%4],e=b-a,w=p-a;if((a.y>p.y)!=(b.y>p.y)&&p.x<e.x*(p.y-a.y)/(abs(e.y)<1e-5?1e-5:e.y)+a.x)dalam=!dalam;float k=clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.),l=length(w-e*k);if(l<d){d=l;s=run+k*length(e);}run+=length(e);}
 float titik=9.;for(int i=0;i<4;i++)titik=min(titik,length(p-q[i]));
 float garis=smoothstep(.0034,.0018,d)*smoothstep(.34,.28,abs(fract(s*28.-time*.7)-.5)),sinar=exp(-d*70.)*.38,bul=smoothstep(.0115,.009,titik),cin=smoothstep(.003,.0012,abs(titik-.018));
 vec3 c=vec3(0.);float a=0.;if(dalam){c=mix(warna(p,d),vec3(1.),kilat*.75);a=1.;c+=sinar*.35;}else{c=vec3(1.,.82,.93);a=sinar;}
 float g=max(max(garis,bul),cin*.85);c=mix(c,vec3(1.),g);a=max(a,g);gl_FragColor=vec4(c,a*op);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = -9; this.m.visible = false;
    // lima sisi tabung: bahan sama, sudut dan filter masing-masing
    this.sisi = [0, 1, 2, 3, 4].map(() => { const n = this.m.clone(); n.material = this.m.material.clone(); n.material.uniforms = { ...u, q: { value: u.q.value.map(v => v.clone()) }, fx: { value: 0 }, op: { value: 0 } }; n.visible = false; scene.add(n); return n; }); this.tabung = 0; this.mati = false; this.sentuh = new Map();
    this.label = new Label(7); scene.add(this.m, this.label.s);
  }
  berikut() { const k = Object.keys(FILTER); this.atur(k[(k.indexOf(this.filter) + 1) % k.length]); return this.filter; }
  atur(k) { this.filter = k; this.ganti = 1; this.mati = false; }
  /** Jentikan: jempol dan jari tengah bersentuhan, lalu jari tengah jatuh ke telapak dengan cepat. */
  #jentik(h, t) {
    const d = (a, b) => Math.hypot(h.lm[a].x - h.lm[b].x, h.lm[a].y - h.lm[b].y) / h.size, jauh = d(12, 0);
    if (d(4, 12) < .36 && jauh > 1.2) { this.sentuh.set(h.id, t); return false; } const s = this.sentuh.get(h.id); if (s === undefined) return false; if (t - s > .35) { this.sentuh.delete(h.id); return false; }
    if (d(4, 12) > .45 && jauh < 1.12) { this.sentuh.delete(h.id); return true; } return false;
  }
  /** Mengembalikan true saat cubitan baru saja mengganti filter. */
  step(hs, dt, t, aktif) {
    let cubit = false; this.jeda -= dt; if (!aktif) this.mati = false; else for (const h of hs) if (this.#jentik(h, t)) { this.mati = !this.mati; this.ganti = 1; this.jeda = .7; } const h2 = aktif && hs.length === 2 ? [...hs].sort((a, b) => a.palm.x - b.palm.x) : null;
    if (aktif) for (const h of hs) { const ok = this.siap.get(h.id) ?? false; if (h.pinch > .55) this.siap.set(h.id, true); else if (h.pinch < .34 && ok && h.gesture !== 'kepal') { this.siap.set(h.id, false); if (this.jeda <= 0) { cubit = true; this.jeda = .7; this.berikut(); } } } if (this.siap.size > 12) this.siap.clear();
    const lebar = h2 && h2.every(h => h.up.slice(1).filter(Boolean).length >= 3), s = h2 && sudut(...h2), ada = s && !this.mati && s.luas > .006 && !h2.every(h => h.gesture === 'kepal'); const tab = !!lebar && !this.mati; this.tabung += ((tab ? 1 : 0) - this.tabung) * Math.min(1, dt * 11); if (ada || tab) this.akhir = s; if (tab) this.ujung = h2.map(h => h.tips.map(q => ({ ...q })));
    this.laju += (((ada && !tab ? 1 : 0) - this.buka) * 190 - this.laju * 17) * dt; this.buka = clamp(this.buka + this.laju * dt, 0, 1.12); this.ganti *= Math.exp(-dt * 5);
    const T5 = this.tabung, K = Object.keys(FILTER); this.sisi.forEach(m => m.visible = T5 > .02);
    if (T5 > .02) {
      const [L, R] = this.ujung, tengah = [0, 1].map(k => (this.ujung[0].concat(this.ujung[1])).reduce((s, q) => s + (k ? q.y : q.x), 0) / 10), mulai = K.indexOf(this.filter), letak = q => [tengah[0] + (q.x - tengah[0]) * T5, 1 - (tengah[1] + (q.y - tengah[1]) * T5)];
      const urut = [0, 1, 2, 3, 4].map(f => ({ f, z: [L[f], L[(f + 1) % 5], R[f], R[(f + 1) % 5]].reduce((s, q) => s + (q.z || 0), 0) + (f === 4 ? 9 : 0) })).sort((a, b) => b.z - a.z);
      urut.forEach(({ f }, i) => { const m = this.sisi[f], v = m.material.uniforms, n = (f + 1) % 5; m.renderOrder = -8.9 + i * .1; [L[f], R[f], R[n], L[n]].forEach((q, j) => v.q.value[j].set(...letak(q))); v.fx.value = (mulai + [1, 6, 0, 7, 3][f]) % K.length; v.op.value = clamp(T5 * 1.5); });
    }
    const b = this.buka; this.m.visible = !!this.akhir && b > .02; this.label.s.visible = this.m.visible; if (!this.m.visible) return cubit;
    const { p, c } = this.akhir; p.forEach((q, i) => this.u.q.value[i].set(c.x + (q.x - c.x) * b, 1 - (c.y + (q.y - c.y) * b)));
    this.u.fx.value = Object.keys(FILTER).indexOf(this.filter); this.u.op.value = clamp(b * 1.6); this.u.kilat.value = this.ganti;
    this.label.tulis(FILTER[this.filter], '#fff6fb', '#4b2238'); const atas = Math.min(...p.map(q => q.y)), w = world({ x: c.x, y: Math.max(.09, atas - .035) }); this.label.s.position.copy(w); const z = b * (1 + this.ganti * .25); this.label.s.scale.set(3.2 * z, .6 * z, 1); return cubit;
  }
}

const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), dalam = (p, q) => { let d = false; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) d = !d; } return d; };
/** Jendela yang sudutnya ditancapkan satu per satu dengan ketukan jari (atau klik), lalu diam di tempat. */
export class JendelaTempel {
  static MAKS = 3; static TAHAN = 1;
  filter = 'kartun'; jendela = []; titik = []; pegang = new Map(); cubit = new Map(); ujung = null; tahan = 0;
  constructor(scene, bingkai) {
    const u = bingkai.u, buat = () => { const m = bingkai.m.clone(); m.material = bingkai.m.material.clone(); m.material.uniforms = { ...u, q: { value: u.q.value.map(v => v.clone()) }, fx: { value: 0 }, op: { value: 0 }, kilat: { value: 0 } }; m.visible = false; scene.add(m); return m; };
    this.slot = Array.from({ length: JendelaTempel.MAKS + 1 }, (_, i) => { const m = buat(), l = new Label(7); m.renderOrder = -8 + i * .1; scene.add(l.s); return { m, l }; });
    const bahan = c => new T.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true }), taruh = (g, c, o) => { const m = new T.Mesh(g, bahan(c)); m.renderOrder = o; m.visible = false; scene.add(m); return m; };
    this.paku = [0, 1, 2].map(() => [taruh(new T.RingGeometry(.15, .2, 32), '#ffffff', 12), taruh(new T.CircleGeometry(.1, 24), '#ff5c93', 12)]); this.tali = [0, 1, 2].map(() => taruh(new T.PlaneGeometry(1, .045), '#ffffff', 11));
    this.cincin = taruh(new T.RingGeometry(.62, .78, 64), '#ff5c93', 13); this.alas = taruh(new T.RingGeometry(.62, .78, 64), '#ffffff', 12);
  }
  kosong() { return !this.jendela.length && !this.titik.length; }
  bersih() { this.jendela = []; this.titik = []; this.pegang.clear(); this.cubit.clear(); this.ujung = null; this.tahan = 0; }
  atur(k) { this.filter = k; const j = this.jendela.at(-1); if (j) { j.filter = k; j.kilat = 1; j.nama = 1.4; } }
  berikut() { const K = Object.keys(FILTER); this.atur(K[(K.indexOf(this.filter) + 1) % K.length]); }
  /** Mulai menekan di titik p. Menggeser sudut atau jendela yang sudah jadi, selain itu menancapkan sudut baru. */
  tekan(id, p) {
    p = { x: clamp(p.x, .02, A - .02), y: clamp(p.y, .02, .98) };
    if (!this.titik.length) for (const j of [...this.jendela].reverse()) { const i = j.p.findIndex(q => jarak(q, p) < .06); if (i >= 0) { this.pegang.set(id, { j, i }); return 'sudut'; } if (dalam(p, j.p)) { this.pegang.set(id, { j, dari: p, asal: j.p.map(q => ({ ...q })) }); return 'geser'; } }
    if (this.titik.some(q => jarak(q, p) < .05)) return 'dekat';
    this.titik.push(p); if (this.titik.length < 4) return 'titik';
    const s = urutkan(this.titik); this.titik = []; if (s.luas < .006) return 'kecil';
    if (this.jendela.length) { const K = Object.keys(FILTER); this.filter = K[(K.indexOf(this.filter) + 1) % K.length]; }
    this.jendela.push({ p: s.p, filter: this.filter, b: .7, v: 0, kilat: 1, nama: 1.8 }); if (this.jendela.length > JendelaTempel.MAKS) this.jendela.shift(); return 'jadi';
  }
  geser(id, p) { const g = this.pegang.get(id); if (!g) return; if (g.i !== undefined) g.j.p[g.i] = { x: clamp(p.x, .02, A - .02), y: clamp(p.y, .02, .98) }; else { const X = g.asal.map(q => q.x), Y = g.asal.map(q => q.y), dx = clamp(p.x - g.dari.x, .01 - Math.min(...X), A - .01 - Math.max(...X)), dy = clamp(p.y - g.dari.y, .01 - Math.min(...Y), .99 - Math.max(...Y)); g.j.p = g.asal.map(q => ({ x: q.x + dx, y: q.y + dy })); } }
  lepas(id) { const g = this.pegang.get(id); if (g && g.i !== undefined) g.j.p = urutkan(g.j.p).p; this.pegang.delete(id); }
  /** Hasil: daftar kejadian { k, p } untuk suara dan letupan. */
  step(hs, dt, t, aktif) {
    const jadi = []; if (!aktif) { if (!this.kosong()) this.bersih(); for (const s of this.slot) s.m.visible = s.l.s.visible = false; [...this.paku.flat(), ...this.tali, this.cincin, this.alas].forEach(m => m.visible = false); return jadi; }
    // ketukan = jempol menyentuh telunjuk sebentar; ditahan sambil bergerak = menggeser
    for (const h of hs) {
      const c = this.cubit.get(h.id) ?? { siap: false, n: 0, on: false }; this.cubit.set(h.id, c); const p = { x: (h.lm[4].x + h.lm[8].x) / 2, y: (h.lm[4].y + h.lm[8].y) / 2 }, panjang = Math.hypot(h.lm[8].x - h.lm[0].x, h.lm[8].y - h.lm[0].y) / h.size, kepal = h.gesture === 'kepal' || panjang < 1.05;
      if (c.on) { if (h.pinch > .5 || kepal) { c.on = false; this.lepas(h.id); } else this.geser(h.id, p); }
      else if (h.pinch > .5 && !kepal) { c.siap = true; c.n = 0; }
      else if (c.siap && h.pinch < .34 && !kepal) { if ((c.n += dt) > .05) { c.siap = false; c.on = true; c.n = 0; jadi.push({ k: this.tekan(h.id, p), p }); } } else c.n = 0;
    }
    for (const id of [...this.cubit.keys()]) if (!hs.some(h => h.id === id)) { this.cubit.delete(id); this.lepas(id); }
    // kepalan yang ditahan menutup semuanya
    const kp = hs.find(h => h.gesture === 'kepal'); if (kp && !this.kosong()) { this.tahan += dt; this.letak = world(kp.palm); if (this.tahan >= JendelaTempel.TAHAN) { for (const j of this.jendela) jadi.push({ k: 'tutup', p: urutkan(j.p).c }); if (!this.jendela.length) jadi.push({ k: 'tutup', p: this.titik[0] }); this.bersih(); } } else this.tahan = Math.max(0, this.tahan - dt * 4);
    const putar = clamp(this.tahan / JendelaTempel.TAHAN); this.cincin.visible = this.alas.visible = putar > .02; if (this.cincin.visible) { for (const m of [this.cincin, this.alas]) { m.position.copy(this.letak); m.scale.setScalar(1.3); } this.alas.material.opacity = .45; this.cincin.rotation.z = Math.PI / 2; this.cincin.geometry.setDrawRange(0, Math.round(putar * 64) * 6); }
    const h = hs.find(q => q.gesture !== 'kepal'); if (h) this.ujung = { x: (h.lm[4].x + h.lm[8].x) / 2, y: (h.lm[4].y + h.lm[8].y) / 2 }; else if (hs.length) this.ujung = null;
    const K = Object.keys(FILTER), gambar = (s, p, filter, b, op, kilat) => { const c = urutkan(p).c, v = s.m.material.uniforms; s.m.visible = true; p.forEach((q, i) => v.q.value[i].set(c.x + (q.x - c.x) * b, 1 - (c.y + (q.y - c.y) * b))); v.fx.value = K.indexOf(filter); v.op.value = op; v.kilat.value = kilat; return c; };
    this.slot.forEach((s, i) => { const j = this.jendela[i]; s.m.visible = s.l.s.visible = false; if (!j || i === JendelaTempel.MAKS) return; j.v += ((1 - j.b) * 260 - j.v * 15) * dt; j.b += j.v * dt; j.kilat *= Math.exp(-dt * 5); j.nama -= dt; const c = gambar(s, j.p, j.filter, j.b, 1, j.kilat); if (j.nama > 0) { s.l.tulis(FILTER[j.filter], '#fff6fb', '#4b2238'); s.l.s.visible = true; s.l.s.material.opacity = clamp(j.nama * 3); s.l.s.position.copy(world({ x: c.x, y: Math.max(.09, Math.min(...j.p.map(q => q.y)) - .035) })); } });
    // sudut keempat mengikuti jari supaya bentuknya terlihat sebelum ditancapkan
    const T3 = this.titik, sisa = this.slot[JendelaTempel.MAKS]; if (T3.length === 3 && this.ujung) { const s = urutkan([...T3, this.ujung]); if (s.luas > .006) { const n = this.jendela.length ? K[(K.indexOf(this.filter) + 1) % K.length] : this.filter; gambar(sisa, s.p, n, 1, .6, 0); } }
    this.paku.forEach(([a, b], i) => { const q = T3[i]; a.visible = b.visible = !!q; if (q) { const w = world(q); a.position.copy(w); b.position.copy(w); a.scale.setScalar(1 + .18 * Math.sin(t * 6 + i)); } });
    const rantai = this.ujung && T3.length && T3.length < 3 ? [...T3, this.ujung] : T3; this.tali.forEach((m, i) => { const a = rantai[i], b = rantai[i + 1]; m.visible = !!(a && b) && !sisa.m.visible; if (m.visible) { const v = world(a), w = world(b); m.position.copy(v).add(w).multiplyScalar(.5); m.rotation.z = Math.atan2(w.y - v.y, w.x - v.x); m.scale.x = Math.max(.001, v.distanceTo(w)); m.material.opacity = .8; } });
    return jadi;
  }
}

const TULANG = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]];
const NAMA = { buka: 'Telapak terbuka', kepal: 'Kepalan', peace: 'Peace', cubit: 'Oke', tunjuk: 'Menunjuk', saranghae: 'Finger heart', metal: 'Rock', lain: 'Tangan' };
/** Garis sendi, kotak, dan nama gestur di atas tangan. */
export class Rangka {
  nyala = false;
  constructor(scene) {
    const bahan = () => new T.MeshBasicMaterial({ depthTest: false, depthWrite: false, transparent: true }); this.n = 2 * (TULANG.length + 4); this.g = new T.Group(); scene.add(this.g);
    this.garis = new T.InstancedMesh(new T.PlaneGeometry(1, 1), bahan(), this.n); this.luar = new T.InstancedMesh(new T.CircleGeometry(1, 20), bahan(), 42); this.isi = new T.InstancedMesh(new T.CircleGeometry(1, 20), bahan(), 42);
    this.warna = ['#63f0b4', '#c3a1ff']; const c = new T.Color(); for (let h = 0; h < 2; h++) { c.set(this.warna[h]); for (let i = 0; i < this.n / 2; i++) this.garis.setColorAt(h * this.n / 2 + i, c); for (let i = 0; i < 21; i++) { this.luar.setColorAt(h * 21 + i, c); this.isi.setColorAt(h * 21 + i, new T.Color('#ffffff')); } }
    [this.garis, this.luar, this.isi].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 8 + i; this.g.add(m); }); this.label = [new Label(11), new Label(11)]; this.label.forEach(l => this.g.add(l.s)); this.g.visible = false;
  }
  step(hs, aktif) {
    this.g.visible = this.nyala && aktif && hs.length > 0; if (!this.g.visible) return; const o = new T.Object3D(), nol = new T.Matrix4().makeScale(0, 0, 0), L = this.n / 2;
    const garis = (i, a, b, w) => { o.position.copy(a).add(b).multiplyScalar(.5); o.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x)); o.scale.set(a.distanceTo(b) + w * .5, w, 1); o.updateMatrix(); this.garis.setMatrixAt(i, o.matrix); };
    for (let h = 0; h < 2; h++) {
      const d = hs[h], l = this.label[h]; l.s.visible = !!d; if (!d) { for (let i = 0; i < L; i++) this.garis.setMatrixAt(h * L + i, nol); for (let i = 0; i < 21; i++) { this.luar.setMatrixAt(h * 21 + i, nol); this.isi.setMatrixAt(h * 21 + i, nol); } continue; }
      const p = d.lm.map(world), z = clamp(d.size * H, .7, 3); TULANG.forEach(([a, b], i) => garis(h * L + i, p[a], p[b], .032 * z));
      p.forEach((q, i) => { for (const [m, r] of [[this.luar, .062], [this.isi, .034]]) { o.position.copy(q); o.rotation.set(0, 0, 0); o.scale.setScalar(r * z); o.updateMatrix(); m.setMatrixAt(h * 21 + i, o.matrix); } });
      const xs = p.map(q => q.x), ys = p.map(q => q.y), m = .22 * z, x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m, K = [new T.Vector3(x0, y1), new T.Vector3(x1, y1), new T.Vector3(x1, y0), new T.Vector3(x0, y0)]; K.forEach((a, i) => garis(h * L + TULANG.length + i, a, K[(i + 1) % 4], .028));
      l.tulis(NAMA[d.gesture] || NAMA.lain, this.warna[h], '#2c1830'); l.s.position.set(clamp((x0 + x1) / 2, -5.2, 5.2), Math.min(y1 + .08, 4.35), 0); l.s.scale.set(2.8, .525, 1);
    }
    for (const m of [this.garis, this.luar, this.isi]) m.instanceMatrix.needsUpdate = true;
  }
}
