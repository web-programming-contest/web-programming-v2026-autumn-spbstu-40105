import { useRef } from 'react';
import './PriceRange.css';

// Продвинутый фильтр цены: два поля «от/до» + ползунок с двумя бегунками.
// value — [from, to] в виде строк (поле может быть временно пустым при вводе).
export default function PriceRange({ min, max, value, onChange }) {
  const [fromStr, toStr] = value;
  const trackRef = useRef(null);

  const from = fromStr === '' ? min : clamp(Number(fromStr), min, max);
  const to = toStr === '' ? max : clamp(Number(toStr), min, max);
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const span = Math.max(max - min, 1);
  const pct = (v) => ((v - min) / span) * 100;

  const onInput = (index) => (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 7);
    const next = [...value];
    next[index] = digits;
    onChange(next);
  };

  // На потере фокуса приводим значения к допустимому диапазону
  const onBlur = () => {
    const a = fromStr === '' ? '' : String(clamp(Number(fromStr), min, max));
    const b = toStr === '' ? '' : String(clamp(Number(toStr), min, max));
    if (a !== '' && b !== '' && Number(a) > Number(b)) onChange([b, a]);
    else onChange([a, b]);
  };

  const step = span > 20000 ? 100 : 10;

  return (
    <div className="price-range">
      <div className="price-range__inputs">
        <label className="field price-range__field">
          <span className="field__label">От</span>
          <input
            className="field__input"
            inputMode="numeric"
            placeholder={String(min)}
            value={fromStr}
            onChange={onInput(0)}
            onBlur={onBlur}
            aria-label="Цена от"
          />
        </label>
        <label className="field price-range__field">
          <span className="field__label">До</span>
          <input
            className="field__input"
            inputMode="numeric"
            placeholder={String(max)}
            value={toStr}
            onChange={onInput(1)}
            onBlur={onBlur}
            aria-label="Цена до"
          />
        </label>
      </div>

      <div className="price-range__slider" ref={trackRef}>
        <div className="price-range__track" />
        <div className="price-range__fill" style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          onChange={(e) => onChange([String(Math.min(Number(e.target.value), hi)), toStr === '' && hi === max ? '' : String(hi)])}
          aria-label="Минимальная цена"
          className="price-range__thumb"
          style={{ zIndex: lo > max - span * 0.05 ? 3 : 2 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          onChange={(e) => onChange([fromStr === '' && lo === min ? '' : String(lo), String(Math.max(Number(e.target.value), lo))])}
          aria-label="Максимальная цена"
          className="price-range__thumb"
        />
      </div>
    </div>
  );
}

function clamp(v, a, b) {
  if (Number.isNaN(v)) return a;
  return Math.min(Math.max(v, a), b);
}
