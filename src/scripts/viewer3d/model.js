/** First loading stage for any attraction viewer: the packed model (.pack.gz), or the standard .glb where the packed one cannot be used. */
import { unpack, packed } from './unpack.js';
import { fetchFile } from './detail.js';

/** Decodes a picture off the main thread; `cap` limits its width (small screens). */
export async function bitmap(bytes, type, cap = Infinity) {
  const b = new Blob([bytes], { type }), o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, i = await createImageBitmap(b, o); if (i.width <= cap) return i;
  const h = Math.round(i.height * cap / i.width); i.close(); return createImageBitmap(b, { ...o, resizeWidth: cap, resizeHeight: h, resizeQuality: 'medium' });
}
const gunzip = async (b) => (b[0] === 31 && b[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b.buffer);      // a host may already have unpacked it

/** The standard .glb takes over in a browser that cannot unpack the light file or show its pictures, or when that file cannot be fetched. It holds the full pictures already: `complete`, so there is no second stage.
 * `fresh`: a second try, which must not be answered by a failure the browser remembered. */
export async function loadModel(url, fallback, { cap, signal, fresh } = {}) {
  const how = { signal, cache: fresh ? 'reload' : 'default' };
  if (typeof DecompressionStream !== 'undefined') try {
    const raw = await fetchFile(url, how), buf = await gunzip(raw); if (!packed(buf)) return standard(buf, cap);
    const m = unpack(buf); m.bytes = raw.length; m.bmps = await Promise.all(m.pictures.map((p, i) => (p ? bitmap(p, m.j.images[i].mimeType, cap) : null))); return m;
  } catch (e) { if (!fallback || signal?.aborted) throw e; console.info('Using the standard model file:', e.message); }
  return standard((await fetchFile(fallback || url, how)).buffer, cap);
}
async function standard(buf, cap) {
  const dv = new DataView(buf); if (buf.byteLength < 28 || dv.getUint32(0, true) !== 0x46546c67) throw new Error('Not a GLB');
  const jl = dv.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 28 + jl, L = j.scenes[0].extras.light, tables = [L.image, L.look];
  const bmps = await Promise.all(j.images.map((im, i) => { const v = j.bufferViews[im.bufferView]; return bitmap(new Uint8Array(buf, bin + v.byteOffset, v.byteLength), im.mimeType, tables.includes(i) ? undefined : cap); }));
  const volume = tables.map((i) => { const b = bmps[i], c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close(); bmps[i] = null; return new Uint8Array(x.getImageData(0, 0, c.width, c.height).data.buffer); });
  return { j, bin: new Uint8Array(buf, bin), volume, bmps, bytes: buf.byteLength, complete: true };
}
