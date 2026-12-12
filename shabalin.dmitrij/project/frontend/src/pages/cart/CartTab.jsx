import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Checkbox, QtyControl } from '../../components/Controls.jsx';
import { CloseIcon } from '../../components/Icons.jsx';
import Modal from '../../components/Modal.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useGoods } from '../../context/GoodsContext.jsx';
import { formatPrice, goodsCount } from '../../utils/format.js';
import OrderForm from './OrderForm.jsx';

export default function CartTab() {
  const cart = useCart();
  const { goods, loading, error } = useGoods();
  const [selected, setSelected] = useState(() => new Set());
  const [confirm, setConfirm] = useState(null); // { ids, text }
  const [placedOrder, setPlacedOrder] = useState(null);

  // Товары корзины с данными из каталога (неизвестные id просто пропускаем)
  const lines = useMemo(() => {
    const byId = new Map(goods.map((g) => [String(g.id), g]));
    return Object.entries(cart.items)
      .map(([id, qty]) => ({ good: byId.get(id), qty }))
      .filter((l) => l.good);
  }, [cart.items, goods]);

  // Убираем из выделения товары, которых больше нет в корзине
  useEffect(() => {
    setSelected((prev) => {
      const ids = new Set(lines.map((l) => l.good.id));
      const next = new Set([...prev].filter((id) => ids.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [lines]);

  const totalCount = lines.reduce((s, l) => s + l.qty, 0);
  const totalPrice = lines.reduce((s, l) => s + l.qty * l.good.price, 0);
  const allSelected = lines.length > 0 && selected.size === lines.length;

  const toggleOne = (id) => (checked) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggleAll = (checked) => setSelected(checked ? new Set(lines.map((l) => l.good.id)) : new Set());

  const askRemove = (ids) => {
    if (!ids.length) return;
    const text =
      ids.length === 1
        ? `Вы действительно хотите удалить ${lines.find((l) => l.good.id === ids[0])?.good.name}?`
        : ids.length === lines.length
          ? 'Вы действительно хотите удалить все товары из корзины?'
          : `Вы действительно хотите удалить выбранные товары (${ids.length})?`;
    setConfirm({ ids, text });
  };

  const doRemove = () => {
    cart.remove(confirm.ids.map(String));
    setConfirm(null);
  };

  if (loading) return <p className="page-loader">Загружаем корзину…</p>;
  if (error) return <p className="page-error">{error}</p>;

  if (lines.length === 0) {
    return (
      <>
        <div className="cart-empty">
          <img src="images/empty-cart.png" alt="" className="cart-empty__img" />
          <h2 className="cart-empty__title">Пока пусто</h2>
          <p className="cart-empty__text">Ознакомьтесь с новинками и хитами на главной или найдите нужное в каталоге</p>
          <div className="cart-empty__actions">
            <Link to="/catalog" className="btn btn--blue">
              Перейти в каталог
            </Link>
            <Link to="/" className="btn-text">
              Главная страница
            </Link>
          </div>
        </div>
        {placedOrder && <SuccessModal order={placedOrder} onClose={() => setPlacedOrder(null)} />}
      </>
    );
  }

  const selectedIds = [...selected];

  return (
    <>
      <section className="panel" aria-label="Товары в корзине">
        <div className="cart-toolbar">
          <Checkbox checked={allSelected} onChange={toggleAll}>
            Выбрать все
          </Checkbox>
          <button type="button" className="cart-delete" onClick={() => askRemove(selectedIds)} disabled={!selectedIds.length}>
            <CloseIcon size={12} />
            {allSelected ? 'Удалить все' : selectedIds.length ? `Удалить выбранные (${selectedIds.length})` : 'Удалить выбранные'}
          </button>
        </div>

        <ul>
          {lines.map(({ good, qty }) => (
            <li key={good.id} className="cart-item">
              <div className="cart-item__check">
                <Checkbox
                  checked={selected.has(good.id)}
                  onChange={toggleOne(good.id)}
                  aria-label={`Выбрать: ${good.name}`}
                />
              </div>
              <div className="cart-item__img">
                <img src={good.image} alt="" />
              </div>
              <p className="cart-item__name clamp-2" title={good.name}>
                {good.name}
              </p>
              <div className="cart-item__qty">
                <QtyControl
                  value={qty}
                  min={1}
                  max={cart.maxQty}
                  onIncrement={() => cart.add(good.id)}
                  onDecrement={() => cart.decrement(good.id)}
                />
              </div>
              <p className="cart-item__price">
                {formatPrice(good.price * qty)}
                {qty > 1 && <span className="cart-item__unit">{formatPrice(good.price)} за шт.</span>}
              </p>
              <button type="button" className="cart-delete cart-item__remove" onClick={() => askRemove([good.id])}>
                <CloseIcon size={12} />
                Удалить
              </button>
            </li>
          ))}
        </ul>

        <div className="cart-total">
          <p className="cart-total__value">
            {goodsCount(totalCount)} на {formatPrice(totalPrice)}
          </p>
        </div>
      </section>

      <h2 className="panel-title">Оформление заказа</h2>
      <section className="panel">
        <OrderForm
          lines={lines}
          onSuccess={(order) => {
            setSelected(new Set());
            setPlacedOrder(order);
          }}
        />
      </section>

      {confirm && (
        <Modal onClose={() => setConfirm(null)} labelledBy="confirm-title">
          <h2 className="dialog__title" id="confirm-title">
            {confirm.text}
          </h2>
          <div className="dialog__actions">
            <button type="button" className="btn-text btn-text--pink" onClick={() => setConfirm(null)}>
              Отмена
            </button>
            <button type="button" className="btn btn--blue" onClick={doRemove}>
              Да, удалить
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function SuccessModal({ order, onClose }) {
  const navigate = useNavigate();
  return (
    <Modal onClose={onClose} labelledBy="success-title">
      <img src="images/success.png" alt="" width="79" height="55" className="dialog__icon" />
      <h2 className="dialog__title" id="success-title">
        Спасибо, ваш заказ успешно оформлен!
      </h2>
      <p className="dialog__text">
        Номер заказа {order.id}.<br />
        Мы свяжемся с вами в течение 10 минут, чтобы уточнить удобное для вас время доставки
      </p>
      <div className="dialog__actions">
        <button
          type="button"
          className="btn-text"
          onClick={() => {
            onClose();
            navigate('/account');
          }}
        >
          Отследить в личном кабинете
        </button>
        <button type="button" className="btn btn--blue" onClick={onClose}>
          Ок
        </button>
      </div>
    </Modal>
  );
}
