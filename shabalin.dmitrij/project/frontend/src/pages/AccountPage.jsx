import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import OrderTracker, { StatusChip } from '../components/OrderStatus.jsx';
import OrderPickup from '../components/OrderPickup.jsx';
import { ChevronIcon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useGoods } from '../context/GoodsContext.jsx';
import { formatDate, formatPrice, goodsCount } from '../utils/format.js';
import './AccountPage.css';

const REFRESH_MS = 15000; // как часто обновлять статусы, пока есть заказы в работе
const PICKUP_ADDRESS = 'Санкт-Петербург, ул. Барочная, д.7, корпус 2';
const PAYMENT = { card: 'По карте', cash: 'Наличными' };

const FILTERS = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'В работе' },
  { key: 'received', label: 'Полученные' },
];

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { goods } = useGoods();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(() => new Set());

  const load = useCallback(() => {
    return api
      .orders()
      .then((data) => {
        setOrders(data);
        setError(null);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Пока есть неполученные заказы, периодически подтягиваем свежие статусы
  const hasActive = orders?.some((o) => o.status !== 'received');
  useEffect(() => {
    if (!hasActive) return;
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [hasActive, load]);

  const imageById = useMemo(() => new Map(goods.map((g) => [g.id, g.image])), [goods]);

  const stats = useMemo(() => {
    const list = orders || [];
    return {
      count: list.length,
      items: list.reduce((s, o) => s + o.totalCount, 0),
      sum: list.reduce((s, o) => s + o.totalPrice, 0),
      active: list.filter((o) => o.status !== 'received').length,
    };
  }, [orders]);

  const visible = (orders || []).filter((o) =>
    filter === 'all' ? true : filter === 'active' ? o.status !== 'received' : o.status === 'received'
  );

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleLogout = async () => {
    navigate('/');
    await logout();
  };

  return (
    <main className="account">
      <div className="container">
        <h1 className="page-title">Личный кабинет</h1>

        <section className="account-panel profile" aria-label="Профиль">
          <div className="profile__user">
            <span className="profile__avatar" aria-hidden="true">
              {(user?.name || user?.login || '?').charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="profile__name">{user?.name}</p>
              <p className="profile__login">Логин: {user?.login}</p>
            </div>
          </div>

          <dl className="profile__stats">
            <div className="profile__stat">
              <dt>Заказов</dt>
              <dd>{stats.count}</dd>
            </div>
            <div className="profile__stat">
              <dt>В работе</dt>
              <dd className={stats.active ? 'profile__stat-accent' : ''}>{stats.active}</dd>
            </div>
            <div className="profile__stat">
              <dt>Куплено товаров</dt>
              <dd>{stats.items}</dd>
            </div>
            <div className="profile__stat">
              <dt>На сумму</dt>
              <dd>{formatPrice(stats.sum)}</dd>
            </div>
          </dl>

          <div className="profile__actions">
            <Link to="/catalog" className="btn btn--blue">
              Перейти в каталог
            </Link>
            <button type="button" className="btn-text btn-text--pink" onClick={handleLogout}>
              Выйти
            </button>
          </div>
        </section>

        <div className="account__orders-head">
          <h2 className="account__subtitle">Мои заказы</h2>
          <div className="sort" role="group" aria-label="Показать заказы">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`chip${filter === f.key ? ' chip--active' : ''}`}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="page-error">{error}</p>}
        {!orders && !error && <p className="page-loader">Загружаем заказы…</p>}

        {orders && orders.length === 0 && (
          <div className="account-panel account__empty">
            <p className="account__empty-title">Вы ещё ничего не заказывали</p>
            <p className="account__empty-text">Загляните в каталог: там новинки и хиты продаж.</p>
            <Link to="/catalog" className="btn btn--blue">
              Перейти в каталог
            </Link>
          </div>
        )}

        {orders && orders.length > 0 && visible.length === 0 && (
          <div className="account-panel account__empty">
            <p className="account__empty-text">
              {filter === 'active' ? 'Сейчас нет заказов в работе.' : 'Полученных заказов пока нет.'}
            </p>
          </div>
        )}

        <ul className="account__list">
          {visible.map((order) => {
            const open = expanded.has(order.id);
            const thumbs = order.items.slice(0, 5);
            return (
              <li key={order.id} className="account-panel order-card">
                <div className="order-card__head">
                  <div>
                    <h3 className="order-card__title">
                      Заказ № {order.id} от {formatDate(order.createdAt)}
                    </h3>
                    <p className="order-card__meta">
                      {goodsCount(order.totalCount)} на {formatPrice(order.totalPrice)} ·{' '}
                      {order.delivery === 'delivery' ? 'Доставка' : 'Самовывоз'}
                    </p>
                  </div>
                  <StatusChip order={order} />
                </div>

                <div className="order-card__tracker">
                  <OrderTracker order={order} />
                </div>

                <OrderPickup order={order} />

                <div className="order-card__foot">
                  <ul className="order-card__thumbs" aria-label="Товары в заказе">
                    {thumbs.map((it) => (
                      <li key={it.id} className="order-card__thumb" title={`${it.name} — ${it.quantity} шт.`}>
                        {imageById.get(it.id) ? <img src={imageById.get(it.id)} alt={it.name} /> : null}
                        {it.quantity > 1 && <span className="order-card__thumb-qty">×{it.quantity}</span>}
                      </li>
                    ))}
                    {order.items.length > thumbs.length && (
                      <li className="order-card__thumb order-card__thumb--more">+{order.items.length - thumbs.length}</li>
                    )}
                  </ul>
                  <button
                    type="button"
                    className="btn-text order-card__toggle"
                    aria-expanded={open}
                    onClick={() => toggle(order.id)}
                  >
                    {open ? 'Скрыть детали' : 'Подробнее'}
                    <ChevronIcon direction={open ? 'up' : 'down'} size={16} />
                  </button>
                </div>

                {open && (
                  <div className="order-details">
                    <table className="order-details__items">
                      <thead>
                        <tr>
                          <th>Товар</th>
                          <th>Кол-во</th>
                          <th>Цена</th>
                          <th>Сумма</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((it) => (
                          <tr key={it.id}>
                            <td className="order-details__name">{it.name}</td>
                            <td>{it.quantity} шт.</td>
                            <td>{formatPrice(it.price)}</td>
                            <td>{formatPrice(it.price * it.quantity)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={3}>Итого</td>
                          <td>{formatPrice(order.totalPrice)}</td>
                        </tr>
                      </tfoot>
                    </table>

                    <dl className="order-details__info">
                      <div>
                        <dt>Получение</dt>
                        <dd>
                          {order.delivery === 'delivery'
                            ? `Доставка: ${order.address}`
                            : `Самовывоз: ${PICKUP_ADDRESS}`}
                        </dd>
                      </div>
                      <div>
                        <dt>Оплата</dt>
                        <dd>{PAYMENT[order.payment] || 'Не выбрано'}</dd>
                      </div>
                      <div>
                        <dt>Упаковка</dt>
                        <dd>{order.packaging ? 'Нужна' : 'Не нужна'}</dd>
                      </div>
                      <div>
                        <dt>Телефон</dt>
                        <dd>{order.phone}</dd>
                      </div>
                      {order.email && (
                        <div>
                          <dt>E-mail</dt>
                          <dd>{order.email}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
