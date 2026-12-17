import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';
import { validSettings } from '../../js/settings.js';

const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const digest = str => createHash('sha256').update(str).digest();
const storage = () => getStore({ name: 'photobooth', consistency: 'strong' });

export async function settingsRequest(request, secret, getStorage = storage) {
  const { method } = request;
  if (!secret) return method === 'GET' ? reply({ mode: 'local' }) : reply({}, 403);
  if (method === 'GET') {
    const settings = await getStorage().get('settings', { type: 'json' });
    return reply({ mode: 'shared', settings });
  }
  if (method !== 'PUT') return reply({}, 405);
  const auth = request.headers.get('authorization') || '';
  if (!timingSafeEqual(digest(auth), digest('Bearer ' + secret))) return reply({}, 401);
  const settings = await request.json().catch(() => null);
  if (!validSettings(settings)) return reply({}, 400);
  await getStorage().setJSON('settings', settings);
  return reply({ saved: true });
}

export default request => settingsRequest(request, process.env.IHC_ADMIN_KEY);
