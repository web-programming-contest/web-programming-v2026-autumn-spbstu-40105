import { useSearchParams } from 'react-router-dom';
import CartTab from './cart/CartTab.jsx';
import OrdersTab from './cart/OrdersTab.jsx';
import './CartPage.css';

const TABS = [
  { key: 'cart', label: 'Корзина' },
  { key: 'orders', label: 'История заказов' },
];

export default function CartPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'orders' ? 'orders' : 'cart';

  return (
    <main className="cart-page">
      <div className="cart-page__container">
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`tabs__tab${tab === t.key ? ' tabs__tab--active' : ''}`}
              onClick={() => setParams(t.key === 'cart' ? {} : { tab: t.key })}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div role="tabpanel">{tab === 'cart' ? <CartTab /> : <OrdersTab />}</div>
      </div>
    </main>
  );
}
