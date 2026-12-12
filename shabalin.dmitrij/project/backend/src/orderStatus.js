// Статусы заказа: собираем → оформляем → едет → получен.
//
// Первые три этапа сменяются сами со временем, как будто работают склад и курьер:
// каждый следующий наступает через ORDER_STEP_MINUTES минут после предыдущего
// (по умолчанию 2 минуты, чтобы на защите было видно, как меняется статус).
//
// «Получен» ставится только при выдаче заказа по QR-коду или коду выдачи
// (POST /pickup), тогда у заказа появляется поле receivedAt.
//
// Если у заказа в orders.json явно указано поле "status", используется оно,
// так статус можно выставить вручную, отредактировав файл.
const crypto = require('crypto');

const STATUSES = [
  {key: 'assembling', label: 'Собираем'},
  {key: 'processing', label: 'Оформляем'},
  {key: 'shipping', label: 'Едет'},
  {key: 'received', label: 'Получен'},
];

const STEP_MS =
  Math.max(0.05, Number(process.env.ORDER_STEP_MINUTES) || 2) * 60 * 1000;
const LAST_AUTO = 2; // дальше «Едет» статус сам не продвигается

function getOrderStatus(order, now = Date.now()) {
  const created = new Date(order.createdAt).getTime();
  const manualIndex = STATUSES.findIndex((s) => s.key === order.status);
  let index;
  if (order.receivedAt) index = 3;
  else if (manualIndex >= 0) index = manualIndex;
  else
    index = Math.min(
      LAST_AUTO,
      Math.max(0, Math.floor((now - created) / STEP_MS)),
    );

  const steps = STATUSES.map((s, i) => {
    let at = null;
    if (i <= index) {
      if (i === 3)
        at = order.receivedAt || new Date(created + 3 * STEP_MS).toISOString();
      else at = new Date(created + i * STEP_MS).toISOString();
    }
    return {
      key: s.key,
      label: s.label,
      done: i < index,
      current: i === index,
      at,
    };
  });

  return {
    status: STATUSES[index].key,
    statusLabel: STATUSES[index].label,
    statusIndex: index,
    steps,
  };
}

// Код выдачи — 6 случайных цифр
function generatePickupCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

// Содержимое QR-кода: GADGETHUB:<номер заказа>:<код выдачи>
function qrPayload(order) {
  return `GADGETHUB:${order.id}:${order.pickupCode}`;
}

// Разбор того, что считали с QR-кода или ввели вручную
function parsePickupInput({qr, orderId, code}) {
  if (typeof qr === 'string' && qr.trim()) {
    const m = qr.trim().match(/^GADGETHUB:(\d{1,9}):(\d{6})$/);
    if (!m) return null;
    return {orderId: Number(m[1]), code: m[2]};
  }
  const id = Number(orderId);
  const c = String(code ?? '').trim();
  if (!Number.isInteger(id) || id <= 0 || !/^\d{6}$/.test(c)) return null;
  return {orderId: id, code: c};
}

module.exports = {
  STATUSES,
  getOrderStatus,
  generatePickupCode,
  qrPayload,
  parsePickupInput,
};
