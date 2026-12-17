import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, validSettings } from '../js/settings.js';
import { settingsRequest } from '../netlify/functions/settings.mjs';

const ids = ['ihc', 'ihc-scan', 'ihc-orbit'];
const request = (key, body) => new Request('https://example.test/settings.json', body ? {
  method: 'PUT', headers: { Authorization: 'Bearer ' + key }, body: JSON.stringify(body),
} : {});
test('Home is ordered, unique and restricted to enabled frames', () => {
  const data = normalize({ enabled: ids.slice(1), home: ['ihc-orbit','ihc','ihc-orbit','ihc-scan'] }, ids);
  assert.deepEqual(data.home, ['ihc-orbit','ihc-scan']);
  assert.ok(validSettings(data));
  assert.ok(!validSettings({ ...data, home: ['ihc'] }));
  assert.ok(!validSettings({ ...data, enabled: [] }));
  assert.deepEqual(normalize({ enabled: ['gone'] }, ids).home, ['ihc']);
});
test('Static/local mode cannot write to the store', async () => {
  assert.deepEqual(await (await settingsRequest(request(), '')).json(), {mode:'local'});
  assert.equal((await settingsRequest(request('', {}), '')).status, 403);
});
test('Only authenticated writes can change shared settings', async () => {
  let stored = null;
  const store = () => ({ get: () => stored, setJSON: (_,data) => { stored = data; } });
  const api = req => settingsRequest(req, 'test', store);
  const value = normalize({ flags: { magic: false } }, ids);
  assert.equal((await api(request('wrong',value))).status, 401);
  assert.equal((await api(request('test',{}))).status, 400);
  assert.equal(stored,null);
  assert.equal((await api(request('test',value))).status, 200);
  assert.deepEqual(await (await api(request())).json(), {mode:'shared', settings:value});
});

test('Settings persist across requests in the Netlify Blobs emulator', async t => {
  const { BlobsServer } = await import('@netlify/blobs/server');
  const { setEnvironmentContext } = await import('@netlify/blobs');
  const { mkdtemp, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const directory = await mkdtemp(join(tmpdir(), 'ihc-blobs-'));
  const server = new BlobsServer({ directory, token: 'mock' });
  const { port } = await server.start();
  t.after(async () => {
    await server.stop();
    setEnvironmentContext({});
    await rm(directory, { recursive: true });
  });
  const apiURL = 'http://127.0.0.1:' + port;
  setEnvironmentContext({ siteID:'demo', token:'mock', apiURL });
  const value = normalize({home: ['ihc-orbit'], flags: { live: false }}, ids);
  assert.equal((await settingsRequest(request('test',value), 'test')).status, 200);
  assert.deepEqual(await (await settingsRequest(request(), 'test')).json(), { mode:'shared', settings:value });
});
