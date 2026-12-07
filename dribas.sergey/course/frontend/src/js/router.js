/**
 * Роутер на хеш-навигации: #/ — главная, #/login, #/catalog, #/cart.
 * Незалогиненный пользователь видит только главную и логин (ТЗ п.4.2).
 */
import { state } from './store.js';
import { renderHeader } from './header.js';
import { renderMain } from './pages/main.js';
import { renderLogin } from './pages/login.js';
import { renderCatalog } from './pages/catalog.js';
import { renderCartPage } from './pages/cart.js';

const routes = {
  '': renderMain,
  login: renderLogin,
  catalog: renderCatalog,
  cart: renderCartPage
};

export async function renderRoute() {
  const name = (location.hash.replace(/^#\/?/, '') || '');
  const page = routes[name];

  // внутренние страницы (каталог, корзина, логин) — светло-голубой фон, как в макете
  document.body.classList.toggle('page-inner', ['catalog', 'cart', 'login'].includes(name));

  // не авторизован и хочет в каталог/корзину — редирект на логин (ТЗ п.4.2)
  if (!state.user && (name === 'catalog' || name === 'cart')) {
    location.hash = '#/login';
    return;
  }

  renderHeader(); // шапка одинаково на всех страницах + подсветка раздела

  const app = document.getElementById('app');
  app.innerHTML = '';

  if (page) {
    await page(app);
  } else {
    app.innerHTML = `
      <div class="page-not-found">
        <p>Страница не найдена. Вернитесь на <a href="#/">главную</a></p>
      </div>`;
  }
}
