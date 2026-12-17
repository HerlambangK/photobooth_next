// Panggung 3D: video webcam + animasi yang dikendalikan tangan, dalam satu kanvas.
import * as T from '../vendor/three/three.module.js';
import { CLOUDS, N, textCloud, candy } from './shapes.js';
import { isBigHeart } from './hands.js';
import { BingkaiJari, JendelaTempel, Rangka } from './bingkai.js';
const H = 10, TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const world = (p, z = 0) => V((p.x - 2 / 3) * H, (.5 - p.y) * H, z);
/** Pegas teredam: nilai menuju target dengan pantulan lucu. */
class Spring { constructor(v = 0, k = 120, d = 11) { Object.assign(this, { v, s: 0, k, d, t: v }); } step(dt) { for (let i = 0; i < 2; i++) { const h = dt / 2; this.s += ((this.t - this.v) * this.k - this.s * this.d) * h; this.v += this.s * h; } return this.v; } }
class Spring3 { constructor(p, k, d) { this.a = [p.x, p.y, p.z].map(v => new Spring(v, k, d)); this.v = p.clone(); this.s = V(); } step(t, dt) { [t.x, t.y, t.z].forEach((v, i) => { this.a[i].t = v; this.a[i].step(dt); }); this.v.set(...this.a.map(a => a.v)); this.s.set(...this.a.map(a => a.s)); return this.v; } set(p) { [p.x, p.y, p.z].forEach((v, i) => { this.a[i].v = v; this.a[i].s = 0; }); } }

export const MODES = { partikel: 'Partikel', mochi: 'Teman Mochi', jari: 'Ujung Jari', bingkai: 'Bingkai Jari', jendela: 'Jendela Tempel', kosmos: 'Kosmos' };
/** Pose → bentuk untuk mode Kosmos. */
export const KOSMOS = { buka: 'galaksi', tunjuk: 'saturnus', peace: 'teks', kepal: 'hati', saranghae: 'bunga', metal: 'kupu', cubit: 'bintang' };
export const PALETTES = { asli: null, stroberi: ['#ff3d7f', '#ffd0e2'], lavender: ['#8a5cff', '#f3c4ff'], laut: ['#2f9bff', '#b8fff0'], matcha: ['#4fbf5a', '#f4ffb0'], senja: ['#ff6a3d', '#ffe27a'] };
export const PETS = { kucing: 'Kucing', kelinci: 'Kelinci', beruang: 'Beruang', kodok: 'Kodok', ayam: 'Anak Ayam', hantu: 'Hantu' };

// ---------- bahan bulu: cangkang berlapis, tiap lapis menyisakan ujung helai ----------
const SHELLS = 18;
function furMaterial(base, tip, len = .12) {
  return new T.ShaderMaterial({ uniforms: { uBase: { value: new T.Color(base).convertLinearToSRGB() }, uTip: { value: new T.Color(tip).convertLinearToSRGB() }, uLen: { value: len }, uBend: { value: V() }, uDen: { value: 25 } },
    vertexShader: `uniform float uLen;uniform vec3 uBend;varying vec3 vP,vN,vV;varying float vS;void main(){float s=float(gl_InstanceID)/${SHELLS - 1}.;vS=s;vP=position;vec3 n=normalize(normal);vec3 p=position+n*uLen*s;p+=(uBend+vec3(0.,-.35,0.))*uLen*s*s;vec4 m=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*n);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform vec3 uBase,uTip;uniform float uDen;varying vec3 vP,vN,vV;varying float vS;
    vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    void main(){vec3 q=vP*uDen,c=floor(q),f=fract(q);float best=-1.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 g=vec3(i,j,k),r=h3(c+g);float d=length(g+r-f),l=.45+.55*r.x;best=max(best,l*(1.-d*1.02)*1.75);}
    if(vS>.02&&best<vS)discard;vec3 n=normalize(vN);float w=dot(n,normalize(vec3(-.35,.8,.65)))*.5+.5,rim=pow(1.-max(dot(n,normalize(vV)),0.),2.2);vec3 col=mix(uBase*.8,uTip,smoothstep(0.,1.,vS)*.85+.1);col*=mix(vec3(.74,.66,.82),vec3(1.06,1.04,1.),smoothstep(.1,.85,w));col+=rim*vec3(.26,.2,.24)*(.4+vS);gl_FragColor=vec4(min(col,1.),1.);}` });
}
const furry = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, SHELLS), I = new T.Matrix4(); for (let i = 0; i < SHELLS; i++) m.setMatrixAt(i, I); m.frustumCulled = false; return m; };

export function petGeo() {
  const mochi = new T.SphereGeometry(1, 56, 40), p = mochi.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), low = y < 0 ? 1 + .1 * Math.sin(-y * 2.2) : 1; p.setXYZ(i, p.getX(i) * 1.1 * low, y < 0 ? y * .86 : y * .93, p.getZ(i) * 1.02 * low); } mochi.computeVertexNormals();
  const cone = new T.SphereGeometry(1, 28, 22), cp = cone.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), k = y > -.2 ? Math.pow(Math.max(0, (1.12 - y) / 1.32), .78) * 1.02 : 1, rr = Math.hypot(cp.getX(i), cp.getZ(i)) || 1, full = Math.sqrt(Math.max(0, 1 - y * y)) || 1; cp.setXYZ(i, cp.getX(i) / full * k * Math.min(1, full * 1.6) * .4, y * .5 + .2, cp.getZ(i) / full * k * Math.min(1, full * 1.6) * .22); } cone.computeVertexNormals();
  const curve = (a, b, c, r) => new T.TubeGeometry(new T.QuadraticBezierCurve3(V(...a), V(...b), V(...c)), 14, r, 7);
  return { mochi, cone, sphere: new T.SphereGeometry(1, 28, 20), arc: curve([-.12, 0, 0], [0, .2, 0], [.12, 0, 0], .028), w: curve([-.06, 0, 0], [0, -.085, 0], [.06, 0, 0], .019), smile: curve([-.3, .06, -.04], [0, -.17, .04], [.3, .06, -.04], .022) };
}

export class Pet {
  static LOOK = { kucing: ['#f59a45', '#ffd9a3'], kelinci: ['#f3bcd0', '#fffafc'], beruang: ['#a56f48', '#dba97c'], kodok: ['#69b862', '#b9ea9c'], ayam: ['#f7b92b', '#fff0a0'], hantu: ['#cfc4f2', '#ffffff'] };
  constructor(kind, geo) {
    this.kind = kind; const [a, b] = Pet.LOOK[kind], g = this.g = new T.Group(), body = this.body = new T.Group(); g.add(body); this.mats = [];
    const fur = (len) => { const m = furMaterial(a, b, len); this.mats.push(m); return m; }, main = fur(.17), small = fur(.09), flat = (c) => new T.MeshStandardMaterial({ color: c, roughness: .6 }), sph = geo.sphere;
    const b0 = furry(geo.mochi, main); body.add(b0); this.ears = [];
    const ear = (x, y, sx, sy, sz, rot, inner) => { const p = new T.Group(); p.position.set(x, y, 0); p.rotation.z = rot; const m = furry(sph, small); m.scale.set(sx, sy, sz); m.position.y = sy * .7; p.add(m); if (inner) { const n = new T.Mesh(sph, flat(inner)); n.scale.set(sx * .56, sy * .68, sz * .5); n.position.set(0, sy * .66, sz * .82); p.add(n); } body.add(p); this.ears.push({ p, rot, s: new Spring(0, 70, 5), x }); };
    if (kind === 'kucing') for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .6, .6, 0); p.rotation.z = -s * .46; const m = furry(geo.cone, small); p.add(m); const n = new T.Mesh(geo.cone, flat('#ff9db4')); n.scale.set(.6, .68, .5); n.position.set(0, .02, .2); p.add(n); body.add(p); this.ears.push({ p, rot: -s * .46, s: new Spring(0, 120, 7), x: s }); }
    if (kind === 'kelinci') for (const s of [-1, 1]) ear(s * .34, .68, .2, .62, .16, -s * .16, '#ff9fbe');
    if (kind === 'beruang') for (const s of [-1, 1]) ear(s * .66, .56, .3, .3, .2, -s * .5, '#f2cda6');
    if (kind === 'kodok') for (const s of [-1, 1]) { ear(s * .46, .6, .3, .3, .28, 0); const w = new T.Mesh(sph, flat('#ffffff')); w.scale.setScalar(.2); w.position.set(s * .46, .86, .23); body.add(w); }
    if (kind === 'ayam') for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .95, -.05, .1); p.rotation.z = s * .5; const m = furry(sph, small); m.scale.set(.2, .36, .28); p.add(m); body.add(p); this.ears.push({ p, rot: s * .5, s: new Spring(0, 90, 4), x: s, wing: true }); }
    if (kind === 'ayam') ear(0, .78, .07, .16, .07, .2);
    // wajah
    const frog = kind === 'kodok', ex = frog ? .46 : .36, ey = frog ? .88 : .12, ez = frog ? .41 : 1.12, dark = new T.MeshStandardMaterial({ color: '#2b1822', roughness: .18 }), white = new T.MeshBasicMaterial({ color: '#fff' });
    this.eyes = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * ex, ey, ez); const m = new T.Mesh(sph, dark); m.scale.set(.135, .175, .07); const h = new T.Mesh(sph, white); h.scale.setScalar(.054); h.position.set(-.04, .064, .06); const h2 = new T.Mesh(sph, white); h2.scale.setScalar(.022); h2.position.set(.04, -.05, .055); e.add(m, h, h2); body.add(e); return e; });
    this.happy = [-1, 1].map(s => { const m = new T.Mesh(geo.arc, dark); m.position.set(s * ex, ey - .04, ez + .03); m.visible = false; body.add(m); return m; });
    for (const s of [-1, 1]) { const m = new T.Mesh(sph, new T.MeshStandardMaterial({ color: frog ? '#ff9aa0' : '#ff8fb0', roughness: .9, transparent: true, opacity: .8 })); m.scale.set(.17, .11, .05); m.position.set(s * .66, -.1, 1.03); m.rotation.y = s * .45; body.add(m); }
    if (kind === 'ayam') { const m = new T.Mesh(sph, flat('#ff8a3c')); m.scale.set(.17, .11, .15); m.position.set(0, -.04, 1.2); body.add(m); }
    else if (kind === 'hantu') { const m = new T.Mesh(sph, flat('#e0557c')); m.scale.set(.075, .1, .04); m.position.set(0, -.14, 1.2); body.add(m); }
    else if (frog) { const m = new T.Mesh(geo.smile, dark); m.position.set(0, .1, 1.21); body.add(m); }
    else { for (const s of [-1, 1]) { const m = new T.Mesh(geo.w, dark); m.position.set(s * .082, -.08, 1.23); m.scale.setScalar(1.36); body.add(m); } const n = new T.Mesh(sph, flat(kind === 'beruang' ? '#4a2c2a' : '#ff7f9f')); n.scale.set(.08, .055, .05); n.position.set(0, -.015, 1.23); body.add(n); if (kind === 'beruang') { const m = furry(sph, (() => { const q = furMaterial('#e8c39c', '#fff0d8', .05); this.mats.push(q); return q; })()); m.scale.set(.3, .21, .1); m.position.set(0, -.08, 1.02); body.add(m); } }
    for (const s of [-1, 1]) { const m = furry(sph, small); m.scale.set(.2, .13, .22); m.position.set(s * .42, -.82, .62); body.add(m); }
    this.pos = new Spring3(V(0, -12, 0), 75, 9); this.sq = new Spring(1, 170, 8); this.size = new Spring(0, 150, 13); this.roll = new Spring(0, 80, 8); this.yaw = new Spring(0, 40, 8); this.hop = 0; this.hv = 0; this.blink = rnd(1, 3); this.joy = 0;
  }
  jump(v = 5) { if (this.hop <= .01) { this.hv = v; this.sq.s -= 4; } }
  step(target, scale, dt, t, look = 0) {
    this.pos.step(target, dt); this.size.t = scale; const s = Math.max(.0001, this.size.step(dt)), v = this.pos.s;
    this.hv -= 18 * dt; this.hop += this.hv * dt; if (this.hop < 0) { if (this.hv < -2) this.sq.s += this.hv * 1.6; this.hop = 0; this.hv = 0; }
    this.sq.s += clamp(-v.y * .12, -2, 2) * dt * 10; const q = clamp(this.sq.step(dt), .45, 1.7) * (1 + Math.sin(t * 3.2) * .018), w = 1 / Math.sqrt(q);
    this.roll.t = clamp(-v.x * .045, -.6, .6); this.yaw.t = look + clamp(v.x * .05, -.5, .5) + Math.sin(t * .7) * .12;
    this.g.position.copy(this.pos.v); this.g.position.y += this.hop * s; this.g.scale.setScalar(s); this.g.visible = s > .02; this.body.scale.set(w, q, w); this.body.position.y = (q - 1) * .85; this.body.rotation.set(clamp(v.y * .02, -.3, .3), this.yaw.step(dt), this.roll.step(dt));
    for (const e of this.ears) { e.s.s += (clamp(v.x * .5, -5, 5) + (e.x < 0 ? -1 : 1) * (clamp(v.y, -8, 8) + this.hv) * (e.wing ? .9 : .35)) * dt * 6; e.p.rotation.z = e.rot + clamp(e.s.step(dt), -.9, .9) + (e.wing && this.joy > 0 ? Math.sin(t * 26) * .4 * Math.sign(e.x) : 0); }
    this.joy -= dt; this.blink -= dt; if (this.blink < -.13) this.blink = rnd(1.4, 4.5); const happy = this.joy > 0, o = this.blink < 0 ? .08 : 1; this.eyes.forEach(e => { e.visible = !happy; e.scale.y = o; }); this.happy.forEach(e => e.visible = happy);
    const inv = 1 / Math.max(s, .2); for (const m of this.mats) m.uniforms.uBend.value.set(clamp(-v.x * .16 * inv, -1.6, 1.6), clamp(-(v.y + this.hv) * .14 * inv, -1.4, 1.4), 0);
  }
}

export class Magic {
  mode = 'off'; hands = []; shape = 'hati'; pet = 'kucing'; palette = 'asli'; dim = new Spring(0, 40, 12); onGesture = () => {};
  constructor(canvas, w = 1280, h = 960) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.autoClear = true;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(40, w / h, .1, 80); this.cam.position.z = H / 2 / Math.tan(20 * Math.PI / 180);
    this.bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, r: { value: new T.Vector4(0, 0, 1, 1) }, d: { value: 0 }, gelap: { value: 0 }, time: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `uniform sampler2D t;uniform vec4 r;uniform float d,gelap;varying vec2 u;void main(){vec3 c=texture2D(t,r.xy+vec2(1.-u.x,u.y)*r.zw).rgb;float g=dot(c,vec3(.3,.59,.11)),vg=smoothstep(1.15,.2,distance(u,vec2(.5)));vec3 n=mix(c,mix(vec3(.09,.02,.20),vec3(.66,.42,.86),g),.66)*(.22+.3*vg);n=mix(n,vec3(.012,.01,.045)+vec3(.10,.07,.2)*g*vg,gelap);gl_FragColor=vec4(mix(c,n,d),1.);}` })); this.bg.renderOrder = -10; this.bg.frustumCulled = false; this.scene.add(this.bg);
    this.scene.add(new T.HemisphereLight('#fff6fb', '#c79ad6', 2.1)); const k = new T.DirectionalLight('#fff3e0', 2.4); k.position.set(-4, 7, 9); this.scene.add(k);
    // lingkungan studio mungil supaya permen mengilap
    const es = new T.Scene(); es.background = new T.Color('#d9b8e8'); for (const [x, y, z, c, s] of [[0, 6, 2, '#ffffff', 5], [-6, 2, 3, '#ffe3ef', 3.4], [6, 1, 2, '#cfeaff', 3.4], [0, -5, 0, '#ff9ec6', 5]]) { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(2.6), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); } const pm = new T.PMREMGenerator(r); this.scene.environment = pm.fromScene(es, .03).texture; this.scene.environmentIntensity = .65; pm.dispose();
    this.bingkai = new BingkaiJari(this.scene, this.bg.material.uniforms); this.jendela = new JendelaTempel(this.scene, this.bingkai); this.onJendela = () => {}; this.rangka = new Rangka(this.scene); this.kata = 'I LOVE U'; this.gelap = new Spring(0, 40, 12);
    this.candy = candy(); this.#particles(); this.#charms(); this.#bursts();
    this.geo = petGeo();
    this.pets = new T.Group(); this.scene.add(this.pets); this.petOf = new Map(); this.tex = null; this.last = 0; this.time = 0; this.pops = new Map();
    this.setShape('hati', true);
  }
  setVideo(src) { this.tex?.dispose(); this.src = src; this.tex = src instanceof HTMLVideoElement ? new T.VideoTexture(src) : new T.CanvasTexture(src); this.tex.colorSpace = T.NoColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = T.LinearFilter; this.bg.material.uniforms.t.value = this.tex; }
  /** Bagian video yang tampil, dipotong ke rasio panggung. */
  crop() { const s = this.src, vw = s.videoWidth || s.width, vh = s.videoHeight || s.height, a = 4 / 3; const w = Math.min(vw, vh * a), h = Math.min(vh, vw / a); return { x: (vw - w) / 2, y: (vh - h) / 2, w, h, vw, vh }; }
  setMode(m) { const titik = m === 'partikel' || m === 'kosmos'; this.mode = m; this.dim.t = titik ? 1 : 0; this.gelap.t = m === 'kosmos' ? 1 : 0; this.pts.visible = this.halo.visible = titik; if (m === 'kosmos') this.setShape('galaksi'); else if (m === 'partikel' && this.shape === 'galaksi') this.setShape('hati'); this.charms.visible = m === 'jari'; this.beads.visible = m === 'jari'; this.pets.visible = m === 'mochi'; this.#clearPets(); if (titik) this.burst = 1; }
  kabar({ k, p }) { if (k === 'jadi' || k === 'tutup') this.emit(world(p), k === 'jadi' ? 10 : 14, k === 'jadi' ? 'bintang' : undefined); this.onJendela(k); }
  setKata(k) { this.kata = k; if (this.mode === 'kosmos') this.setShape('teks', false, k); }

  // ----- partikel -----
  #particles() {
    const g = this.pg = new T.BufferGeometry(), rand = new Float32Array(N * 4).map(Math.random); for (const n of ['position', 'pb', 'ca', 'cb']) g.setAttribute(n, new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('rnd', new T.BufferAttribute(rand, 4));
    this.pu = { m: { value: 1 }, time: { value: 0 }, center: { value: V() }, scale: { value: 2 }, rot: { value: new T.Matrix3() }, spread: { value: 1 }, burst: { value: 0 }, gain: { value: 1 }, tip: { value: [V(99), V(99)] }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, usePal: { value: 0 } };
    this.pts = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor, uniforms: this.pu,
      vertexShader: `attribute vec3 pb,ca,cb;attribute vec4 rnd;uniform float m,time,scale,spread,burst,gain,usePal;uniform vec3 center,tip[2],c1,c2;uniform mat3 rot;varying vec3 vC;varying float vK,vA;
      void main(){float k=clamp(m*1.55-rnd.x*.55,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(position,pb,k);float mid=sin(k*3.14159);float an=mid*(2.2+rnd.y*2.);p.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xy;p*=1.+mid*(.35+rnd.z*.9);
      vec3 d=normalize(p+(rnd.xyz-.5)*.5);p+=d*sin(time*1.7+rnd.w*6.283)*.018;
      float ball=1.-smoothstep(0.,.55,spread);p=mix(p,d*(.16+.14*rnd.y),ball);float sa=ball*(time*3.+rnd.y*6.);p.xz=mat2(cos(sa),-sin(sa),sin(sa),cos(sa))*p.xz;p*=1.+max(0.,spread-.8)*.5;p+=d*burst*(.5+rnd.y*rnd.y*3.4);
      // sebagian kecil melayang sebagai debu bintang
      float dust=step(.93,rnd.z);p+=dust*d*(.25+.5*fract(rnd.w+time*.13));
      vec3 w=center+rot*p*scale;for(int i=0;i<2;i++){vec2 q=w.xy-tip[i].xy;float l=length(q);w.xy+=q/max(l,.001)*.85*smoothstep(1.15,0.,l);}
      vec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;vK=step(.975,rnd.w);float tw=.6+.4*sin(time*(2.+rnd.x*5.)+rnd.y*40.);
      gl_PointSize=(vK>.5?26.*tw+10.:5.+rnd.y*7.5)*(13.7/-mv.z)*(1.+burst*.7);vec3 col=mix(ca,cb,k);vec3 pal=mix(c1,c2,clamp(p.y*.5+.5+(rnd.x-.5)*.3,0.,1.));vC=mix(col,mix(pal,col*dot(pal,vec3(.4))+pal*.6,.4),usePal);vC=mix(vC,vec3(1.,.86,.95),ball*.35);vA=gain*(vK>.5?.95*tw:.34+.24*tw)*(1.-dust*.45)*smoothstep(-1.5,1.3,(rot*p).z+.9+ball);}`,
      fragmentShader: `varying vec3 vC;varying float vK,vA;void main(){vec2 u=gl_PointCoord*2.-1.;float l=length(u),a;if(vK>.5){a=clamp(.035/(abs(u.x)*abs(u.y)*9.+.02)-.12,0.,1.)*smoothstep(1.,.1,l)+exp(-l*l*18.);}else a=exp(-l*l*3.6)*smoothstep(1.,.7,l);gl_FragColor=vec4(mix(vC,vec3(1.),vK*.5+exp(-l*l*14.)*.14)*a*vA,1.);}` })); this.pts.frustumCulled = false; this.pts.renderOrder = 5; this.pts.visible = false; this.scene.add(this.pts);
    const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hx = hc.getContext('2d'), hg = hx.createRadialGradient(64, 64, 0, 64, 64, 64); hg.addColorStop(0, 'rgba(255,255,255,.75)'); hg.addColorStop(.4, 'rgba(255,255,255,.25)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 128, 128);
    this.halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(hc), blending: T.AdditiveBlending, depthTest: false, transparent: true })); this.halo.renderOrder = 4; this.halo.visible = false; this.scene.add(this.halo); this.hcol = new T.Color('#ff5c9c');
    this.pc = new Spring3(V(0, .2, 0), 60, 11); this.ps = new Spring(2.5, 60, 10); this.sp = new Spring(1, 70, 9); this.rx = new Spring(0, 50, 9); this.ry = new Spring(0, 50, 9); this.rz = new Spring(0, 60, 10); this.burst = 0; this.mt = 1;
  }
  setShape(name, instant, text) {
    this.shape = name; const c = name === 'teks' ? textCloud(text || 'imut') : (this.cache ??= {})[name] ??= CLOUDS[name][1](), a = this.pg.attributes, k0 = this.mt;
    const keep = k0 > .5; if (keep) { a.position.array.set(a.pb.array); a.ca.array.set(a.cb.array); } a.pb.array.set(c.pos); a.cb.array.set(c.col); const av = [0, 0, 0]; for (let i = 0; i < 900; i++) av[i % 3] += c.col[i] / 300; this.hto = new T.Color().setRGB(...av); if (instant) { a.position.array.set(c.pos); a.ca.array.set(c.col); } for (const n of ['position', 'pb', 'ca', 'cb']) a[n].needsUpdate = true; this.mt = instant ? 1 : 0;
  }
  nextShape() { const k = Object.keys(CLOUDS), i = k.indexOf(this.shape); this.setShape(k[(i + 1) % k.length]); return this.shape; }
  #stepParticles(dt, t) {
    const u = this.pu, hs = this.hands; this.mt = Math.min(1, this.mt + dt / 1.5); let c = V(0, .3 + Math.sin(t) * .15, 0), s = 2.7, sp = 1, rz = 0, ry = Math.sin(t * .6) * .55, rx = Math.sin(t * .43) * .16; const far = V(99, 99, 0); u.tip.value[0].copy(far); u.tip.value[1].copy(far);
    if (this.mode === 'kosmos') { // bentuk besar di tengah; tangan memutar dan memperbesar
      const h = hs.find(q => KOSMOS[q.gesture]), k = h && KOSMOS[h.gesture]; if (k && k !== this.shape && this.mt > .55) { this.setShape(k, false, this.kata); this.burst = .35; this.emit(world(h.palm), 6, 'bintang'); }
      const G = this.shape; s = G === 'galaksi' ? 4.5 : G === 'teks' ? 4.3 : 3.3; c = V(0, .15 + Math.sin(t) * .12, 0);
      if (hs.length) { const p = hs[0].palm; ry = (p.x - 2 / 3) * 1.6; rx = (p.y - .55) * 1.1; s *= clamp(.72 + hs[0].size * 1.7, .75, 1.3); if (hs.length === 2) { const [a, b] = hs[0].palm.x < hs[1].palm.x ? hs : [hs[1], hs[0]]; s *= clamp(.55 + (b.palm.x - a.palm.x) * .8, .5, 1.4); rz = -Math.atan2(b.palm.y - a.palm.y, b.palm.x - a.palm.x); } }
      if (G === 'galaksi') { rx += .62; ry += t * .35; } else if (G === 'teks') { ry *= .5; rx *= .5; } if (G === 'hati') s *= 1 + .16 * Math.max(0, Math.sin(t * 6.2)) ** 4 + .08 * Math.max(0, Math.sin(t * 6.2 - 1.1)) ** 6;
      if (G === 'saturnus') { rx = .42; rz += .32; ry = t * .8; if (h?.gesture === 'tunjuk') { const z = h.size * H; s = clamp(z * 1.05, 1.1, 2.6); c = world(h.lm[8]).add(V(0, s * .74, 0)); } }
    } else if (hs.length === 1) { const h = hs[0], z = h.size * H; c = world(h.palm); c.y += z * (1.35 + .5 * h.openness); s = clamp(z * 1.18, 1, 4); sp = h.gesture === 'kepal' ? 0 : .35 + h.openness * .85; if (h.gesture === 'kepal') c = world(h.palm).add(V(0, z * .55, 0)); rz = -h.roll * .8; ry += clamp((h.palm.x - 2 / 3) * 1.1, -.7, .7); if (h.gesture === 'tunjuk') { c = V(0, .3, 0); s = 2.9; sp = 1; rz = 0; u.tip.value[0].copy(world(h.lm[8])); } }
    else if (hs.length === 2) { const [a, b] = hs[0].palm.x < hs[1].palm.x ? hs : [hs[1], hs[0]], A = world(a.palm), B = world(b.palm); c = A.clone().add(B).multiplyScalar(.5); c.y += .4; s = clamp(A.distanceTo(B) * .36, .5, 5.2); rz = Math.atan2(B.y - A.y, B.x - A.x); ry += clamp((a.size - b.size) * 9, -1, 1); const both = hs.every(h => h.gesture === 'kepal'); sp = both ? 0 : 1; }
    if (this.wasBall && sp > .5) { this.burst = 1.15; this.emit(c, 14); } if (sp === 0) this.wasBall = true; else if (sp > .5) this.wasBall = false;
    this.sp.t = sp; this.ps.t = s; this.rz.t = rz; if (Math.abs(ry - this.ry.v) > Math.PI) this.ry.v += Math.round((ry - this.ry.v) / TAU) * TAU; this.ry.t = ry; this.rx.t = rx; this.burst *= Math.exp(-dt * 2.6); u.m.value = this.mt; u.time.value = t; u.gain.value += ((this.shape === 'teks' ? (this.mode === 'kosmos' ? .95 : .42) : 1) - u.gain.value) * Math.min(1, dt * 3); u.center.value.copy(this.pc.step(c, dt)); u.scale.value = this.ps.step(dt); u.spread.value = this.sp.step(dt); u.burst.value = this.burst; const e = new T.Euler(this.rx.step(dt), this.ry.step(dt), this.rz.step(dt), 'ZYX'); u.rot.value.setFromMatrix4(new T.Matrix4().makeRotationFromEuler(e));
    const p = PALETTES[this.palette]; this.hcol.lerp(p ? new T.Color(p[0]) : this.hto, dt * 3); this.halo.position.copy(this.pc.v); this.halo.scale.setScalar(this.ps.v * (2.1 + 1.3 * this.sp.v + this.burst * 2.5)); this.halo.material.color.copy(this.hcol); this.halo.material.opacity = (this.shape === 'galaksi' ? .4 : 1) * .38 + .05 * Math.sin(t * 2) + (1 - clamp(this.sp.v)) * .5; u.usePal.value = p ? 1 : 0; if (p) { u.c1.value.set(p[0]).convertLinearToSRGB(); u.c2.value.set(p[1]).convertLinearToSRGB(); }
  }

  // ----- teman mochi -----
  #clearPets() { for (const p of this.petOf?.values() || []) this.pets.remove(p.g); this.petOf?.clear(); }
  setPet(k) { this.pet = k; for (const [id, o] of [...this.petOf]) { const p = new Pet(k, this.geo); p.pos.set(o.pos.v); p.size.v = .2; p.sq.v = 1.5; p.jump(4); this.pets.remove(o.g); this.pets.add(p.g); this.petOf.set(id, p); this.emit(o.pos.v, 12); } }
  nextPet() { const k = Object.keys(PETS); this.setPet(k[(k.indexOf(this.pet) + 1) % k.length]); return this.pet; }
  #stepPets(dt, t) {
    const hs = this.hands, want = new Map(); if (!hs.length) want.set('rumah', { p: V(Math.sin(t * .5) * 1.4, -3.1, 0), s: 1.55 });
    hs.forEach((h, i) => { const z = h.size * H, s = clamp(z * .76, .6, 2.4), up = h.gesture === 'kepal' ? .3 : h.gesture === 'buka' ? .62 : .95; const p = world(h.palm); p.y = Math.min(p.y + z * up + s * .55, 4.7 - s * (this.pet === 'kelinci' ? 1.7 : 1.25)); p.x = clamp(p.x, -6.4 + s, 6.4 - s); want.set(hs.length === 1 ? 'a' : h.palm.x < hs[1 - i].palm.x ? 'a' : 'b', { p, s: h.gesture === 'kepal' ? 0 : s, h }); });
    if (want.has('a') && this.petOf.has('rumah') && !this.petOf.has('a')) { this.petOf.set('a', this.petOf.get('rumah')); this.petOf.delete('rumah'); this.petOf.get('a').jump(6); }
    if (want.has('rumah') && this.petOf.has('a')) { this.petOf.set('rumah', this.petOf.get('a')); this.petOf.delete('a'); }
    const keys = Object.keys(PETS); for (const [id, w] of want) if (!this.petOf.has(id)) { const p = new Pet(id === 'b' ? keys[(keys.indexOf(this.pet) + 1) % keys.length] : this.pet, this.geo); p.pos.set(w.p); p.size.v = .05; p.jump(4); this.petOf.set(id, p); this.pets.add(p.g); this.emit(w.p, 8); }
    const A = this.petOf.get('a'), B = this.petOf.get('b'), near = A && B && want.has('b') && A.pos.v.distanceTo(B.pos.v) < (A.size.v + B.size.v) * 1.25; if (near) { A.joy = B.joy = .3; if ((this.kiss = (this.kiss || 0) - dt) < 0) { this.emit(A.pos.v.clone().add(B.pos.v).multiplyScalar(.5).add(V(0, 1.2, .5)), 2, 'hati'); this.kiss = .22; } }
    for (const [id, p] of this.petOf) { const w = want.get(id); if (!w) { p.step(p.pos.v.clone().add(V(0, -1, 0)), 0, dt, t); if (p.size.v < .03) { this.pets.remove(p.g); this.petOf.delete(id); } continue; }
      const hid = w.s === 0; if (p.hidden && !hid) { p.jump(7); p.joy = 1.2; this.emit(w.p, 16); p.size.s = 9; } if (!p.hidden && hid) this.emit(w.p, 6, 'bintang'); p.hidden = hid;
      const pinch = w.h?.gesture === 'cubit'; p.sq.t = pinch ? .62 + Math.sin(t * 22) * .03 : 1; if (pinch) p.joy = .2; if (id === 'rumah' && Math.random() < dt * .5) p.jump(5); if (w.h?.gesture === 'saranghae') { p.joy = .4; p.jump(4.5); } p.step(w.p, w.s, dt, t, near ? (id === 'a' ? .55 : -.55) : 0); }
  }

  // ----- ujung jari -----
  #charms() {
    this.charms = new T.Group(); this.scene.add(this.charms); const M = c => new T.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .12 }), g = this.candy, K = [['bunga', '#ffffff'], ['hati', '#ff4f86'], ['bintang', '#ffc933'], ['bunga', '#b78bff'], ['hati', '#58c4ff']]; const dot = new T.SphereGeometry(.34, 20, 14), black = M('#3a2030');
    this.slots = [0, 1].flatMap(h => K.map(([s, c], f) => { const o = new T.Group(), m = new T.Mesh(g[s], M(c)); o.add(m); if (s === 'bunga') { const d = new T.Mesh(dot, M('#ffcb3d')); d.scale.z = .75; d.position.z = .18; m.add(d); } const z = s === 'bunga' ? .44 : s === 'bintang' ? .36 : .34, k = s === 'bunga' ? .45 : .8, y = s === 'hati' ? .12 : 0; for (const q of [-1, 1]) { const e = new T.Mesh(dot, black); e.scale.set(.26 * k, .34 * k, .16 * k); e.position.set(q * .27 * k, y, z); m.add(e); } this.charms.add(o); return { o, m, h, f, pos: new Spring3(V(), 210, 13), s: new Spring(0, 190, 12), ph: h * 3 + f }; }));
    this.BN = 24; this.beads = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshPhysicalMaterial({ roughness: .25, clearcoat: .8 }), 5 * this.BN); this.beads.frustumCulled = false; const c = new T.Color(), C = ['#ff86b0', '#ffb35c', '#ffe26b', '#7edc9a', '#7cc4ff', '#c39bff']; for (let i = 0; i < 5 * this.BN; i++) this.beads.setColorAt(i, c.set(i % this.BN % 5 === 2 ? '#ffffff' : C[(Math.floor(i / this.BN) + i % this.BN % 2) % 6])); this.scene.add(this.beads); this.charms.visible = this.beads.visible = false; this.sag = [0, 1, 2, 3, 4].map(() => new Spring(0, 60, 4)); this.link = new Spring(0, 60, 11);
  }
  #stepCharms(dt, t) {
    const hs = [...this.hands].sort((a, b) => a.palm.x - b.palm.x), m = new T.Matrix4(), q = new T.Quaternion(); let n = 0;
    for (const c of this.slots) { const h = hs[c.h]; const was = c.s.t; c.s.t = h && h.up[c.f] && !this.wasBig ? h.size * H * .2 : 0; if (h) { const tip = h.tips[c.f], base = h.lm[c.f * 4 + (c.f ? 2 : 3)], w = world(tip), d = w.clone().sub(world(base)).normalize(); w.addScaledVector(d, h.size * H * .16); if (!was && c.s.t && c.s.v < .05) { c.pos.set(w); this.emit(w, 3); } c.pos.step(w, dt); } const s = Math.max(.0001, c.s.step(dt)); c.o.visible = s > .01; c.o.position.copy(c.pos.v); c.o.scale.setScalar(s); c.o.rotation.set(clamp(-c.pos.s.y * .03, -.6, .6), Math.sin(t * 1.8 + c.ph) * .55 + clamp(c.pos.s.x * .05, -.8, .8), Math.sin(t * 2.3 + c.ph) * .16 - clamp(c.pos.s.x * .03, -.6, .6)); }
    this.link.t = hs.length === 2 && !this.wasBig ? 1 : 0; const L = this.link.step(dt); this.beads.visible = L > .02;
    if (hs.length === 2) this.ends = [0, 1, 2, 3, 4].map(f => [world(hs[0].tips[f]), world(hs[1].tips[f]), (hs[0].size + hs[1].size) / 2]);
    if (this.ends) this.ends.forEach(([a, b, z], f) => { const d = a.distanceTo(b); this.sag[f].t = clamp(1.9 - d * .16, .15, 1.6); this.sag[f].s += (Math.random() - .5) * dt * 3; const sg = this.sag[f].step(dt); for (let i = 0; i < this.BN; i++) { const k = i / (this.BN - 1), e = Math.sin(k * Math.PI), p = a.clone().lerp(b, k); p.y -= e * sg - Math.sin(k * 9 - t * 4 + f) * .09 * e; p.z = Math.sin(k * 7 + t * 2 + f) * .25 * e; const r = z * H * (i % 5 === 2 ? .085 : .056) * Math.min(1, e * 4 + .2) * L * clamp(d / 2); m.compose(p, q, V(r, r, r)); this.beads.setMatrixAt(n++, m); } }); this.beads.instanceMatrix.needsUpdate = true;
  }

  // ----- letupan permen & hati raksasa -----
  #bursts() { const C = { hati: ['#ff5c93', '#ffb3cf'], bintang: ['#ffd23f', '#fff0b0'], bunga: ['#c9a4ff', '#ffffff'] }; this.pool = Object.entries(C).map(([k, cs]) => { const m = new T.InstancedMesh(this.candy[k], new T.MeshPhysicalMaterial({ roughness: .2, clearcoat: 1, clearcoatRoughness: .1 }), 70), c = new T.Color(); for (let i = 0; i < 70; i++) m.setColorAt(i, c.set(cs[i % 2])); m.frustumCulled = false; this.scene.add(m); return { k, m, i: 0, a: Array.from({ length: 70 }, () => ({ life: 0, p: V(), v: V(), r: V(), w: V(), s: 0 })) }; }); this.big = new T.Mesh(this.candy.hati, new T.MeshPhysicalMaterial({ color: '#ff3f7c', roughness: .14, clearcoat: 1, clearcoatRoughness: .06 })); this.scene.add(this.big); this.bs = new Spring(0, 110, 8); this.bp = new Spring3(V(), 120, 14); }
  emit(p, n = 10, kind) { for (let i = 0; i < n; i++) { const o = kind ? this.pool.find(x => x.k === kind) : this.pool[Math.floor(Math.random() * 3)], a = o.a[o.i = (o.i + 1) % 70], t = rnd(0, TAU), s = rnd(1.4, 5); a.life = a.max = rnd(1, 1.9); a.p.copy(p).add(V(rnd(-.3, .3), rnd(-.2, .3), rnd(0, .6))); a.v.set(Math.cos(t) * s, Math.sin(t) * s * .7 + 2.6, rnd(-.5, 1.8)); a.r.set(rnd(-.5, .5), rnd(0, 6), rnd(-.7, .7)); a.w.set(rnd(-1, 1), rnd(-4, 4), rnd(-2, 2)); a.s = rnd(.1, .25); } }
  #stepBursts(dt, t) { const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (const o of this.pool) { o.a.forEach((a, i) => { let s = 0; if (a.life > 0) { a.life -= dt; a.v.multiplyScalar(Math.exp(-dt * 1.5)); a.v.y += (o.k === 'hati' ? 1.4 : -2.6) * dt; a.p.addScaledVector(a.v, dt); a.r.addScaledVector(a.w, dt); const k = 1 - Math.max(0, a.life) / a.max; s = a.s * Math.min(1, k * 9) * Math.min(1, (1 - k) * 3.2); } m.compose(a.p, q.setFromEuler(e.set(a.r.x, a.r.y, a.r.z)), V(1, 1, 1).multiplyScalar(Math.max(s, 1e-5))); o.m.setMatrixAt(i, m); }); o.m.instanceMatrix.needsUpdate = true; }
    const [a, b] = this.hands, on = a && b && isBigHeart(a, b); if (on) { const c = [a.lm[4], b.lm[4], a.lm[8], b.lm[8]].reduce((s, p) => s.add(world(p)), V()).multiplyScalar(.25), z = (a.size + b.size) * H / 2; if (!this.wasBig) { this.bp.set(c); this.emit(c, 18, 'hati'); this.onGesture('hatibesar'); } this.bt = c; this.bs.t = z * .62 * (1 + .13 * Math.max(0, Math.sin(t * 7)) ** 3); if (Math.random() < dt * 7) this.emit(c, 1, 'hati'); } else this.bs.t = 0; this.wasBig = on; const s = Math.max(1e-4, this.bs.step(dt)); this.big.visible = s > .02; if (this.bt) this.big.position.copy(this.bp.step(this.bt, dt)); this.big.position.z = .6; this.big.scale.setScalar(s); this.big.rotation.set(0, Math.sin(t * 2) * .35, 0); }

  #gestures(dt) { // aksi sekali per gestur baru
    for (const h of this.hands) { const was = this.pops.get(h.id); if (h.gesture !== was) { this.pops.set(h.id, h.gesture); const tip = world(h.lm[8]); if (h.gesture === 'saranghae') this.emit(tip, 14, 'hati'); if (h.gesture === 'metal') { this.emit(tip, 8, 'bunga'); this.emit(world(h.lm[20]), 8, 'bunga'); } if (h.gesture === 'peace') { this.emit(tip, 8, 'bintang'); if (performance.now() - (this.lastPeace || 0) > 1100) { this.lastPeace = performance.now(); if (this.mode === 'partikel') this.nextShape(); if (this.mode === 'mochi') this.nextPet(); if (this.mode === 'jendela') this.jendela.berikut(); } } this.onGesture(h.gesture, h); } else if (h.gesture === 'saranghae' && Math.random() < dt * 5) this.emit(world(h.lm[8]), 1, 'hati'); }
    if (this.pops.size > 20) this.pops.clear();
  }
  step(hands, now) {
    const dt = clamp((now - this.last) / 1000, .001, .04); this.last = now; const t = this.time += dt; this.hands = this.mode === 'off' ? [] : hands;
    if (this.src) { const c = this.crop(); this.bg.material.uniforms.r.value.set(c.x / c.vw, 1 - (c.y + c.h) / c.vh, c.w / c.vw, c.h / c.vh); if (!(this.src instanceof HTMLVideoElement)) this.tex.needsUpdate = true; } this.bg.material.uniforms.d.value = clamp(this.dim.step(dt)); this.bg.material.uniforms.gelap.value = clamp(this.gelap.step(dt)); this.bg.material.uniforms.time.value = t;
    if (this.bingkai.step(this.hands, dt, t, this.mode === 'bingkai')) this.onGesture('cubit'); for (const e of this.jendela.step(this.hands, dt, t, this.mode === 'jendela')) this.kabar(e); this.rangka.step(this.hands, this.mode !== 'off');
    if (this.mode !== 'off') this.#gestures(dt); if (this.mode === 'partikel' || this.mode === 'kosmos') this.#stepParticles(dt, t); if (this.mode === 'mochi') this.#stepPets(dt, t); if (this.mode === 'jari') this.#stepCharms(dt, t); this.#stepBursts(dt, t); this.r.render(this.scene, this.cam);
  }
}
