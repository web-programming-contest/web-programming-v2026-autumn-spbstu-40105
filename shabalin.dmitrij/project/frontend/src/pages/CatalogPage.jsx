import { useEffect, useMemo, useRef, useState } from 'react';
import { Checkbox } from '../components/Controls.jsx';
import Pagination from '../components/Pagination.jsx';
import PriceRange from '../components/PriceRange.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductModal from '../components/ProductModal.jsx';
import { useGoods } from '../context/GoodsContext.jsx';
import './CatalogPage.css';

const PAGE_SIZE = 9;

// Порядок типов и цветов в фильтре (остальные, если появятся на бекенде, добавятся в конец)
const TYPE_ORDER = [
  'Смартфоны',
  'Фитнес браслеты',
  'Портативная акустика',
  'Очки виртуальной реальности',
  'Электротранспорт',
  'Умные часы',
  'Наушники',
  'Умный дом',
  'Камеры',
  'Аксессуары',
  'Безопасность',
  'Здоровье',
];
const COLOR_ORDER = [
  'Красный',
  'Оранжевый',
  'Желтый',
  'Зеленый',
  'Голубой',
  'Синий',
  'Фиолетовый',
  'Розовый',
  'Бежевый',
  'Белый',
  'Серый',
  'Черный',
];

// Варианты сортировки. Для «Новые» и «Популярные» повторный клик меняет направление.
const SORTS = [
  { key: 'new', label: 'Новые', toggle: true },
  { key: 'popular', label: 'Популярные', toggle: true },
  { key: 'cheap', label: 'Подешевле' },
  { key: 'expensive', label: 'Подороже' },
];

function ordered(values, order) {
  const set = [...new Set(values)];
  return set.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib) || a.localeCompare(b);
  });
}

function sortGoods(list, { key, desc }) {
  const sorted = [...list];
  const dir = desc ? -1 : 1;
  switch (key) {
    case 'new':
      return sorted.sort((a, b) => dir * a.createdAt.localeCompare(b.createdAt) || b.id - a.id);
    case 'popular':
      return sorted.sort((a, b) => dir * (a.popularity - b.popularity));
    case 'cheap':
      return sorted.sort((a, b) => a.price - b.price);
    case 'expensive':
      return sorted.sort((a, b) => b.price - a.price);
    default:
      return sorted;
  }
}

export default function CatalogPage() {
  const { goods, loading, error, reload } = useGoods();

  const bounds = useMemo(() => {
    if (!goods.length) return { min: 0, max: 0 };
    const prices = goods.map((g) => g.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [goods]);
  const types = useMemo(() => ordered(goods.map((g) => g.type), TYPE_ORDER), [goods]);
  const colors = useMemo(() => ordered(goods.map((g) => g.color), COLOR_ORDER), [goods]);

  const emptyFilters = { price: ['', ''], types: [], colors: [] };
  // draft — то, что сейчас выбрано в форме; applied — применённое кнопкой «Показать»
  const [draft, setDraft] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [sort, setSort] = useState({ key: 'new', desc: true });
  const [page, setPage] = useState(1);
  const [opened, setOpened] = useState(null);
  const listTopRef = useRef(null);

  const filtered = useMemo(() => {
    const from = applied.price[0] === '' ? -Infinity : Number(applied.price[0]);
    const to = applied.price[1] === '' ? Infinity : Number(applied.price[1]);
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    // Ни один чекбокс не выбран = выбраны все
    return goods.filter(
      (g) =>
        g.price >= lo &&
        g.price <= hi &&
        (applied.types.length === 0 || applied.types.includes(g.type)) &&
        (applied.colors.length === 0 || applied.colors.includes(g.color))
    );
  }, [goods, applied]);

  const sorted = useMemo(() => sortGoods(filtered, sort), [filtered, sort]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const toggleIn = (field, value) => (checked) =>
    setDraft((d) => ({
      ...d,
      [field]: checked ? [...d[field], value] : d[field].filter((v) => v !== value),
    }));

  const applyFilters = (e) => {
    e.preventDefault();
    setApplied(draft);
    setPage(1);
  };

  const resetFilters = () => {
    setDraft(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  };

  const chooseSort = (s) => {
    setSort((prev) => (prev.key === s.key ? (s.toggle ? { key: s.key, desc: !prev.desc } : prev) : { key: s.key, desc: true }));
    setPage(1);
  };

  const changePage = (p) => {
    setPage(p);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="catalog">
      <div className="container">
        <h1 className="page-title catalog__title" ref={listTopRef}>
          Каталог товаров
        </h1>

        <div className="sort" role="group" aria-label="Сортировка">
          {SORTS.map((s) => {
            const active = sort.key === s.key;
            const arrow = active && s.toggle ? (sort.desc ? ' ↓' : ' ↑') : '';
            return (
              <button
                key={s.key}
                type="button"
                className={`chip${active ? ' chip--active' : ''}`}
                onClick={() => chooseSort(s)}
                aria-pressed={active}
                title={s.toggle && active ? 'Нажмите ещё раз, чтобы изменить направление' : undefined}
              >
                {s.label}
                {arrow}
              </button>
            );
          })}
        </div>

        <div className="catalog__layout">
          <section className="catalog__list" aria-live="polite">
            {loading && <p className="page-loader">Загружаем товары…</p>}
            {error && (
              <p className="page-error">
                {error}{' '}
                <button type="button" className="btn-text" onClick={reload}>
                  Повторить
                </button>
              </p>
            )}
            {!loading && !error && pageItems.length === 0 && (
              <div className="catalog__empty">
                <p className="catalog__empty-title">Товары по вашему запросу не найдены</p>
                <p className="catalog__empty-text">Попробуйте изменить параметры фильтра или сбросить его.</p>
                <button type="button" className="btn btn--blue" onClick={resetFilters}>
                  Сбросить фильтры
                </button>
              </div>
            )}
            {pageItems.length > 0 && (
              <div className="catalog__grid">
                {pageItems.map((g) => (
                  <ProductCard key={g.id} good={g} onOpen={setOpened} />
                ))}
              </div>
            )}
            <div className="catalog__pagination">
              <Pagination page={currentPage} total={sorted.length ? totalPages : 0} onChange={changePage} />
            </div>
          </section>

          <aside className="filters">
            <form onSubmit={applyFilters} onReset={(e) => (e.preventDefault(), resetFilters())}>
              <fieldset className="filters__group">
                <legend className="filters__title filters__title--price">Цена, ₽</legend>
                {bounds.max > 0 && (
                  <PriceRange
                    min={bounds.min}
                    max={bounds.max}
                    value={draft.price}
                    onChange={(price) => setDraft((d) => ({ ...d, price }))}
                  />
                )}
              </fieldset>

              <fieldset className="filters__group">
                <legend className="filters__title">Тип товара</legend>
                <div className="filters__options">
                  {types.map((t) => (
                    <Checkbox key={t} checked={draft.types.includes(t)} onChange={toggleIn('types', t)}>
                      {t}
                    </Checkbox>
                  ))}
                </div>
              </fieldset>

              <fieldset className="filters__group">
                <legend className="filters__title">Цвет</legend>
                <div className="filters__options">
                  {colors.map((c) => (
                    <Checkbox key={c} checked={draft.colors.includes(c)} onChange={toggleIn('colors', c)}>
                      {c}
                    </Checkbox>
                  ))}
                </div>
              </fieldset>

              <div className="filters__actions">
                <button type="submit" className="btn btn--blue filters__show">
                  Показать
                </button>
                <button type="reset" className="btn-text btn-text--pink">
                  Сбросить
                </button>
              </div>
            </form>
          </aside>
        </div>
      </div>

      {opened && <ProductModal good={opened} onClose={() => setOpened(null)} />}
    </main>
  );
}
