const express = require('express');
const session = require('express-session');
const cors = require('cors');
const crypto = require('crypto');
const {readJson, updateJson} = require('./storage');
const {
  getOrderStatus,
  generatePickupCode,
  qrPayload,
  parsePickupInput,
} = require('./orderStatus');

const PORT = process.env.PORT || 8080;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

const app = express();

app.use(cors({origin: FRONTEND_ORIGIN, credentials: true}));
app.use(express.json({limit: '100kb'}));
app.use(
  session({
    name: 'gh.sid',
    secret: process.env.SESSION_SECRET || 'gadget-hub-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 * 7},
  }),
);

// Логирование запросов в консоль — удобно на защите проекта
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    console.log(
      `${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - started} мс)`,
    );
  });
  next();
});

const asyncRoute = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function publicUser(user) {
  return {id: user.id, login: user.login, name: user.name};
}

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({error: 'Требуется авторизация'});
  }
  next();
}

// ---------- Аутентификация ----------

// 1. POST /login — проверяет логин и пароль, открывает сессию
app.post(
  '/login',
  asyncRoute(async (req, res) => {
    const {login, password} = req.body || {};
    if (
      typeof login !== 'string' ||
      typeof password !== 'string' ||
      !login.trim() ||
      !password
    ) {
      return res.status(400).json({error: 'Заполните логин и пароль'});
    }
    const users = await readJson('users');
    const user = users.find((u) => u.login === login.trim());
    const ok =
      user &&
      crypto.timingSafeEqual(
        Buffer.from(hashPassword(password, user.salt), 'hex'),
        Buffer.from(user.passwordHash, 'hex'),
      );
    if (!ok) {
      return res.status(401).json({
        error:
          'Такого пользователя нет, возможно неправильный логин или пароль - проверьте данные',
      });
    }
    req.session.regenerate((err) => {
      if (err)
        return res.status(500).json({error: 'Не удалось создать сессию'});
      req.session.userId = user.id;
      res.json({user: publicUser(user)});
    });
  }),
);

// 2. POST /logout — закрывает сессию
app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('gh.sid');
    res.json({ok: true});
  });
});

// Дополнительно: GET /me — кто сейчас залогинен (нужно фронтенду после перезагрузки страницы)
app.get(
  '/me',
  asyncRoute(async (req, res) => {
    if (!req.session.userId) return res.json({user: null});
    const users = await readJson('users');
    const user = users.find((u) => u.id === req.session.userId);
    res.json({user: user ? publicUser(user) : null});
  }),
);

// ---------- Товары ----------

// 3. GET /goods — массив всех товаров
app.get(
  '/goods',
  asyncRoute(async (req, res) => {
    const goods = await readJson('goods');
    res.json(goods);
  }),
);

// ---------- Заказы ----------

function orderSummary(order) {
  return {
    id: order.id,
    createdAt: order.createdAt,
    totalCount: order.totalCount,
    totalPrice: order.totalPrice,
    items: order.items,
    phone: order.phone,
    email: order.email,
    delivery: order.delivery,
    address: order.address,
    payment: order.payment,
    packaging: order.packaging,
    receivedAt: order.receivedAt || null,
    ...getOrderStatus(order),
  };
}

// Для владельца заказа добавляем код выдачи и содержимое QR-кода
function ownerOrder(order) {
  return {
    ...orderSummary(order),
    pickupCode: order.pickupCode,
    qr: qrPayload(order),
  };
}

// 4. GET /orders — заказы текущего пользователя (сначала новые)
app.get(
  '/orders',
  requireAuth,
  asyncRoute(async (req, res) => {
    const orders = await readJson('orders');
    const mine = orders
      .filter((o) => o.userId === req.session.userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(ownerOrder);
    res.json(mine);
  }),
);

const PHONE_RE = /^\+?[\d\s()-]{10,20}$/;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function validateOrder(body) {
  const errors = {};
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const digits = phone.replace(/\D/g, '');
  if (!phone) errors.phone = 'Заполните обязательное поле';
  else if (!PHONE_RE.test(phone) || !/^[78][3-9]\d{9}$/.test(digits))
    errors.phone = 'Введите номер полностью: +7 (900) 123-45-67';
  if (email && (email.length > 100 || !EMAIL_RE.test(email)))
    errors.email = 'Введите e-mail в формате name@example.ru';
  if (!['pickup', 'delivery'].includes(body.delivery))
    errors.delivery = 'Выберите способ получения';
  if (body.delivery === 'delivery') {
    if (!address) errors.address = 'Заполните обязательное поле';
    else if (address.length < 10 || address.length > 200 || !/\d/.test(address))
      errors.address = 'Укажите город, улицу и дом';
  }
  if (body.payment != null && !['card', 'cash'].includes(body.payment))
    errors.payment = 'Неизвестный способ оплаты';
  if (!Array.isArray(body.items) || body.items.length === 0)
    errors.items = 'Корзина пуста';
  return {errors, phone, email, address};
}

// Дополнительно: GET /orders/:id — один заказ текущего пользователя (с актуальным статусом)
app.get(
  '/orders/:id',
  requireAuth,
  asyncRoute(async (req, res) => {
    const orders = await readJson('orders');
    const order = orders.find(
      (o) => o.id === Number(req.params.id) && o.userId === req.session.userId,
    );
    if (!order) return res.status(404).json({error: 'Заказ не найден'});
    res.json(ownerOrder(order));
  }),
);

// 5. POST /orders — создаёт новый заказ
app.post(
  '/orders',
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const {errors, phone, email, address} = validateOrder(body);
    if (Object.keys(errors).length)
      return res
        .status(400)
        .json({error: 'Проверьте данные заказа', fields: errors});

    // Цены и названия берём с сервера, а не из запроса
    const goods = await readJson('goods');
    const byId = new Map(goods.map((g) => [g.id, g]));
    const items = [];
    for (const it of body.items) {
      const good = byId.get(Number(it.id));
      const quantity = Number(it.quantity);
      if (
        !good ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          error: 'В корзине есть неизвестный товар или неверное количество',
        });
      }
      items.push({id: good.id, name: good.name, price: good.price, quantity});
    }

    const order = await updateJson('orders', (orders) => {
      const maxId = orders.reduce((m, o) => Math.max(m, o.id), 62902);
      const created = {
        id: maxId + 1,
        userId: req.session.userId,
        createdAt: new Date().toISOString(),
        items,
        totalCount: items.reduce((s, i) => s + i.quantity, 0),
        totalPrice: items.reduce((s, i) => s + i.quantity * i.price, 0),
        phone,
        email,
        delivery: body.delivery,
        address: body.delivery === 'delivery' ? address : '',
        payment: body.payment ?? null,
        packaging: Boolean(body.packaging),
        pickupCode: generatePickupCode(),
      };
      orders.push(created);
      return created;
    });

    res.status(201).json(ownerOrder(order));
  }),
);

// Дополнительно: POST /pickup — выдача заказа по QR-коду или по номеру заказа и коду выдачи.
// Это действие курьера или сотрудника пункта выдачи, поэтому вход покупателя не нужен:
// подтверждением служит сам секретный код. Тело: { qr } или { orderId, code }.
const pickupAttempts = new Map(); // простая защита от перебора кодов: не больше 10 ошибок в минуту с одного адреса

app.post(
  '/pickup',
  asyncRoute(async (req, res) => {
    const ip = req.ip;
    const now = Date.now();
    const recent = (pickupAttempts.get(ip) || []).filter(
      (t) => now - t < 60_000,
    );
    if (recent.length >= 10) {
      return res
        .status(429)
        .json({error: 'Слишком много неверных попыток. Подождите минуту.'});
    }

    const parsed = parsePickupInput(req.body || {});
    if (!parsed) {
      return res.status(400).json({
        error:
          'Это не QR-код заказа Gadget Hub. Номер заказа — цифры, код выдачи — 6 цифр.',
      });
    }

    const result = await updateJson('orders', (orders) => {
      const order = orders.find((o) => o.id === parsed.orderId);
      if (!order || !order.pickupCode || order.pickupCode !== parsed.code)
        return {error: 'wrong'};
      const {status} = getOrderStatus(order);
      if (status === 'received') return {error: 'already', order: {...order}};
      if (status !== 'shipping') return {error: 'not_ready', order: {...order}};
      order.receivedAt = new Date().toISOString();
      delete order.status;
      return {order: {...order}};
    });

    if (result.error === 'wrong') {
      pickupAttempts.set(ip, [...recent, now]);
      return res.status(404).json({
        error:
          'Заказ с таким кодом не найден. Проверьте номер заказа и код выдачи.',
      });
    }
    if (result.error === 'already') {
      return res.status(409).json({
        error: `Заказ № ${result.order.id} уже выдан ${new Date(result.order.receivedAt).toLocaleString('ru-RU')}`,
      });
    }
    if (result.error === 'not_ready') {
      const {statusLabel} = getOrderStatus(result.order);
      return res.status(409).json({
        error: `Заказ № ${result.order.id} ещё не готов к выдаче (статус: ${statusLabel})`,
      });
    }

    // Курьеру показываем только то, что нужно для выдачи, без телефона и e-mail покупателя
    const o = orderSummary(result.order);
    res.json({
      id: o.id,
      items: o.items,
      totalCount: o.totalCount,
      totalPrice: o.totalPrice,
      delivery: o.delivery,
      receivedAt: o.receivedAt,
      status: o.status,
      statusLabel: o.statusLabel,
    });
  }),
);

app.use((req, res) => res.status(404).json({error: 'Не найдено'}));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({error: 'Внутренняя ошибка сервера'});
});

// Миграция данных: у заказов из старых версий проекта нет кода выдачи.
// Добавляем его, а заказы старше суток считаем уже полученными.
async function migrateOrders() {
  let changed = 0;
  await updateJson('orders', (orders) => {
    for (const o of orders) {
      if (!o.pickupCode) {
        o.pickupCode = generatePickupCode();
        changed++;
      }
      if (
        !o.receivedAt &&
        !o.status &&
        Date.now() - new Date(o.createdAt).getTime() > 24 * 60 * 60 * 1000
      ) {
        o.receivedAt = new Date(
          new Date(o.createdAt).getTime() + 6 * 60 * 60 * 1000,
        ).toISOString();
        changed++;
      }
    }
  });
  if (changed) console.log(`Обновлены данные старых заказов (${changed})`);
}

migrateOrders().catch((e) =>
  console.error('Не удалось обновить orders.json:', e),
);

app.listen(PORT, () => {
  console.log(`Gadget Hub API запущен на http://localhost:${PORT}`);
});
