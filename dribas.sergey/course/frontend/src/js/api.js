/**
 * Обёртка над fetch для запросов к бекенду (лекция 10 — AJAX/fetch).
 * Запросы идут на относительные пути /api/* — их проксирует Webpack DevServer
 * на Express-сервер localhost:8080 (см. webpack.config.js).
 */
async function request(path, { method = 'GET', body } = {}) {
  const options = {
    method,
    credentials: 'same-origin', // куки сессии уходят с запросом (лекция 10)
    headers: {}
  };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body); // отправка JSON на сервер (лекция 10)
  }

  // полный перехват AJAX-ошибок: и сетевых, и статусов 4xx/5xx
  const res = await fetch(path, options);
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* пустое тело ответа */
  }
  if (!res.ok) {
    const err = new Error(data.error || `Ошибка сервера: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Эндпоинты бекенда (таблица раздела 5 задания)
export const apiLogin = (login, password) =>
  request('/api/login', { method: 'POST', body: { login, password } });

export const apiLogout = () =>
  request('/api/logout', { method: 'POST' });

export const apiGetMe = () =>
  request('/api/me');

export const apiGetGoods = () =>
  request('/api/goods');

export const apiGetOrders = () =>
  request('/api/orders');

export const apiCreateOrder = (order) =>
  request('/api/orders', { method: 'POST', body: order });

/** URL картинки товара (статика Express, проксируется DevServer) */
export const goodImage = (good) => `/images/${good.image}`;
