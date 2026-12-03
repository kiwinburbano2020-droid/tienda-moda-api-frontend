export function readFavorites(account, storage = globalThis.localStorage) {
  if (!account) return [];
  try {
    const ids = JSON.parse(storage.getItem(`tienda-moda-favorites:${account}`) || '[]');
    return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === 'string'))] : [];
  } catch { return []; }
}

export function toggleFavorite(ids, id) {
  return ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
}
