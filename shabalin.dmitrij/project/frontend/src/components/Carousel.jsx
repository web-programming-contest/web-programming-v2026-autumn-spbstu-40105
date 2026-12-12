import { useCallback, useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard.jsx';
import { ChevronIcon } from './Icons.jsx';
import './Carousel.css';

const VISIBLE = 3;
const STEP = 286 + 32; // ширина карточки + отступ
const DURATION = 350;

// Закольцованная карусель: по краям ленты добавлены копии карточек,
// после анимации лента незаметно «перепрыгивает» на настоящую позицию.
export default function Carousel({ items, label }) {
  const n = items.length;
  const looped = n > VISIBLE;
  const track = looped ? [...items.slice(-VISIBLE), ...items, ...items.slice(0, VISIBLE)] : items;

  const [pos, setPos] = useState(looped ? VISIBLE : 0);
  const [animate, setAnimate] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    setAnimate(false);
    setPos(looped ? VISIBLE : 0);
  }, [n, looped]);

  const move = useCallback(
    (dir) => {
      if (!looped || busy.current) return;
      busy.current = true;
      setAnimate(true);
      setPos((p) => p + dir);
    },
    [looped]
  );

  const onTransitionEnd = () => {
    busy.current = false;
    if (pos >= n + VISIBLE) {
      setAnimate(false);
      setPos(pos - n);
    } else if (pos < VISIBLE) {
      setAnimate(false);
      setPos(pos + n);
    }
  };

  // Подстраховка, если transitionend не придёт (например, вкладка в фоне)
  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => {
      if (busy.current) onTransitionEnd();
    }, DURATION + 100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, animate]);

  return (
    <div className="carousel" role="region" aria-roledescription="карусель" aria-label={label}>
      <button type="button" className="arrow-btn carousel__arrow carousel__arrow--prev" onClick={() => move(-1)} disabled={!looped} aria-label="Назад">
        <ChevronIcon direction="left" size={28} />
      </button>

      <div className="carousel__viewport">
        <ul
          className="carousel__track"
          style={{
            transform: `translateX(${-pos * STEP}px)`,
            transition: animate ? `transform ${DURATION}ms ease` : 'none',
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {track.map((good, i) => {
            const visible = i >= pos && i < pos + VISIBLE;
            return (
              <li key={`${good.id}-${i}`} className="carousel__item" aria-hidden={!visible}>
                <ProductCard good={good} variant="slider" />
              </li>
            );
          })}
        </ul>
      </div>

      <button type="button" className="arrow-btn carousel__arrow carousel__arrow--next" onClick={() => move(1)} disabled={!looped} aria-label="Вперёд">
        <ChevronIcon direction="right" size={28} />
      </button>
    </div>
  );
}
