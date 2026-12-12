import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { Labels, Rating } from './Controls.jsx';
import AddToCart from './AddToCart.jsx';
import Modal from './Modal.jsx';
import './ProductModal.css';

export default function ProductModal({ good, onClose }) {
  const { qtyOf } = useCart();
  const qty = qtyOf(good.id);
  const titleId = `product-${good.id}-title`;

  return (
    <Modal onClose={onClose} className="product-modal" labelledBy={titleId}>
      <div className="product-modal__media">
        <img src={good.image} alt={good.name} />
      </div>

      <div className="product-modal__info">
        <Labels good={good} inline />
        <h2 className="product-modal__title" id={titleId}>
          {good.name}
        </h2>
        <div className="product-modal__rating">
          <Rating value={good.rating} />
        </div>

        <p className="product-modal__desc">{good.description}</p>

        <h3 className="product-modal__subtitle">Характеристики</h3>
        <dl className="specs">
          {good.specs.map((s) => (
            <div className="specs__row" key={s.name}>
              <dt className="specs__name">{s.name}</dt>
              <dd className="specs__value">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="product-modal__buy">
          {qty > 0 && <p className="product-modal__in-cart">В корзине {qty} шт.</p>}
          <p className="product-modal__price">{formatPrice(good.price)}</p>
          <AddToCart goodId={good.id} className="product-modal__cart" />
        </div>
      </div>
    </Modal>
  );
}
