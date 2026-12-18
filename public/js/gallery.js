let database;

function openGallery() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('ihc-photobooth-gallery', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('photos', { keyPath: 'id' });
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); database = undefined; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch(error => {
    database = undefined;
    throw error;
  });
  return database;
}

async function transact(mode, work) {
  const db = await openGallery();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('photos', mode);
    const request = work(transaction.objectStore('photos'));
    transaction.oncomplete = () => resolve(request?.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

export function pinPhoto(photo, update) {
  return transact('readwrite', store => {
    if (!update) return store.put(photo);
    const existing = store.getKey(photo.id);
    existing.onsuccess = () => {
      if (existing.result !== undefined) store.put(photo);
    };
  });
}

const list = document.querySelector('#pinnedPhotos');
const status = document.querySelector('#galleryStatus');
let generation = 0;
const urls = new Set();

function emptyMessage() {
  status.textContent = list.children.length ? '' : 'Belum ada foto di galeri.';
}

function photoCard(photo, index) {
  const card = document.createElement('article');
  card.className = 'pinned-card';
  card.style.setProperty('--pin-delay', `-${(index % 7) * .47}s`);
  const print = document.createElement('figure');
  print.className = 'pinned-print';
  const image = document.createElement('img');
  const url = URL.createObjectURL(photo.blob);
  urls.add(url);
  image.src = url;
  image.loading = 'lazy';
  const label = photo.name || 'Foto photobooth';
  image.alt = photo.name ? 'Hasil photobooth ' + photo.name : label;
  const pin = document.createElement('span');
  pin.className = 'photo-pin';
  pin.setAttribute('aria-hidden', 'true');
  const caption = document.createElement('figcaption');
  caption.textContent = label;
  print.append(image, caption);
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Unpin';
  button.setAttribute('aria-label', 'Unpin ' + label);
  button.onclick = async () => {
    button.disabled = true;
    try {
      await transact('readwrite', store => store.delete(photo.id));
      const next = (card.nextElementSibling || card.previousElementSibling)?.querySelector('button');
      card.classList.add('unpinning');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        await Promise.allSettled(card.getAnimations({ subtree: true }).map(animation => animation.finished));
      }
      card.remove();
      URL.revokeObjectURL(url);
      urls.delete(url);
      if (document.body.dataset.screen === 'gallery') {
        (next?.isConnected ? next : document.querySelector('#galleryTitle')).focus({ preventScroll: true });
        emptyMessage();
      }
    } catch {
      button.disabled = false;
      status.textContent = 'Foto gagal dilepas. Coba lagi.';
    }
  };
  card.append(print, pin, button);
  return card;
}

export async function showGallery(pending) {
  const visit = ++generation;
  for (const url of urls) URL.revokeObjectURL(url);
  urls.clear();
  list.replaceChildren();
  status.textContent = 'Memuat galeri…';
  try {
    await pending;
    const photos = await transact('readonly', store => store.getAll());
    if (visit !== generation) return;
    photos.sort((a, b) => b.created - a.created);
    list.append(...photos.map(photoCard));
    emptyMessage();
  } catch {
    if (visit === generation) status.textContent = 'Galeri tidak bisa dibuka di browser ini.';
  }
}
