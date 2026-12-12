// Демо-режим без сервера (сборка с VITE_DEMO=1).
// Повторяет поведение Express-бекенда, но хранит сессию и заказы в localStorage браузера.
// В обычном режиме этот файл не используется: фронтенд ходит в настоящий API на :8080.
import goodsData from '../../backend/data/goods.json';
import seedOrders from '../../backend/data/orders.json';

const USER = { id: 1, login: 'user', name: 'Покупатель', password: '12345' };
const SESSION_KEY = 'gadget-hub-demo:session';
const ORDERS_KEY = 'gadget-hub-demo:orders';
const STEP_MS = 20 * 1000; // в демо статус меняется каждые 20 секунд
const STATUSES = [
  { key: 'assembling', label: 'Собираем' },
  { key: 'processing', label: 'Оформляем' },
  { key: 'shipping', label: 'Едет' },
  { key: 'received', label: 'Получен' },
];

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const goods = goodsData.map((g) => ({ ...g, image: g.image.replace(/^\//, '') }));
const memory = {};
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 150));

function store(key, value) {
  memory[key] = value;
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* нет localStorage — работаем в памяти */
  }
}
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return key in memory ? memory[key] : fallback;
  }
}

const loggedIn = () => load(SESSION_KEY, false) === true;
const requireAuth = () => {
  if (!loggedIn()) throw new ApiError('Требуется авторизация', 401);
};
const allOrders = () => load(ORDERS_KEY, seedOrders);
const publicUser = () => ({ id: USER.id, login: USER.login, name: USER.name });

function withStatus(order) {
  const created = new Date(order.createdAt).getTime();
  const manual = STATUSES.findIndex((s) => s.key === order.status);
  const index = order.receivedAt
    ? 3
    : manual >= 0
      ? manual
      : Math.min(2, Math.max(0, Math.floor((Date.now() - created) / STEP_MS)));
  const { userId, ...rest } = order;
  return {
    ...rest,
    qr: `GADGETHUB:${order.id}:${order.pickupCode}`,
    status: STATUSES[index].key,
    statusLabel: STATUSES[index].label,
    statusIndex: index,
    steps: STATUSES.map((s, i) => ({
      key: s.key,
      label: s.label,
      done: i < index,
      current: i === index,
      at: i <= index ? (i === 3 && order.receivedAt) || new Date(created + i * STEP_MS).toISOString() : null,
    })),
  };
}

export const mockApi = {
  async login(login, password) {
    if (login !== USER.login || password !== USER.password) {
      await delay();
      throw new ApiError('Такого пользователя нет, возможно неправильный логин или пароль - проверьте данные', 401);
    }
    store(SESSION_KEY, true);
    return delay({ user: publicUser() });
  },
  async logout() {
    store(SESSION_KEY, null);
    return delay({ ok: true });
  },
  async me() {
    return delay({ user: loggedIn() ? publicUser() : null });
  },
  async goods() {
    return delay(goods);
  },
  async orders() {
    requireAuth();
    return delay(
      allOrders()
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(withStatus)
    );
  },
  async order(id) {
    requireAuth();
    const o = allOrders().find((x) => x.id === Number(id));
    if (!o) throw new ApiError('Заказ не найден', 404);
    return delay(withStatus(o));
  },
  async createOrder(body) {
    requireAuth();
    const byId = new Map(goods.map((g) => [g.id, g]));
    const items = body.items.map((it) => {
      const g = byId.get(Number(it.id));
      return { id: g.id, name: g.name, price: g.price, quantity: it.quantity };
    });
    const orders = allOrders();
    const order = {
      id: orders.reduce((m, o) => Math.max(m, o.id), 62902) + 1,
      userId: USER.id,
      createdAt: new Date().toISOString(),
      items,
      totalCount: items.reduce((s, i) => s + i.quantity, 0),
      totalPrice: items.reduce((s, i) => s + i.quantity * i.price, 0),
      phone: body.phone,
      email: body.email,
      delivery: body.delivery,
      address: body.address,
      payment: body.payment,
      packaging: body.packaging,
      pickupCode: String(Math.floor(Math.random() * 1e6)).padStart(6, '0'),
    };
    store(ORDERS_KEY, [...orders, order]);
    return delay(withStatus(order));
  },
  async pickup(body) {
    let id = Number(body.orderId);
    let code = String(body.code ?? '');
    if (body.qr) {
      const m = String(body.qr).match(/^GADGETHUB:(\d+):(\d{6})$/);
      if (!m) throw new ApiError('Это не QR-код заказа Gadget Hub.', 400);
      id = Number(m[1]);
      code = m[2];
    }
    const orders = allOrders();
    const order = orders.find((o) => o.id === id && o.pickupCode === code);
    if (!order) throw new ApiError('Заказ с таким кодом не найден. Проверьте номер заказа и код выдачи.', 404);
    const st = withStatus(order);
    if (st.status === 'received') throw new ApiError(`Заказ № ${id} уже выдан`, 409);
    if (st.status !== 'shipping') throw new ApiError(`Заказ № ${id} ещё не готов к выдаче (статус: ${st.statusLabel})`, 409);
    order.receivedAt = new Date().toISOString();
    store(ORDERS_KEY, orders);
    return delay(withStatus(order));
  },
};
