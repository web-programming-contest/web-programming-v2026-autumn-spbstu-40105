import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

// Список товаров загружается с бекенда один раз и используется на всех страницах
const GoodsContext = createContext(null);

export function GoodsProvider({ children }) {
  const [goods, setGoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .goods()
      .then(setGoods)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  return <GoodsContext.Provider value={{ goods, loading, error, reload: load }}>{children}</GoodsContext.Provider>;
}

export function useGoods() {
  return useContext(GoodsContext);
}
