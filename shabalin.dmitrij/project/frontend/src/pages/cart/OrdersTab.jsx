import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Link } from 'react-router-dom';
import { StatusChip } from '../../components/OrderStatus.jsx';
import { formatDate, formatPrice, goodsCount } from '../../utils/format.js';

export default function OrdersTab() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .orders()
      .then((data) => !cancelled && setOrders(data))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <p className="page-error">{error}</p>;
  if (!orders) return <p className="page-loader">Загружаем историю заказов…</p>;

  return (
    <section className="panel orders" aria-label="История заказов">
      {orders.length === 0 ? (
        <p className="orders__empty">Вы ещё ничего не заказывали</p>
      ) : (
        <ul>
          {orders.map((o) => (
            <li key={o.id} className="orders__row">
              <span>
                № {o.id} от {formatDate(o.createdAt)}
              </span>
              <span>{goodsCount(o.totalCount)}</span>
              <span>{formatPrice(o.totalPrice)}</span>
              <span>
                <StatusChip order={o} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {orders.length > 0 && (
        <p className="orders__more">
          Подробности и отслеживание заказов — в{' '}
          <Link to="/account" className="orders__link">
            личном кабинете
          </Link>
        </p>
      )}
    </section>
  );
}
