// Key the immutable HTML layers by their source, before browser-specific DOM normalization.
export function tileName({ html, w, h, k = 3, wrap = true, cls = '' }) {
  const src = JSON.stringify([w, h, k, wrap, cls, html]);
  let hash = 2166136261;
  for (let i = 0; i < src.length; ++i) hash = Math.imul(hash ^ src.charCodeAt(i), 16777619);
  return 'tiles/' + (hash >>> 0).toString(16) + '.png';
}
