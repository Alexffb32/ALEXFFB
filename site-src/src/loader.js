// Downloads everything before opening (the intro line shows the real download, in bytes) and hands the files back as
// Blobs. A file that fails doesn't hold up the intro: it comes back null and the caller decides (a card without a photo leaves the ring).
export async function download(items, onProgress) {
  const total = items.reduce((s, a) => s + a.weight, 0);
  const loaded = new Map();
  const announce = () => {
    let s = 0;
    for (const v of loaded.values()) s += v;
    onProgress(Math.min(1, s / total));
  };
  return Promise.all(items.map(async (a) => {
    try {
      const r = await fetch(a.url);
      if (!r.ok) throw new Error(`${r.status} ${a.url}`);
      const byteSize = Number(r.headers.get('content-length')) || a.weight;
      const kind = r.headers.get('content-type') || '';
      if (!r.body) {
        const b = await r.blob();
        loaded.set(a.url, a.weight);
        announce();
        return b;
      }
      const reader = r.body.getReader();
      const parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        n += value.length;
        loaded.set(a.url, a.weight * Math.min(1, n / byteSize));
        announce();
      }
      loaded.set(a.url, a.weight);
      announce();
      return new Blob(parts, { type: kind });
    } catch (err) {
      console.warn('[bounce] failed to load', a.url, err);
      loaded.set(a.url, a.weight);
      announce();
      return null;
    }
  }));
}

export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
