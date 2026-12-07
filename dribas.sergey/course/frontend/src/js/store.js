/**
 * Состояние приложения: авторизация (бекенд-сессия) и корзина (localStorage).
 * Корзина хранится в localStorage под ключом gh_cart (лекция 8).
 */

// ---------- глобальное состояние ----------
export const state = {
  user: null, // имя залогиненного пользователя или null
  goods: [] // кэш списка товаров с бекенда
};

/** Загружает товары с бекенда (один раз, дальше из кэша) */
export async function ensureGoods() {
  if (state.goods.length === 0) {
    const { apiGetGoods } = await import('./api.js');
    state.goods = await apiGetGoods();
  }
  return state.goods;
}

export function findGood(id) {
  return state.goods.find(g => g.id === Number(id)) || null;
}

// ---------- корзина в localStorage ----------
const CART_KEY = 'gh_cart'; // формат: [{ "id": 1, "qty": 2 }]

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const arr = raw ? JSON.parse(raw) : []; // JSON.parse может бросить исключение (лекция 8)
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/** Количество единиц товара в корзине */
export function getQty(id) {
  const item = loadCart().find(i => i.id === Number(id));
  return item ? item.qty : 0;
}

/** Установка количества: qty=0 удаляет товар из корзины */
export function setQty(id, qty) {
  const cart = loadCart();
  const numId = Number(id);
  const idx = cart.findIndex(i => i.id === numId);
  if (qty <= 0) {
    if (idx !== -1) cart.splice(idx, 1);
  } else if (idx !== -1) {
    cart[idx].qty = qty;
  } else {
    cart.push({ id: numId, qty });
  }
  saveCart(cart);
}

/** Суммарное число единиц товаров (для бейджа в шапке) */
export function cartCount() {
  return loadCart().reduce((sum, i) => sum + i.qty, 0);
}

/** Содержимое корзины [{id, qty}] */
export function getCart() {
  return loadCart();
}

/** Очистка корзины — после оформления заказа (ТЗ п.4.5.1) */
export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

/** Удаление нескольких товаров по id (удалить выбранные) */
export function removeItems(ids) {
  const idSet = new Set(ids.map(Number));
  saveCart(loadCart().filter(i => !idSet.has(i.id)));
}
