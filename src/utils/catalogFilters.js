export const normalize = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const initialFilters = { query: '', size: '', min: '', max: '', inStock: false, sort: 'default' };
export function filterProducts(products, category, filters) {
  const { query, size, min, max, inStock, sort } = filters;
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const result = products.filter(p => {
    const text = normalize(`${p.name ?? ''} ${p.description ?? ''}`);
    const price = Number(p.price);
    return (category === 'todas' || normalize(p.category) === normalize(category)) &&
      terms.every(term => text.includes(term)) &&
      (!size || normalize(p.size) === normalize(size)) &&
      (min === '' || price >= Number(min)) && (max === '' || price <= Number(max)) &&
      (!inStock || Number(p.stock) > 0);
  });
  if (sort === 'priceAsc') result.sort((a,b) => Number(a.price)-Number(b.price));
  if (sort === 'priceDesc') result.sort((a,b) => Number(b.price)-Number(a.price));
  if (sort === 'name') result.sort((a,b) => String(a.name ?? '').localeCompare(String(b.name ?? ''), 'es'));
  return result;
}
