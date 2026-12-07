/**
 * Общие утилиты: экранирование, цены, даты, плюрализация, звёзды рейтинга,
 * словари типов и цветов для фильтров каталога.
 */

/** Экранирование HTML — защита от «сломанной» разметки при длинных названиях */
export function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Формат цены в рублях: 99990 -> "99 990 ₽" */
export function formatPrice(value) {
  return `${value.toLocaleString('ru-RU')} ₽`;
}

/** Формат даты: ISO -> "25.11.2026" */
export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU');
}

/** Русский плюрализаз: plural(3, 'товар', 'товара', 'товаров') -> 'товара' */
export function plural(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Звёзды рейтинга по 5-балльной шкале (SVG, частичная заливка) */
export function starsHTML(rating) {
  const star = (fill) =>
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="${fill}"><path d="M12 2l2.9 6.3 6.9.6-5.2 4.6 1.5 6.8L12 16.9 5.9 20.3l1.5-6.8L2.2 8.9l6.9-.6L12 2z"/></svg>`;
  const pct = Math.round((rating / 5) * 100);
  return `
    <span class="rating__stars">
      <span>${star('#D9DEE8').repeat(5)}</span>
      <span class="rating__fill" style="width:${pct}%">${star('#FACC15').repeat(5)}</span>
    </span>`;
}

/** Словарь типов товаров: ключ -> название на русском (фильтр «Тип товара») */
export const TYPES = {
  smartphone: 'Смартфоны',
  smartwatch: 'Умные часы',
  bracelet: 'Фитнес браслеты',
  headphones: 'Наушники',
  speakers: 'Портативная акустика',
  vr: 'Очки виртуальной реальности',
  transport: 'Электротранспорт',
  gadgets: 'Умные гаджеты',
  accessories: 'Аксессуары'
};

/** Словарь цветов: ключ -> (название, css-цвет точки) — фильтр «Цвет» */
export const COLORS = {
  red: { title: 'Красный', dot: '#E5484D' },
  yellow: { title: 'Желтый', dot: '#F5D90A' },
  green: { title: 'Зеленый', dot: '#30A46C' },
  lightblue: { title: 'Голубой', dot: '#61B2F2' },
  blue: { title: 'Синий', dot: '#115EFB' },
  purple: { title: 'Фиолетовый', dot: '#8E4EC6' },
  beige: { title: 'Бежевый', dot: '#E7DCC7' },
  white: { title: 'Белый', dot: '#FFFFFF' },
  grey: { title: 'Серый', dot: '#9AA2B1' },
  black: { title: 'Черный', dot: '#23262F' }
};
