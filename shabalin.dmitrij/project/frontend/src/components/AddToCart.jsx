import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { QtyControl } from './Controls.jsx';
import { CartIcon } from './Icons.jsx';
import './AddToCart.css';

// Кнопка «В корзину». Если товар уже добавлен — розовая кнопка «N шт.» и счётчик +/-.
// При уменьшении количества до нуля снова появляется кнопка добавления.
export default function AddToCart({ goodId, className = '' }) {
  const cart = useCart();
  const navigate = useNavigate();
  const qty = cart.qtyOf(goodId);

  if (qty === 0) {
    return (
      <div className={`add-to-cart ${className}`}>
        <button
          type="button"
          className="btn btn--blue add-to-cart__btn"
          onClick={(e) => {
            e.stopPropagation();
            cart.add(goodId);
          }}
        >
          <CartIcon />В корзину
        </button>
      </div>
    );
  }

  return (
    <div className={`add-to-cart ${className}`} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="btn btn--pink add-to-cart__btn"
        title="Перейти в корзину"
        onClick={() => navigate('/cart')}
      >
        <CartIcon />
        {qty} шт.
      </button>
      <QtyControl
        value={qty}
        max={cart.maxQty}
        onIncrement={() => cart.add(goodId)}
        onDecrement={() => cart.decrement(goodId)}
      />
    </div>
  );
}
