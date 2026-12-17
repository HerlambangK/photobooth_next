// Kamera pura-pura: ruangan gambar + tangan kartun yang digerakkan kursor.
import { doodle } from './doodles.js';
import { fakeHand, POSES } from './hands.js';
const BONES = [[0, 1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
export class DemoCam {
  canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 960 }); pose = 'buka'; two = false; x = .95; y = .74; curls = [0, 0, 0, 0, 0]; heart = 0;
  constructor() { const b = this.back = document.createElement('canvas'); b.width = 1280; b.height = 960; const x = b.getContext('2d'); x.fillStyle = '#ffd9c7'; x.fillRect(0, 0, 1280, 960); x.fillStyle = '#ffcdb8'; for (let i = 0; i < 1280; i += 128) x.fillRect(i, 0, 64, 960); x.fillStyle = '#d99d7c'; x.fillRect(0, 800, 1280, 160); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(90, 90, 300, 330, 24); x.fill(); x.fillStyle = '#a9dcff'; x.beginPath(); x.roundRect(110, 110, 260, 290, 14); x.fill(); doodle(x, 'awan', 230, 220, 150); doodle(x, 'tulip', 1130, 660, 240); doodle(x, 'bunga', 1060, 190, 130); doodle(x, 'hati', 900, 130, 70); }
  hands(t) {
    const tc = POSES[this.pose] || POSES.buka; this.curls = this.curls.map((v, i) => Math.abs(tc[i] - v) < .03 ? tc[i] : v + (tc[i] - v) * .35); const bob = Math.sin(t / 600) * .006;
    if (this.pose === 'hatibesar') return [fakeHand({ x: this.x - .16, y: this.y + .16, size: .165, heart: true, flip: true }), fakeHand({ x: this.x + .16, y: this.y + .16, size: .165, heart: true })];
    if (this.pose === 'tabung') { const w = .26 + Math.abs(this.x - .667) * .4, y = this.y * .5 + .28, k = Math.sin(t / 800) * .12; return [-1, 1].map(s => fakeHand({ x: .667 + s * (w + .26), y: y + s * bob * 2, size: .23, flip: s > 0, roll: -s * (1.3 + k) })); }
    if (this.pose === 'bingkai') { const w = .2 + Math.abs(this.x - .667) * .62, y = this.y * .5 + .42, k = Math.sin(t / 900) * .05; return [-1, 1].map(s => fakeHand({ x: .667 + s * (w + .1), y: y + s * bob * 2, size: .25, curls: [0, 0, 1, 1, 1], flip: s < 0, roll: -s * (.12 + k) })); }
    const cur = this.curls.map((v, i) => [0, .5, .62, 1].includes(v) ? v : tc[i] === .5 || tc[i] === .62 ? 0 : v), H = [fakeHand({ x: this.x, y: this.y + .2 + bob, size: .165, curls: cur, roll: (this.x - .667) * .5 })];
    if (this.two) H.push(fakeHand({ x: 4 / 3 - this.x, y: this.y + .2 - bob, size: .165, curls: cur, flip: true, roll: (.667 - this.x) * .5 })); return H;
  }
  draw(hands, t) {
    const x = this.canvas.getContext('2d'); x.drawImage(this.back, 0, 0); doodle(x, 'beruang', 640, 590 + Math.sin(t / 700) * 8, 560, { rot: Math.sin(t / 1300) * .03 });
    x.lineCap = x.lineJoin = 'round'; for (const h of hands) { const P = h.map(p => [1280 - p.x * 960, p.y * 960]), s = 960 * .165; for (const [w, c] of [[.34, '#5a3444'], [.26, '#fff4ea']]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = s * w; for (const b of BONES) { x.beginPath(); b.forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](...P[i])); x.stroke(); } x.lineWidth = s * (w + .22); x.beginPath(); [0, 5, 9, 13, 17].forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](...P[i])); x.closePath(); x.fill(); x.stroke(); } }
  }
}
