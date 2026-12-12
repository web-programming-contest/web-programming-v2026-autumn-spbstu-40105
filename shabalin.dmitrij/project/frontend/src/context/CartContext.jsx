import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

// Корзина хранится в localStorage браузера, отдельно для каждого пользователя:
// ключ gadget-hub:cart:<login>, значение — { [goodId]: quantity }
const CartContext = createContext(null);
const MAX_QTY = 99;

function storageKey(user) {
  return user ? `gadget-hub:cart:${user.login}` : null;
}

function readCart(key) {
  if (!key) return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    const clean = {};
    for (const [id, qty] of Object.entries(parsed)) {
      const n = Number(qty);
      if (Number.isInteger(n) && n > 0) clean[id] = Math.min(n, MAX_QTY);
    }
    return clean;
  } catch {
    return {};
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = storageKey(user);
  const [items, setItems] = useState(() => readCart(key));

  // Сменился пользователь (вход/выход) — подгружаем его корзину
  useEffect(() => {
    setItems(readCart(key));
  }, [key]);

  // Синхронизация между вкладками браузера
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key) setItems(readCart(key));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const save = useCallback(
    (updater) => {
      setItems((prev) => {
        const next = updater(prev);
        if (key) {
          try {
            if (Object.keys(next).length) localStorage.setItem(key, JSON.stringify(next));
            else localStorage.removeItem(key);
          } catch {
            /* localStorage может быть недоступен — корзина останется в памяти */
          }
        }
        return next;
      });
    },
    [key]
  );

  const setQty = useCallback(
    (id, qty) =>
      save((prev) => {
        const next = { ...prev };
        if (qty <= 0) delete next[id];
        else next[id] = Math.min(qty, MAX_QTY);
        return next;
      }),
    [save]
  );

  const add = useCallback((id) => save((prev) => ({ ...prev, [id]: Math.min((prev[id] || 0) + 1, MAX_QTY) })), [save]);
  const decrement = useCallback(
    (id) =>
      save((prev) => {
        const next = { ...prev };
        if ((next[id] || 0) <= 1) delete next[id];
        else next[id] -= 1;
        return next;
      }),
    [save]
  );
  const remove = useCallback(
    (ids) =>
      save((prev) => {
        const next = { ...prev };
        for (const id of ids) delete next[id];
        return next;
      }),
    [save]
  );
  const clear = useCallback(() => save(() => ({})), [save]);

  const value = useMemo(() => {
    const totalCount = Object.values(items).reduce((s, q) => s + q, 0);
    return {
      items,
      totalCount,
      qtyOf: (id) => items[id] || 0,
      add,
      decrement,
      setQty,
      remove,
      clear,
      maxQty: MAX_QTY,
    };
  }, [items, add, decrement, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
