import { formatPrice } from '../utils/format.js';
import { Labels, Rating } from './Controls.jsx';
import AddToCart from './AddToCart.jsx';
import './ProductCard.css';

// Карточка товара. variant="catalog" — с кнопкой корзины и всплывающим окном по клику,
// variant="slider" — компактная карточка для каруселей на главной.
export default function ProductCard({ good, variant = 'catalog', onOpen }) {
  const clickable = Boolean(onOpen);

  const open = () => clickable && onOpen(good);

  return (
    <article
      className={`product-card product-card--${variant}${clickable ? ' product-card--clickable' : ''}`}
      onClick={open}
      onKeyDown={(e) => {
        if (clickable && (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
          e.preventDefault();
          open();
        }
      }}
      tabIndex={clickable ? 0 : undefined}
      aria-label={clickable ? `${good.name}, подробнее` : undefined}
    >
      <div className="product-card__media">
        <img src={good.image} alt={good.name} loading="lazy" draggable="false" />
        <Labels good={good} />
      </div>
      <div className="product-card__body">
        <p className="product-card__price">{formatPrice(good.price)}</p>
        <h3 className="product-card__name clamp-2" title={good.name}>
          {good.name}
        </h3>
        <div className="product-card__rating">
          <Rating value={good.rating} />
        </div>
      </div>
      {variant === 'catalog' && <AddToCart goodId={good.id} className="product-card__cart" />}
    </article>
  );
}
