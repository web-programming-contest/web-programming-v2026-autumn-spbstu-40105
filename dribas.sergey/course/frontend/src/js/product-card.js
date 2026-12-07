/**
 * Карточка товара (используется в каталоге и на главной).
 * Клик по карточке открывает попап с подробным описанием (ТЗ п.4.4),
 * кнопки корзины управляют localStorage (ТЗ п.4.4.4).
 */
import * as icons from './icons.js';
import { esc, formatPrice, starsHTML } from './utils.js';
import { goodImage } from './api.js';
import { getQty, setQty, findGood } from './store.js';
import { renderHeader } from './header.js';
import { openProductModal } from './product-modal.js';

/** Лейблы «Новинка» и/или «Хит» в правом верхнем углу фото (ТЗ п.4.4.4) */
export function labelsHTML(good) {
  if (!good.labels || good.labels.length === 0) return '';
  return `<div class="product-card__labels">
    ${good.labels.includes('new') ? '<span class="label label--new">Новинка</span>' : ''}
    ${good.labels.includes('hit') ? '<span class="label label--hit">Хит</span>' : ''}
  </div>`;
}

/**
 * Кнопка «В корзину» или счётчик количества +/- (ТЗ п.4.4.4):
 * при добавлении синяя кнопка заменяется на группу «− N шт. +»,
 * при уменьшении до нуля снова появляется кнопка добавления.
 */
export function cartControlsHTML(good) {
  const qty = getQty(good.id);
  if (qty === 0) {
    return `<button class="btn btn--cart" data-action="add" data-id="${good.id}">
      ${icons.cart}<span>В корзину</span>
    </button>`;
  }
  return `
    <div class="cart-stepper">
      <button class="cart-stepper__btn" data-action="dec" data-id="${good.id}" title="Убрать одну штуку">${icons.minus}</button>
      <span class="cart-stepper__pill">${qty} шт.</span>
      <button class="cart-stepper__btn cart-stepper__btn--plus" data-action="inc" data-id="${good.id}" title="Добавить одну штуку">${icons.plus}</button>
    </div>`;
}

/** Карточка товара в каталоге (ТЗ п.4.4.4): с кнопкой корзины */
export function productCardHTML(good) {
  return `
    <article class="product-card" data-goods-card data-id="${good.id}" title="Подробнее о товаре">
      <div class="product-card__photo">
        ${labelsHTML(good)}
        <img src="${goodImage(good)}" alt="${esc(good.name)}">
      </div>
      <div class="product-card__body">
        <span class="product-card__price">${formatPrice(good.price)}</span>
        <h3 class="product-card__name">${esc(good.name)}</h3>
        <div class="rating">
          ${starsHTML(good.rating)}
          <span class="rating__value">${String(good.rating).replace('.', ',')}</span>
        </div>
        <div class="cart-controls" data-controls="${good.id}">${cartControlsHTML(good)}</div>
      </div>
    </article>`;
}

/** Карточка в карусели на главной: фото, название, цена, рейтинг (ТЗ п.4.3) */
export function carouselCardHTML(good) {
  return `
    <div class="product-card product-card--carousel" data-goods-card data-id="${good.id}" title="Подробнее о товаре">
      <div class="product-card__photo">
        ${labelsHTML(good)}
        <img src="${goodImage(good)}" alt="${esc(good.name)}">
      </div>
      <div class="product-card__body">
        <span class="product-card__price">${formatPrice(good.price)}</span>
        <h3 class="product-card__name">${esc(good.name)}</h3>
        <div class="rating">
          ${starsHTML(good.rating)}
          <span class="rating__value">${String(good.rating).replace('.', ',')}</span>
        </div>
      </div>
    </div>`;
}

/** Обновить блоки корзинных кнопок товара во всех местах на странице */
function refreshControls(good) {
  document.querySelectorAll(`[data-controls="${good.id}"]`).forEach((el) => {
    el.innerHTML = cartControlsHTML(good);
  });
}

/**
 * Делегированная обработка кликов по карточкам (лекция 6 — делегирование событий):
 * кнопки корзины «добавить/+/-» и открытие попапа по клику на карточку (ТЗ п.4.4).
 */
export function bindProductCards(container) {
  // не накапливаем обработчики при повторных вызовах на том же контейнере
  if (container.__ghCardsHandler) {
    container.removeEventListener('click', container.__ghCardsHandler);
  }
  const handler = (e) => {
    const btn = e.target.closest('[data-action]');
    if (btn) {
      const good = findGood(btn.dataset.id);
      if (!good) return;
      const qty = getQty(good.id);
      if (btn.dataset.action === 'add') setQty(good.id, 1);
      if (btn.dataset.action === 'inc') setQty(good.id, qty + 1);
      if (btn.dataset.action === 'dec') setQty(good.id, qty - 1); // до нуля — снова кнопка добавления
      renderHeader(); // обновить счётчик корзины в шапке
      refreshControls(good);
      e.stopPropagation();
      return;
    }
    // клик по карточке — попап с подробным описанием товара (ТЗ п.4.4)
    const card = e.target.closest('[data-goods-card]');
    if (card) {
      const good = findGood(card.dataset.id);
      if (good) openProductModal(good);
    }
  };
  container.__ghCardsHandler = handler;
  container.addEventListener('click', handler);
}
