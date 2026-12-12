// Обёртка над fetch для общения с бекендом.
// В режиме разработки Vite проксирует /api/* на http://localhost:8080.
const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Сервер недоступен. Проверьте, что бекенд запущен на порту 8080.', 0);
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = (data && data.error) || `Ошибка ${response.status}`;
    throw new ApiError(message, response.status, data);
  }
  return data;
}

const realApi = {
  login: (login, password) => request('/login', { method: 'POST', body: { login, password } }),
  logout: () => request('/logout', { method: 'POST' }),
  me: () => request('/me'),
  goods: () => request('/goods'),
  orders: () => request('/orders'),
  order: (id) => request(`/orders/${id}`),
  createOrder: (order) => request('/orders', { method: 'POST', body: order }),
  pickup: (body) => request('/pickup', { method: 'POST', body }),
};

// Сборка с VITE_DEMO=1 работает без бекенда: запросы обслуживает mockApi.js в браузере
const DEMO = import.meta.env.VITE_DEMO === '1';
const demo = DEMO ? import('./mockApi.js').then((m) => m.mockApi) : null;

export const api = DEMO
  ? Object.fromEntries(Object.keys(realApi).map((name) => [name, async (...args) => (await demo)[name](...args)]))
  : realApi;
