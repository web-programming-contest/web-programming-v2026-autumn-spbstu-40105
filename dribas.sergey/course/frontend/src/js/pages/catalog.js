/**
 * Каталог товаров (ТЗ п.4.4): сетка по 3 карточки в ряду, чипы сортировки сверху,
 * фильтры справа, пагинация, попап товара. Все манипуляции — на фронтенде
 * (первый вариант из ТЗ п.4.4).
 */
import { TYPES, COLORS } from '../utils.js';
import { check as checkIcon, chevronRight } from '../icons.js';
import { ensureGoods } from '../store.js';
import { productCardHTML, bindProductCards } from '../product-card.js';

const PER_PAGE = 9; // 3 карточки в ряду * 3 ряда

// состояние страницы каталога
const pageState = {
  filters: {
    priceFrom: '',
    priceTo: '',
    types: Object.keys(TYPES), // по умолчанию выбраны все типы
    colors: Object.keys(COLORS)
  },
  // чипы сортировки (ТЗ п.4.4.2): по умолчанию новинки первыми
  sort: 'new',
  page: 1
};

// чип → (поле, направление), покрывает сортировку по цене/популярности/новизне
const SORTS = {
  new: { title: 'Новые', field: 'releaseDate', dir: 'desc' },
  popular: { title: 'Популярные', field: 'popular', dir: 'desc' },
  cheap: { title: 'Подешевле', field: 'price', dir: 'asc' },
  expensive: { title: 'Подороже', field: 'price', dir: 'desc' }
};

export async function renderCatalog(app) {
  const goods = await ensureGoods();

  app.innerHTML = `
    <div class="page-head">
      <h1 class="page-title">Каталог товаров</h1>
    </div>
    <div class="catalog-layout">
      <div class="catalog-content">
        <div class="chips" id="sort-chips">
          ${Object.entries(SORTS).map(([key, s]) => `
            <button class="chip ${pageState.sort === key ? 'is-active' : ''}" data-sort="${key}">${s.title}</button>`).join('')}
          <span class="chips__total" id="goods-total"></span>
        </div>
        <div class="goods-grid" id="goods-grid"></div>
        <div class="pagination" id="pagination"></div>
      </div>

      <aside class="filters">
        <h3 class="filters__title">Цена, ₽</h3>
        <div class="filters__prices">
          <input class="input input--price" id="f-price-from" type="number" min="0" placeholder="990" value="${pageState.filters.priceFrom}">
          <span class="filters__dash">—</span>
          <input class="input input--price" id="f-price-to" type="number" min="0" placeholder="54 990" value="${pageState.filters.priceTo}">
        </div>

        <h3 class="filters__title">Тип товара</h3>
        <div class="filters__list" id="f-types">
          ${Object.entries(TYPES).map(([key, title]) => `
            <label class="check">
              <input type="checkbox" value="${key}" ${pageState.filters.types.includes(key) ? 'checked' : ''}>
              <span class="check__box">${checkIcon}</span>${title}
            </label>`).join('')}
        </div>

        <h3 class="filters__title">Цвет</h3>
        <div class="filters__list" id="f-colors">
          ${Object.entries(COLORS).map(([key, c]) => `
            <label class="check">
              <input type="checkbox" value="${key}" ${pageState.filters.colors.includes(key) ? 'checked' : ''}>
              <span class="check__box">${checkIcon}</span>
              <span class="color-dot" style="background:${c.dot}"></span>${c.title}
            </label>`).join('')}
        </div>

        <div class="filters__actions">
          <button class="btn" id="f-apply">Показать</button>
          <button class="btn btn--link-danger" id="f-reset">Сбросить</button>
        </div>
      </aside>
    </div>`;

  // чипы сортировки: применяется сразу при выборе (ТЗ п.4.4.2)
  app.querySelector('#sort-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-sort]');
    if (!chip) return;
    pageState.sort = chip.dataset.sort;
    pageState.page = 1;
    app.querySelectorAll('[data-sort]').forEach(c =>
      c.classList.toggle('is-active', c === chip));
    renderGoodsList(goods);
  });

  // «Показать» — применить фильтры (ТЗ п.4.4.1)
  app.querySelector('#f-apply').addEventListener('click', () => {
    pageState.filters.priceFrom = app.querySelector('#f-price-from').value.trim();
    pageState.filters.priceTo = app.querySelector('#f-price-to').value.trim();
    pageState.filters.types = checkedValues(app.querySelector('#f-types'));
    pageState.filters.colors = checkedValues(app.querySelector('#f-colors'));
    pageState.page = 1;
    renderGoodsList(goods);
  });

  // сброс фильтров к дефолтному состоянию (ТЗ п.4.4.1)
  app.querySelector('#f-reset').addEventListener('click', () => {
    pageState.filters = {
      priceFrom: '',
      priceTo: '',
      types: Object.keys(TYPES),
      colors: Object.keys(COLORS)
    };
    pageState.page = 1;
    app.querySelector('#f-price-from').value = '';
    app.querySelector('#f-price-to').value = '';
    app.querySelectorAll('#f-types input, #f-colors input').forEach(c => { c.checked = true; });
    renderGoodsList(goods);
  });

  renderGoodsList(goods);
  bindProductCards(app);
}

function checkedValues(listEl) {
  return Array.from(listEl.querySelectorAll('input:checked')).map(i => i.value);
}

/** Фильтрация и сортировка на фронтенде (ТЗ п.4.4, вариант 1) */
function applyFilters(goods) {
  const { priceFrom, priceTo, types, colors } = pageState.filters;
  const from = Number(priceFrom) || 0;
  const to = Number(priceTo) || Infinity;

  return goods.filter(g => {
    if (g.price < from || g.price > to) return false;
    // ни один чекбокс не выбран = выбраны все (ТЗ п.4.4.1)
    if (types.length > 0 && !types.includes(g.type)) return false;
    if (colors.length > 0 && !colors.includes(g.color)) return false;
    return true;
  });
}

function applySorting(list) {
  const { field, dir } = SORTS[pageState.sort];
  const sign = dir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    if (field === 'price') return (a.price - b.price) * sign;
    if (field === 'popular') return (a.popular - b.popular) * sign;
    return String(a.releaseDate).localeCompare(String(b.releaseDate)) * sign; // новизна
  });
}

let lastGoods = []; // для перерисовки при переходе по страницам пагинации

function renderGoodsList(goods) {
  lastGoods = goods;
  const filtered = applySorting(applyFilters(goods));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  if (pageState.page > totalPages) pageState.page = 1;

  const pageItems = filtered.slice((pageState.page - 1) * PER_PAGE, pageState.page * PER_PAGE);
  const grid = document.getElementById('goods-grid');

  document.getElementById('goods-total').textContent =
    `Найдено: ${filtered.length}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-result">Товары по вашему запросу не найдены. Попробуйте изменить фильтры.</p>`;
  } else {
    grid.innerHTML = pageItems.map(productCardHTML).join('');
  }

  renderPagination(totalPages);
}

/** Пагинация (ТЗ п.4.4.3): если страниц больше 3 — выводим 1 2 3 … последняя */
function renderPagination(totalPages) {
  const pag = document.getElementById('pagination');
  if (totalPages <= 1) {
    pag.innerHTML = '';
    return;
  }

  let pages;
  if (totalPages > 3) {
    pages = [1, 2, 3, '...', totalPages];
  } else {
    pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const btn = (p) => {
    const active = p === pageState.page ? ' is-active' : '';
    return `<button class="pagination__btn${active}" data-page="${p}">${p}</button>`;
  };

  pag.innerHTML = `
    ${pages.map(p => p === '...'
      ? '<span class="pagination__ellipsis">…</span>'
      : btn(p)).join('')}
    <button class="pagination__btn pagination__btn--next" data-page-next title="Следующая страница">${chevronRight}</button>`;

  const go = (page) => {
    if (page < 1 || page > totalPages) return;
    pageState.page = page;
    renderGoodsList(lastGoods);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  pag.querySelectorAll('[data-page]').forEach(b => {
    b.addEventListener('click', () => go(Number(b.dataset.page)));
  });
  const next = pag.querySelector('[data-page-next]');
  if (next) next.addEventListener('click', () => go(pageState.page + 1));
}
