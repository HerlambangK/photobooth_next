import { eyePose, smooth } from './pose.js';

export const FACE_FILTERS = [
  ['off', 'Tanpa filter'], ['beauty', 'Beautify'], ['glasses', 'Kacamata'],
  ['hearts', 'Kacamata hati'], ['ihc', 'IHC Glow'], ['team', 'Tim IHC'],
];

const heart = new Path2D('M0 .38 C-.94 -.25 -.25 -.61 0 -.26 C.25 -.61 .94 -.25 0 .38Z');
const sparkle = new Path2D('M0 -1 Q.13 -.14 .84 0 Q.12 .12 0 1 Q-.12 .12 -.84 0 Q-.13 -.14 0 -1Z');
function mark(ctx, shape, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = color;
  ctx.fill(shape);
  ctx.restore();
}

function blush(ctx) {
  for (const sign of [-1, 1]) {
    const x = sign * .64;
    const light = ctx.createRadialGradient(x,.41,0,x,.41,.32);
    light.addColorStop(0,'#ff648a88');
    light.addColorStop(1,'#ff648a00');
    ctx.fillStyle = light;
    ctx.fillRect(x-.33,.08,.66,.66);
  }
}

// Downsample only the face region. Feather the skin mask and preserve eyes and mouth.
// Using drawImage instead of Canvas.filter also supports browsers without blur filters.
function beauty(ctx, stage, small, pose) {
  const { size, x, y, angle } = pose;
  const scale = small.width / (size * 3);
  const sample = small.getContext('2d');
  sample.save();
  sample.clearRect(0, 0, small.width, small.height);
  sample.translate(small.width / 2, small.height * .40);
  sample.scale(scale, scale);
  sample.rotate(-angle);
  sample.translate(-x, -y);
  sample.drawImage(stage, 0, 0);
  sample.restore();
  sample.save();
  sample.translate(small.width/2, small.height*.4);
  sample.scale(small.width/3, small.height/3);
  sample.fillStyle = 'rgba(255,221,199,.16)';
  sample.fillRect(-1.5,-1.2,3,3);
  sample.globalCompositeOperation = 'destination-in';
  sample.save();
  sample.scale(1,1.28);
  const mask = sample.createRadialGradient(0,.18,.56,0,.18,1.04);
  mask.addColorStop(0,'#000a');
  mask.addColorStop(1,'#0000');
  sample.fillStyle = mask;
  sample.fillRect(-1.5,-1.2,3,3);
  sample.restore();
  sample.globalCompositeOperation = 'destination-out';
  for (const [cx,cy] of [[-.5,0],[.5,0],[0,.84]]) {
    const hole = sample.createRadialGradient(cx,cy,.14,cx,cy,.35);
    hole.addColorStop(0,'#000');
    hole.addColorStop(1,'#0000');
    sample.fillStyle = hole;
    sample.fillRect(cx-.36,cy-.36,.72,.72);
  }
  sample.restore();
  ctx.drawImage(small, -1.5, -1.2, 3, 3);
  ctx.globalAlpha = .30;
  blush(ctx);
}

function glasses(ctx, pink) {
  ctx.strokeStyle = pink ? '#e92a56' : '#102643';
  ctx.lineWidth = .057;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.stroke(new Path2D('M-.11 -.02 Q0 -.12 .11 -.02 M-.89 -.1 L-1.04 -.13 M.89 -.1 L1.04 -.13'));
  const lens = new Path2D();
  lens.roundRect(-.421,-.30,.842,.64,[.12,.12,.25,.25]);
  const gradient = ctx.createLinearGradient(0,-.32,0,.32);
  gradient.addColorStop(0, pink ? '#df114287' : '#0d458577');
  gradient.addColorStop(1, pink ? '#ff879339' : '#60efe92b');
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(sign*.5,0);
    const shape = pink ? heart : lens;
    ctx.fillStyle = gradient;
    ctx.fill(shape);
    ctx.stroke(shape);
    ctx.clip(shape);
    ctx.strokeStyle = '#ffffffaa';
    ctx.lineWidth = .027;
    ctx.stroke(new Path2D('M-.29 -.08 l.12 -.12 M-.28 .03 l.19 -.19'));
    ctx.restore();
  }
  mark(ctx, sparkle, .9, -.25, .12, '#fff8c2');
}

function ihc(ctx, team, logo) {
  blush(ctx);
  if (team) {
    const band = new Path2D('M-1 -.91 Q0 -1.36 1 -.91 L.95 -.53 Q0 -.91 -.95 -.53 Z');
    ctx.fillStyle = '#faffff';
    ctx.fill(band);
    ctx.strokeStyle = '#00a0ab';
    ctx.lineWidth = .033;
    ctx.stroke(band);
    ctx.fillStyle = '#0a457d';
    ctx.font = '900 .236px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IHC', 0, -.91);
    for (const sign of [-1,1]) mark(ctx, heart, sign*.48, -.87, .25, '#f03058');
  } else {
    for (const sign of [-1,1]) {
      mark(ctx, heart, sign*1.1, -.68, .43, '#f63258');
      mark(ctx, heart, sign*.85, -.99, .23, '#ff819a');
      mark(ctx, sparkle, sign*1.16, -.28, .13, '#fff6bb');
    }
    ctx.fillStyle = '#ffffffed';
    ctx.beginPath();
    ctx.roundRect(.38,.29,.48,.29,.06);
    ctx.fill();
    if (logo.naturalWidth) ctx.drawImage(logo,.425,.31,.39,.235);
    mark(ctx, heart, -.64,.42,.34,'#f12e56');
  }
  mark(ctx, sparkle, -.84,.28,.089,'white');
  mark(ctx, sparkle, -.44,.5,.066,'white');
}

async function createDetector() {
  const { FilesetResolver, FaceDetector } = await import('../vendor/mediapipe/vision_bundle.js');
  const files = await FilesetResolver.forVisionTasks(new URL('../vendor/mediapipe/wasm', import.meta.url).href);
  return FaceDetector.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: new URL('../vendor/mediapipe/face_detection_short_range.tflite', import.meta.url).href,
      delegate: 'CPU',
    },
    runningMode: 'VIDEO', minDetectionConfidence: .55,
  });
}

export class FaceEffects {
  mode = 'off';
  poses = [];
  last = -Infinity;
  lastFrame = -1;

  constructor(layer, logo, status, onChange) {
    this.layer = layer;
    this.ctx = layer.getContext('2d');
    this.logo = logo;
    this.status = status;
    this.onChange = onChange;
    this.small = document.createElement('canvas');
    this.small.width = this.small.height = 68;
  }

  select(mode) {
    this.reset();
    this.mode = mode;
    if (mode !== 'off') this.hint('Nyalakan kamera atau coba tanpa kamera.');
  }

  hint(text) {
    if (this.status.textContent !== text) this.status.textContent = text;
  }

  reset() {
    this.layer.hidden = true;
    this.poses = [];
    this.lastFrame = -1;
    this.last = -Infinity;
    this.hint('');
  }

  fail(error) {
    console.error(error);
    this.detector?.close();
    this.detector = null;
    this.select('off');
    this.hint('Filter wajah tidak tersedia. Coba lagi atau lanjutkan tanpa filter.');
    this.onChange();
  }

  load() {
    if (this.pending) return;
    this.hint('Menyiapkan filter wajah…');
    this.pending = createDetector().then(detector => {
      this.detector = detector;
    }).catch(error => this.fail(error)).finally(() => {
      this.pending = null;
      this.onChange();
    });
    this.onChange();
  }

  render(now, video, crop, stage) {
    if (this.mode === 'off') return;
    if (video && !this.detector) return this.load();
    const { layer, ctx } = this;
    if (layer.width !== stage.width || layer.height !== stage.height) {
      layer.width = stage.width;
      layer.height = stage.height;
    }
    if (!video) {
      // Same pose as the illustrated bear in DemoCam.
      this.poses = [{ x: layer.width/2, y: (612 + 8*Math.sin(now/700))*layer.height/960,
        size: 188*layer.width/1280, angle: -.03*Math.sin(now/1300) }];
    } else if (video.readyState >= 2 && video.currentTime !== this.lastFrame && now - this.last > 48) {
      this.last = now;
      this.lastFrame = video.currentTime;
      try {
        const { detections } = this.detector.detectForVideo(video, now);
        const poses = detections.map(d => eyePose(d.keypoints, crop, layer.width, layer.height))
          .filter(p => p.size > 8 && p.x > 0 && p.x < layer.width && p.y > 0 && p.y < layer.height);
        this.poses = smooth(poses, this.poses);
      } catch (error) {
        this.fail(error);
        return;
      }
    }
    this.hint(!video ? 'Pratinjau pada karakter demo.' : this.poses.length ?
      'Filter aktif • ' + this.poses.length + ' wajah' : 'Hadapkan wajah ke kamera dan pastikan cukup cahaya.');
    layer.hidden = !this.poses.length;
    ctx.clearRect(0, 0, layer.width, layer.height);
    for (const pose of this.poses) {
      ctx.save();
      ctx.translate(pose.x, pose.y);
      ctx.rotate(pose.angle);
      ctx.scale(pose.size, pose.size);
      if (this.mode === 'beauty') beauty(ctx, stage, this.small, pose);
      else if (this.mode === 'glasses' || this.mode === 'hearts') glasses(ctx, this.mode === 'hearts');
      else ihc(ctx, this.mode === 'team', this.logo);
      ctx.restore();
    }
  }
}
