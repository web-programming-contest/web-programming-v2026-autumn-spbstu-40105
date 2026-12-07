/**
 * Gadget Hub — точка входа (лекция 11: Webpack, ES-модули).
 */
import './styles/style.css';
import { state } from './js/store.js';
import { apiGetMe } from './js/api.js';
import { renderHeader, renderFooter } from './js/header.js';
import { renderRoute } from './js/router.js';

async function init() {
  // проверяем активную сессию на сервере (куки уходят автоматически)
  try {
    const me = await apiGetMe();
    state.user = me.login;
  } catch {
    state.user = null; // не авторизован
  }

  renderFooter();
  renderHeader();

  if (!location.hash) location.hash = '#/'; // установит hash и вызовет hashchange
  else await renderRoute();

  window.addEventListener('hashchange', renderRoute);
  // событие от шапки (после выхода из системы)
  window.addEventListener('gh:rerender', renderRoute);
}

init();
