/**
 * Gadget Hub — бекенд на ExpressJS (лекции 9-10).
 * Данные о пользователе, товарах и заказах хранятся в JSON-файлах на диске.
 * Чтение/запись файлов — асинхронно через fs.promises (лекция 9).
 * Сессии — в памяти сервера на основе куки (лекция 10).
 */
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 8080;
const FRONTEND_ORIGIN = 'http://localhost:3000';

const app = express();
app.use(express.json());

// API-роуты регистрируются и в корне, и под префиксом /api —
// чтобы фронтенд мог ходить через прокси DevServer без перезаписи путей
const api = express.Router();
app.use(api);
app.use('/api', api);

// --- CORS: фронтенд и бекенд запускаются на разных портах (лекция 10) ---
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', FRONTEND_ORIGIN);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// --- Статические картинки товаров ---
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));

// --- Асинхронная работа с JSON-файлами данных ---
const DATA_DIR = path.join(__dirname, 'data');
const GOODS_FILE = path.join(DATA_DIR, 'goods.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const USER_FILE = path.join(DATA_DIR, 'user.json');

async function readJson(file, fallback) {
  try {
    const text = await fs.promises.readFile(file, 'utf-8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

async function writeJson(file, data) {
  // записываем во временный файл, затем переименовываем — атомарная запись
  const tmp = `${file}.tmp`;
  await fs.promises.writeFile(tmp, JSON.stringify(data, null, 2), 'utf-8');
  await fs.promises.rename(tmp, file);
}

// --- Сессии: sessionId -> имя пользователя (в памяти сервера) ---
const sessions = new Map();

function parseCookies(req) {
  const cookies = {};
  const header = req.headers.cookie;
  if (!header) return cookies;
  for (const pair of header.split(';')) {
    const [key, ...rest] = pair.split('=');
    if (key) cookies[key.trim()] = decodeURIComponent(rest.join('='));
  }
  return cookies;
}

function getSessionUser(req) {
  const { sessionId } = parseCookies(req);
  if (!sessionId) return null;
  return sessions.get(sessionId) || null;
}

// --- Эндпоинты (таблица из раздела 5 задания) ---

// 1. POST /login — проверяет пользователя и открывает сессию
api.post('/login', async (req, res) => {
  const { login, password } = req.body || {};
  if (!login || !password) {
    return res.status(400).json({ error: 'Заполните все обязательные поля' });
  }
  const user = await readJson(USER_FILE, null);
  if (!user || user.login !== login || user.password !== password) {
    return res.status(401).json({
      error: 'Такого пользователя нет, возможно неправильный логин или пароль — проверьте данные'
    });
  }
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, user.login);
  // httpOnly-куки (лекция 10): при работе через прокси DevServer это same-origin
  res.setHeader('Set-Cookie', `sessionId=${sessionId}; Path=/; HttpOnly`);
  res.json({ login: user.login, message: 'Сессия открыта' });
});

// 2. POST /logout — закрывает активную сессию
api.post('/logout', (req, res) => {
  const { sessionId } = parseCookies(req);
  if (sessionId) sessions.delete(sessionId);
  res.setHeader('Set-Cookie', 'sessionId=; Path=/; HttpOnly; Max-Age=0');
  res.json({ message: 'Сессия закрыта' });
});

// Доп. GET /me — кто сейчас залогинен (список эндпоинтов примерный, п.5 ТЗ)
api.get('/me', (req, res) => {
  const login = getSessionUser(req);
  if (!login) return res.status(401).json({ error: 'Не авторизован' });
  res.json({ login });
});

// 3. GET /goods — массив товаров (доступен и без логина: главная показывает хиты/новинки)
api.get('/goods', async (req, res) => {
  const goods = await readJson(GOODS_FILE, []);
  res.json(goods);
});

// 4. GET /orders — история заказов текущего пользователя
api.get('/orders', async (req, res) => {
  if (!getSessionUser(req)) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }
  const orders = await readJson(ORDERS_FILE, []);
  res.json(orders);
});

// 5. POST /orders — создание нового заказа из корзины
api.post('/orders', async (req, res) => {
  if (!getSessionUser(req)) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }
  const body = req.body || {};
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return res.status(400).json({ error: 'Корзина пуста' });
  }

  const goods = await readJson(GOODS_FILE, []);
  const goodById = new Map(goods.map(g => [g.id, g]));

  const orderItems = [];
  for (const item of items) {
    const good = goodById.get(item.id);
    if (!good) {
      return res.status(400).json({ error: `Товар с id=${item.id} не найден` });
    }
    const qty = Math.max(1, Math.floor(Number(item.qty) || 0));
    orderItems.push({ id: good.id, name: good.name, price: good.price, qty });
  }

  const orders = await readJson(ORDERS_FILE, []);
  const id = orders.length > 0 ? orders[orders.length - 1].id + 1 : 1;
  // человекочитаемый номер заказа, как в макете (№ 567800)
  let no = 100000 + Math.floor(Math.random() * 900000);
  while (orders.some(o => o.no === no)) {
    no = 100000 + Math.floor(Math.random() * 900000);
  }
  const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const itemsCount = orderItems.reduce((sum, i) => sum + i.qty, 0);

  const order = {
    id,
    no,
    date: new Date().toISOString(),
    itemsCount,
    total,
    // данные формы оформления заказа
    email: body.email || '',
    phone: body.phone || '',
    deliveryType: body.deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз',
    address: body.address || '',
    payment: body.payment === 'card' ? 'По карте' : 'Наличными',
    packaging: Boolean(body.packaging),
    items: orderItems
  };

  orders.push(order);
  await writeJson(ORDERS_FILE, orders);
  res.status(201).json(order);
});

// 404 — перехват необработанных адресов (лекция 10)
app.use((req, res) => {
  res.status(404).json({ error: 'Не найдено' });
});

app.listen(PORT, () => {
  console.log(`Gadget Hub backend запущен: http://localhost:${PORT}`);
});
