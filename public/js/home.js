import { settings, renderFrame, samplePhotos, themeById } from './frames.js';

// Read nine square portraits from one locally hosted contact sheet.
async function getPortraits() {
  const image = new Image();
  image.src = new URL('../logo_IHC/portraits.png', import.meta.url);
  try { await image.decode(); } catch { return [...samplePhotos(), ...samplePhotos()]; }
  const cell = image.naturalWidth / 3;
  return Array.from({ length: 9 }, (_, i) => {
    const tile = document.createElement('canvas');
    tile.width = tile.height = Math.floor(cell) - 8;
    tile.getContext('2d').drawImage(image, i%3*cell+4, Math.floor(i/3)*cell+4,
      tile.width, tile.height, 0, 0, tile.width, tile.height);
    return tile;
  });
}

export async function showHome(home, date, choose) {
  const photos = await getPortraits();
  const box = document.querySelector('#strips');
  const pages = document.querySelector('#pages');
  const groups = Math.ceil(home.length / 3);
  const orders = [[0,3,6], [1,4,7], [2,5,8]];
  let current = 0;
  function show(page) {
    current = page;
    box.replaceChildren(...home.slice(page * 3, page * 3 + 3).map((id, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.id = id;
      button.setAttribute('aria-label', 'Pratinjau ' + themeById(id).name);
      button.setAttribute('aria-haspopup', 'dialog');
      button.onclick = () => choose(id);
      const print = document.createElement('span');
      print.className = 'home-print';
      print.append(renderFrame(id, 'strip3', orders[i].map(k => photos[k]), 420, { date }));
      button.append(print);
      if (themeById(id).locked) {
        const tag = document.createElement('strong');
        tag.textContent = 'Rp' + settings.frames[id].price.toLocaleString('id-ID');
        tag.className = 'price-tag';
        button.setAttribute('aria-label', 'Pratinjau ' + themeById(id).name + ', ' + tag.textContent);
        button.append(tag);
      }
      return button;
    }));
    [...pages.children].forEach((button, i) => button.setAttribute('aria-pressed', i === page));
  }
  if (groups > 1) {
    for (let i = 0; i < groups; i++) {
      const page = document.createElement('button');
      page.setAttribute('aria-label', 'Halaman ' + (i+1));
      page.onclick = () => show(i);
      pages.append(page);
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(() => {
        if (!document.hidden && document.body.dataset.screen === 'home' &&
            !document.querySelector('dialog[open]') && !box.matches(':hover,:focus-within'))
          show((current+1) % groups);
      }, 7000);
    }
  }
  show(0);
}
