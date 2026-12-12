export function formatPrice(value) {
  return `${value} ₽`;
}

// Склонение: plural(3, ['товар', 'товара', 'товаров']) → 'товара'
export function plural(n, forms) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function goodsCount(n) {
  return `${n} ${plural(n, ['товар', 'товара', 'товаров'])}`;
}

export function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

export function formatRating(r) {
  return Number.isInteger(r) ? String(r) : String(r).replace('.', ',');
}
