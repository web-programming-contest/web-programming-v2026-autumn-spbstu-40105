/**
 * Шапка и подвал — одинаковые на всех страницах (ТЗ п.4.1).
 * Шапка перестраивается в зависимости от состояния логина (как в макете):
 *  не залогинен: [Каталог] [Войти]
 *  залогинен:    [Каталог] [Корзина N] [Выйти]
 */
import * as icons from './icons.js';
import { esc } from './utils.js';
import { state, cartCount } from './store.js';
import { apiLogout } from './api.js';
import vkUrl from '../assets/social/vk.png';
import telegramUrl from '../assets/social/telegram.png';
import whatsappUrl from '../assets/social/whatsapp.png';

export function renderHeader() {
  const route = location.hash.replace(/^#\//, '') || 'main';
  const count = cartCount();

  // подсветка текущего раздела — активная плашка (ТЗ п.4.1)
  const navLink = (active) => `header__nav-link${active ? ' is-active' : ''}`;

  document.getElementById('header').innerHTML = `
    <div class="container header__inner">
      <a href="#/" class="header__logo" title="На главную" aria-label="Gadget Hub — на главную">
        <svg class="header__logo-mark" width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="36" height="36" rx="10" fill="#115EFB"/>
          <path d="M20.5 6L11 20h6l-1.5 10L26 15h-6.5l1-9z" fill="#fff"/>
        </svg>
        <span class="header__logo-text"><b>Gadget</b>&nbsp;Hub</span>
      </a>

      <nav class="header__nav">
        <a href="#/catalog" class="${navLink(route === 'catalog')}">
          ${icons.catalog}<span>Каталог</span>
        </a>
        ${state.user ? `
          <a href="#/cart" class="${navLink(route === 'cart')} header__nav-link--cart">
            ${icons.cart}<span>Корзина</span>
            ${count > 0 ? `<span class="header__cart-badge">${count}</span>` : ''}
          </a>
        ` : ''}
      </nav>

      <div class="header__actions">
        ${state.user ? `
          <span class="header__greet">Привет, ${esc(state.user)}</span>
          <button class="header__logout" id="btn-logout" title="Выйти из системы">
            ${icons.user}<span>Выйти</span>
          </button>
        ` : `
          <a href="#/login" class="header__login ${route === 'login' ? 'is-active' : ''}" title="Войти в аккаунт">
            ${icons.user}<span>Войти</span>
          </a>
        `}
      </div>
    </div>`;

  const logoutBtn = document.getElementById('btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await apiLogout();
      } catch {
        /* даже при ошибке на сервере — выходим локально */
      }
      state.user = null;
      const routeNow = location.hash.replace(/^#\//, '');
      if (routeNow === 'catalog' || routeNow === 'cart') {
        location.hash = '#/login'; // hashchange сам всё перерисует
      } else {
        renderHeader();
        // перерисовать текущую страницу через событие — его слушает роутер
        window.dispatchEvent(new CustomEvent('gh:rerender'));
      }
    });
  }
}

export function renderFooter() {
  document.getElementById('footer').innerHTML = `
    <div class="container">
      <div class="footer__inner">
        <div class="footer__brand">
          <a href="#/" class="footer__logo">Gadget&nbsp;Hub</a>
          <p class="footer__tagline">Магазин надежных гаджетов</p>
        </div>
        <a class="footer__phone" href="tel:88006783424">
          <span class="footer__phone-icon">${icons.phone}</span>
          8 (800) 678-34-24
        </a>
        <div class="footer__social">
          <a href="https://vk.com" target="_blank" rel="noopener" title="ВКонтакте"><img src="${vkUrl}" alt="ВКонтакте"></a>
          <a href="https://t.me" target="_blank" rel="noopener" title="Telegram"><img src="${telegramUrl}" alt="Telegram"></a>
          <a href="https://wa.me" target="_blank" rel="noopener" title="WhatsApp"><img src="${whatsappUrl}" alt="WhatsApp"></a>
        </div>
      </div>
      <div class="footer__bottom">© 2024 ООО “Гаджет Хаб”. Все права защищены</div>
    </div>`;
}
