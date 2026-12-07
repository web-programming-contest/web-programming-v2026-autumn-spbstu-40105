/**
 * Pop-up с подробным описанием товара (ТЗ п.4.4.5).
 * Закрытие: крестик в углу или Esc (реализовано в modal.js).
 */
import * as icons from './icons.js';
import { esc, formatPrice, starsHTML } from './utils.js';
import { goodImage } from './api.js';
import { getQty } from './store.js';
import { openModal } from './modal.js';
import { labelsHTML, bindProductCards } from './product-card.js';

/** Кнопка корзины в попапе: синяя «В корзину» или розовая «В корзине N шт.» (как в макете) */
function modalCartControlsHTML(good) {
  const qty = getQty(good.id);
  if (qty === 0) {
    return `<button class="btn btn--cart" data-action="add" data-id="${good.id}">
      ${icons.cart}<span>В корзину</span>
    </button>`;
  }
  return `
    <div class="cart-stepper cart-stepper--modal">
      <button class="cart-stepper__btn" data-action="dec" data-id="${good.id}" title="Убрать одну штуку">${icons.minus}</button>
      <span class="cart-stepper__pill">${qty} шт.</span>
      <button class="cart-stepper__btn cart-stepper__btn--plus" data-action="inc" data-id="${good.id}" title="Добавить одну штуку">${icons.plus}</button>
    </div>`;
}

export function openProductModal(good) {
  openModal(`
    <button class="modal__close" title="Закрыть (Esc)">${icons.close}</button>
    <div class="modal-product">
      <div class="modal-product__photo">
        <img src="${goodImage(good)}" alt="${esc(good.name)}">
      </div>
      <div class="modal-product__body">
        ${labelsHTML(good)}
        <h2 class="modal-product__title">${esc(good.name)}</h2>
        <div class="rating">
          ${starsHTML(good.rating)}
          <span class="rating__value">${String(good.rating).replace('.', ',')} / 5</span>
        </div>
        <p class="modal-product__desc">${esc(good.description)}</p>

        <h3 class="modal-product__specs-title">Характеристики</h3>
        <dl class="modal-product__specs">
          ${good.specs.map(s => `
            <div class="spec-row">
              <dt>${esc(s.name)}</dt>
              <span class="spec-dots"></span>
              <dd>${esc(s.value)}</dd>
            </div>`).join('')}
        </dl>

        <div class="modal-product__buy">
          <span class="modal-product__price">${formatPrice(good.price)}</span>
          <div class="cart-controls" data-controls="${good.id}">${modalCartControlsHTML(good)}</div>
        </div>
      </div>
    </div>`);

  // обработчики кнопок корзины и крестика работают внутри открытого попапа
  bindProductCards(document.getElementById('modal'));
}
