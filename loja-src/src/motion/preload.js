// Intro preload: the hero fonts and the first-screen photos (the four model colors and the thumbnails:
// the color swap has to be instant). Progress is what has really arrived; the rest of the store loads
// as the scroll gets close. 15 s network cap so nobody gets stuck.
export function preload(imgs) {
  const fonts = ['800 1em "Archivo Variable"', '500 1em "Geist Variable"'];
  const total = imgs.length + 1;
  let doneSet = 0;
  const count = () => { doneSet = Math.min(total, doneSet + 1); };
  const decodeImg = (img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve());

  const promises = imgs.map((img) => {
    if (img.getAttribute('loading') === 'lazy') img.loading = 'eager';
    if (img.complete && img.naturalWidth) { count(); return decodeImg(img); }
    return new Promise((ok) => {
      const end = () => { count(); ok(); };
      img.addEventListener('load', end, { once: true });
      img.addEventListener('error', end, { once: true });
    }).then(() => decodeImg(img));
  });
  promises.push(Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => {}))).then(count));

  const cap = new Promise((ok) => setTimeout(ok, 15000));
  return { ready: Promise.race([Promise.all(promises), cap]), progress: () => doneSet / total };
}
