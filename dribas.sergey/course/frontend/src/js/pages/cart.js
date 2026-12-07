/**
 * Страница оформления заказа (ТЗ п.4.5): вкладки «Корзина» и «История заказов».
 */
import * as icons from '../icons.js';
import { esc, formatPrice, formatDate, plural } from '../utils.js';
import { goodImage, apiGetOrders, apiCreateOrder } from '../api.js';
import { ensureGoods, getCart, getQty, setQty, removeItems, clearCart, findGood } from '../store.js';
import { renderHeader } from '../header.js';
import { confirmPopup, alertPopup } from '../modal.js';

export async function renderCartPage(app) {
  checkedIds.clear(); // при входе на страницу отметок нет
  app.innerHTML = `
    <h1 class="page-title page-title--cart">Корзина</h1>
    <div class="cart-page">
      <div class="tabs">
        <button class="tab is-active" data-tab="cart">Корзина</button>
        <button class="tab" data-tab="history">История заказов</button>
      </div>
      <div id="cart-content"></div>
    </div>`;

  const content = app.querySelector('#cart-content');

  app.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      app.querySelectorAll('.tab').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      if (tab.dataset.tab === 'cart') renderCartTab(content);
      else renderHistoryTab(content);
    });
  });

  await renderCartTab(content);
}

// ------------------------- вкладка «Корзина» -------------------------

async function renderCartTab(content) {
  const cart = getCart();
  if (cart.length === 0) {
    // пустая корзина — текст и ссылки из ТЗ п.4.5.1 (как в макете)
    content.innerHTML = `
      <div class="cart-empty">
        <h2>Пока пусто</h2>
        <p>Ознакомьтесь с новинками и хитами на главной<br>или найдите нужное в каталоге</p>
        <div class="cart-empty__actions">
          <a class="btn" href="#/catalog">Перейти в каталог</a>
          <a class="btn btn--outline" href="#/">Главная страница</a>
        </div>
      </div>`;
    return;
  }

  await ensureGoods();
  const rows = cart.map(({ id, qty }) => ({ good: findGood(id), qty }))
    .filter(r => r.good);

  const rowsHTML = rows.map(({ good, qty }) => `
    <div class="cart-item" data-row="${good.id}">
      <input type="checkbox" class="cart-item__check" data-check-id="${good.id}" ${checkedIds.has(good.id) ? 'checked' : ''} aria-label="Выбрать товар">
      <div class="cart-item__photo"><img src="${goodImage(good)}" alt="${esc(good.name)}"></div>
      <p class="cart-item__name">${esc(good.name)}</p>
      <div class="cart-stepper">
        <button class="cart-stepper__btn" data-action="dec" data-id="${good.id}" title="Убрать одну штуку">${icons.minus}</button>
        <span class="cart-stepper__pill">${qty} шт.</span>
        <button class="cart-stepper__btn cart-stepper__btn--plus" data-action="inc" data-id="${good.id}" title="Добавить одну штуку">${icons.plus}</button>
      </div>
      <span class="cart-item__sum">${formatPrice(good.price * qty)}</span>
      <button class="cart-item__remove" data-action="remove" data-id="${good.id}" title="Удалить товар">
        ${icons.close}<span>Удалить</span>
      </button>
    </div>`).join('');

  const total = rows.reduce((sum, { good, qty }) => sum + good.price * qty, 0);
  const count = rows.reduce((sum, { qty }) => sum + qty, 0);

  content.innerHTML = `
    <div class="cart-card">
      <div class="cart-toolbar">
        <label class="check">
          <input type="checkbox" id="check-all" ${rows.length > 0 && checkedIds.size === rows.length ? 'checked' : ''}>
          <span class="check__box">${icons.check}</span>Выбрать все
        </label>
        <button class="cart-toolbar__remove" id="btn-remove-checked" ${checkedIds.size === 0 ? 'disabled' : ''}>
          ${icons.close}<span>Удалить все</span>
        </button>
      </div>
      <div class="cart-list" id="cart-list">${rowsHTML}</div>
      <p class="cart__total">${count} ${plural(count, 'товар', 'товара', 'товаров')} на ${formatPrice(total)}</p>
    </div>

    <div class="order-form-wrap">
      <h2 class="order-form__title">Оформление заказа</h2>
      <form class="order-form" id="order-form" novalidate>
        <div class="field" data-field="phone">
          <label class="field__label" for="of-phone">Телефон <span class="field__star">*</span></label>
          <input class="input" id="of-phone" name="phone" type="tel" placeholder="+7 (___) ___-__-__">
          <span class="field__error">Заполните обязательное поле</span>
        </div>
        <div class="field" data-field="email">
          <label class="field__label" for="of-email">E-mail</label>
          <input class="input" id="of-email" name="email" type="email" placeholder="gadget@hub.ru">
          <span class="field__input-note">необязательное поле</span>
        </div>
        <div class="field field--wide">
          <span class="field__label">Способ получения</span>
          <div class="radio-line">
            <label class="radio">
              <input type="radio" name="deliveryType" value="pickup" checked>
              <span class="radio__dot"></span>Самовывоз
            </label>
            <label class="radio">
              <input type="radio" name="deliveryType" value="delivery">
              <span class="radio__dot"></span>Доставка
            </label>
          </div>
        </div>
        <div class="field field--wide" data-field="address" id="address-field" hidden>
          <label class="field__label" for="of-address">Адрес доставки <span class="field__star">*</span></label>
          <input class="input input--wide" id="of-address" name="address" type="text" placeholder="Санкт-Петербург, ул. ...">
          <span class="field__error">Заполните обязательное поле</span>
        </div>
        <div class="field">
          <label class="field__label" for="of-payment">Способ оплаты</label>
          <select class="select" id="of-payment" name="payment">
            <option value="card" selected>По карте</option>
            <option value="cash">Наличными</option>
          </select>
        </div>
        <div class="field field--wide">
          <label class="check">
            <input type="checkbox" id="of-packaging" name="packaging">
            <span class="check__box">${icons.check}</span>Нужна упаковка
          </label>
        </div>
        <div class="order-form__actions">
          <button class="btn" type="submit">Оформить заказ</button>
        </div>
      </form>
    </div>`;

  bindCartEvents(content);
}

// отмеченные чекбоксами товары — состояние сохраняется между перерисовками
const checkedIds = new Set();

/** события вкладки «Корзина»: чекбоксы, +/-, удаление, форма */
function bindCartEvents(content) {
  // «Выбрать все» — отмечает все чекбоксы товаров
  content.querySelector('#check-all').addEventListener('change', (e) => {
    const checked = e.target.checked;
    content.querySelectorAll('[data-check-id]').forEach(c => {
      c.checked = checked;
      if (checked) checkedIds.add(Number(c.dataset.checkId));
      else checkedIds.delete(Number(c.dataset.checkId));
    });
    syncToolbar(content);
  });

  content.querySelectorAll('[data-check-id]').forEach(c => {
    c.addEventListener('change', () => {
      const id = Number(c.dataset.checkId);
      if (c.checked) checkedIds.add(id);
      else checkedIds.delete(id);
      syncToolbar(content);
    });
  });

  // кнопки +/-, удаление одного товара
  content.querySelector('#cart-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const good = findGood(id);
    if (!good) return;

    if (btn.dataset.action === 'inc') {
      setQty(id, getQty(id) + 1);
      renderCartTab(content);
    } else if (btn.dataset.action === 'dec') {
      setQty(id, getQty(id) - 1);
      renderHeader();
      renderCartTab(content);
    } else if (btn.dataset.action === 'remove') {
      // попап «Вы действительно хотите удалить…?» (ТЗ п.4.5.1)
      const yes = await confirmPopup(`Вы действительно хотите удалить «${esc(good.name)}»?`);
      if (yes) {
        setQty(id, 0);
        renderHeader();
        renderCartTab(content);
      }
    }
  });

  // удаление отмеченных чекбоксами товаров (ТЗ п.4.5.1)
  content.querySelector('#btn-remove-checked').addEventListener('click', async () => {
    const checked = Array.from(checkedIds);
    if (checked.length === 0) return;
    const yes = await confirmPopup(`Удалить выбранные товары (${checked.length} шт.)?`);
    if (yes) {
      removeItems(checked);
      checkedIds.clear();
      renderHeader();
      renderCartTab(content);
    }
  });

  // радио «доставка» показывает поле адреса (ТЗ п.4.5.1)
  content.querySelectorAll('input[name="deliveryType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      content.querySelector('#address-field').hidden =
        content.querySelector('input[name="deliveryType"]:checked').value !== 'delivery';
    });
  });

  // отправка формы оформления заказа (ТЗ п.4.5.1)
  content.querySelector('#order-form').addEventListener('submit', async (e) => {
    e.preventDefault(); // запрет отправки формы по умолчанию (лекция 10)
    const form = e.target;

    const phone = form.phone.value.trim();
    const deliveryType = form.deliveryType.value;
    const address = form.address.value.trim();

    // валидация: пустые обязательные поля подсвечиваются красным
    let valid = true;
    markField(form, 'phone', !!phone);
    if (!phone) valid = false;
    if (deliveryType === 'delivery') {
      markField(form, 'address', !!address);
      if (!address) valid = false;
    }
    if (!valid) return; // отправка формы не происходит

    // отправка данных формы и списка покупок на бекенд
    const order = {
      email: form.email.value.trim(),
      phone,
      deliveryType,
      address: deliveryType === 'delivery' ? address : '',
      payment: form.payment.value,
      packaging: form.packaging.checked,
      items: getCart().map(({ id, qty }) => ({ id, qty }))
    };

    try {
      const created = await apiCreateOrder(order);
      // заказ оформлен: корзина очищается, в т.ч. в localStorage (ТЗ п.4.5.1)
      clearCart();
      renderHeader();
      // попап успеха, как в макете: «Спасибо за заказ! Номер заказа 62903…»
      await alertPopup(`
        <h3 class="popup-title">Спасибо за заказ!</h3>
        <p class="popup-text"><b>Спасибо, ваш заказ успешно оформлен.</b> Номер заказа ${created.no}.</p>
        <p class="popup-text">Мы свяжемся с вами в течение 10 минут, чтобы уточнить удобное для вас время доставки</p>`,
        { okText: 'Ок' });
      renderCartTab(content);
    } catch (err) {
      alertPopup(`<p class="popup-text">${esc(err.message)}</p>`);
    }
  });
}

/** состояния тулбара: галочка «Выбрать все» и кнопка «Удалить все» */
function syncToolbar(content) {
  const boxes = Array.from(content.querySelectorAll('[data-check-id]'));
  const all = boxes.length > 0 && checkedIds.size === boxes.length;
  content.querySelector('#check-all').checked = all;
  content.querySelector('#btn-remove-checked').disabled = checkedIds.size === 0;
}

function markField(form, name, ok) {
  const field = form.querySelector(`[data-field="${name}"]`);
  if (field) field.classList.toggle('field--invalid', !ok);
}

// ------------------------- вкладка «История заказов» -------------------------

async function renderHistoryTab(content) {
  try {
    const orders = await apiGetOrders();
    if (orders.length === 0) {
      content.innerHTML = `<div class="cart-empty"><h2>У вас пока нет заказов</h2></div>`;
      return;
    }
    // строки истории: №, дата, количество товаров, стоимость (ТЗ п.4.5.2)
    content.innerHTML = `
      <div class="history-card">
        ${orders.map(o => `
          <div class="history-item">
            <span class="history-item__num">№ ${o.no || o.id} от ${formatDate(o.date)}</span>
            <span class="history-item__count">${o.itemsCount} ${plural(o.itemsCount, 'товар', 'товара', 'товаров')}</span>
            <span class="history-item__total">${formatPrice(o.total)}</span>
          </div>`).join('')}
      </div>`;
  } catch (err) {
    content.innerHTML = `<div class="cart-empty">Не удалось загрузить историю заказов: ${esc(err.message)}</div>`;
  }
}
