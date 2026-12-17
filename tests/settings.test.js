import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, validSettings } from '../lib/settings.js';

const ids = ['ihc', 'ihc-scan', 'ihc-orbit'];
test('Home is ordered, unique and restricted to enabled frames', () => {
  const data = normalize({ enabled: ids.slice(1), home: ['ihc-orbit','ihc','ihc-orbit','ihc-scan'] }, ids);
  assert.deepEqual(data.home, ['ihc-orbit','ihc-scan']);
  assert.ok(validSettings(data));
  assert.ok(!validSettings({ ...data, home: ['ihc'] }));
  assert.ok(!validSettings({ ...data, enabled: [] }));
  assert.deepEqual(normalize({ enabled: ['gone'] }, ids).home, ['ihc']);
});
