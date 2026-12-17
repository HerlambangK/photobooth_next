import test from 'node:test';
import assert from 'node:assert/strict';
import { eyePose } from '../public/js/pose.js';

test('A mirrored landscape crop keeps the glasses over the eyes', () => {
  const crop = { x: 240, y: 0, w: 1440, h: 1080, vw: 1920, vh: 1080 };
  const pose = eyePose([{x:.25,y:.5}, {x:.5,y:.5}], crop, 960, 720);
  assert.deepEqual(pose, { x:640, y:360, size:320, angle:0 });
});

test('A portrait input accounts for vertical crop and reverses tilt', () => {
  const crop = { x:0, y:500, w:800, h:600, vw:800, vh:1600 };
  const pose = eyePose([{x:.375,y:.5}, {x:.625,y:.5625}], crop, 800, 600);
  assert.equal(pose.x,400);
  assert.equal(pose.y,350);
  assert.equal(pose.size,Math.hypot(200,100));
  assert.equal(pose.angle,Math.atan2(-100,200));
});
