/**
 * Главная страница (ТЗ п.4.3): лендинг с промо-баннером, каруселями хитов
 * и новинок, блоками преимуществ и контактов (как в макете).
 */
import * as icons from '../icons.js';
import { ensureGoods, findGood } from '../store.js';
import { goodImage } from '../api.js';
import { esc, formatPrice } from '../utils.js';
import { carouselCardHTML, bindProductCards } from '../product-card.js';

// товар промо-баннера: шлем виртуальной реальности со скидкой -10%
const PROMO_ID = 29;

export async function renderMain(app) {
  const goods = await ensureGoods();
  const hits = goods.filter(g => g.labels.includes('hit'));
  const news = goods.filter(g => g.labels.includes('new'));
  const promo = findGood(PROMO_ID) || goods[0];
  const promoPrice = Math.round(promo.price * 0.9);

  const carousel = (id, title, text, list) => `
    <section class="section">
      <div class="carousel-row">
        <div class="carousel-row__text">
          <h2 class="section__title">${title}</h2>
          <p class="section__text">${text}</p>
        </div>
        <div class="carousel">
          <button class="carousel__btn carousel__btn--prev" data-carousel-prev="${id}" title="Прокрутить назад">${icons.chevronLeft}</button>
          <div class="carousel__track" id="track-${id}">
            ${list.map(carouselCardHTML).join('')}
          </div>
          <button class="carousel__btn carousel__btn--next" data-carousel-next="${id}" title="Прокрутить вперёд">${icons.chevronRight}</button>
        </div>
      </div>
    </section>`;

  app.innerHTML = `
    <section class="hero">
      <div class="hero__deco hero__deco--ring1"></div>
      <div class="hero__deco hero__deco--ring2"></div>
      <div class="hero__deco hero__deco--dot"></div>
      <div class="hero__info">
        <h1 class="hero__title">SUPER SALE</h1>
        <p class="hero__subtitle">${esc(promo.name)}</p>
        <div class="hero__sticker">
          <span class="hero__sticker-discount">-10%</span>
          <span class="hero__sticker-price">${formatPrice(promoPrice)}</span>
          <span class="hero__sticker-old">${formatPrice(promo.price)}</span>
        </div>
      </div>
      <img class="hero__img" src="${goodImage(promo)}" alt="${esc(promo.name)}">
    </section>

    ${carousel('hits', 'Хиты продаж', 'Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надежные гаджеты!', hits)}

    ${carousel('news', 'Новинки', 'Их только произвели — они уже у нас! Все самое новое и свежее на рынке электроники', news)}

    <section class="section">
      <h2 class="section__title">Преимущества</h2>
      <div class="features">
        <div class="feature-card">
          <div class="feature-card__icon">${icons.truck}</div>
          <p class="feature-card__title">Утром заказали, вечером получили</p>
        </div>
        <div class="feature-card">
          <div class="feature-card__icon">${icons.refund}</div>
          <p class="feature-card__title">С товаром что-то не так? Вернем деньги</p>
        </div>
        <div class="feature-card">
          <div class="feature-card__icon">${icons.medal}</div>
          <p class="feature-card__title">Только оригинальные товары</p>
        </div>
      </div>
    </section>

    <section class="section contacts">
      <h2 class="section__title">Работаем 24/7</h2>
      <div class="contacts__row">
        <a class="contacts__item" href="tel:88006783424">
          <span class="contacts__icon">${icons.phone}</span>
          <span>8 (800) 678-34-24</span>
        </a>
        <a class="contacts__item" href="mailto:gadget@hub.ru">
          <span class="contacts__icon">${icons.mail}</span>
          <span>gadget@hub.ru</span>
        </a>
        <div class="contacts__item">
          <span class="contacts__icon">${icons.pin}</span>
          <span>Санкт-Петербург, ул. Барочная, д.7, корпус 2</span>
        </div>
      </div>
    </section>`;

  // прокрутка каруселей кликами по стрелкам (ТЗ п.4.3)
  app.querySelectorAll('[data-carousel-prev]').forEach(btn => {
    btn.addEventListener('click', () => scrollCarousel(btn.dataset.carouselPrev, -1));
  });
  app.querySelectorAll('[data-carousel-next]').forEach(btn => {
    btn.addEventListener('click', () => scrollCarousel(btn.dataset.carouselNext, 1));
  });

  bindProductCards(app);
}

function scrollCarousel(id, direction) {
  const track = document.getElementById(`track-${id}`);
  if (track) track.scrollBy({ left: direction * 420, behavior: 'smooth' });
}
