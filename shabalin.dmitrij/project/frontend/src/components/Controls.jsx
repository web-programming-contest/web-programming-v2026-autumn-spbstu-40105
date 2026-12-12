import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { ChevronIcon, StarIcon } from './Icons.jsx';
import { formatRating } from '../utils/format.js';

export function Checkbox({ checked, onChange, children, disabled, className = '', ...rest }) {
  return (
    <label className={`checkbox${disabled ? ' checkbox--disabled' : ''} ${className}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} {...rest} />
      <span className="checkbox__box" />
      {children && <span>{children}</span>}
    </label>
  );
}

export function Radio({ checked, onChange, name, value, children }) {
  return (
    <label className="radio">
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} />
      <span className="radio__circle" />
      <span>{children}</span>
    </label>
  );
}

export const TextField = forwardRef(function TextField(
  { label, required, error, helper, className = '', style, ...inputProps },
  ref
) {
  const id = useId();
  return (
    <div className={`field${error ? ' field--error' : ''} ${className}`} style={style}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}
          {required && <span className="field__required">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className="field__input"
        aria-invalid={Boolean(error)}
        aria-describedby={error || helper ? `${id}-helper` : undefined}
        {...inputProps}
      />
      {(error || helper) && (
        <span className="field__helper" id={`${id}-helper`}>
          {error || helper}
        </span>
      )}
    </div>
  );
});

export function Select({ label, value, options, onChange, placeholder = 'Не выбрано' }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);
  const id = useId();
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const choose = (opt) => {
    onChange(opt.value);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if ((e.key === 'Enter' || e.key === ' ') && open && active >= 0) {
      e.preventDefault();
      choose(options[active]);
    }
  };

  return (
    <div className="field">
      {label && (
        <span className="field__label" id={`${id}-label`}>
          {label}
        </span>
      )}
      <div ref={rootRef} className={`select${open ? ' select--open' : ''}${selected ? ' select--filled' : ''}`}>
        <button
          type="button"
          className="select__control"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label`}
          onClick={() => {
            setOpen((o) => !o);
            setActive(options.findIndex((o) => o.value === value));
          }}
          onKeyDown={onKeyDown}
        >
          <span className={selected ? '' : 'select__value--placeholder'}>{selected ? selected.label : placeholder}</span>
          <span className="select__arrow">
            <ChevronIcon direction="down" size={16} />
          </span>
        </button>
        {open && (
          <ul className="select__list" role="listbox">
            {options.map((opt, i) => (
              <li key={opt.value} role="option" aria-selected={opt.value === value}>
                <button
                  type="button"
                  tabIndex={-1}
                  className={`select__option${i === active ? ' select__option--active' : ''}${
                    opt.value === value ? ' select__option--selected' : ''
                  }`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(opt)}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function QtyControl({ value, onIncrement, onDecrement, min = 0, max = 99 }) {
  return (
    <div className="qty">
      <button
        type="button"
        className="qty__btn qty__btn--minus"
        onClick={onDecrement}
        disabled={value <= min}
        aria-label="Уменьшить количество"
      />
      <span className="qty__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="qty__btn qty__btn--plus"
        onClick={onIncrement}
        disabled={value >= max}
        aria-label="Увеличить количество"
      />
    </div>
  );
}

export function Labels({ good, inline = false }) {
  if (!good.isNew && !good.isHit) return null;
  return (
    <div className={`labels${inline ? ' labels--inline' : ''}`}>
      {good.isNew && <span className="label label--new">Новинка</span>}
      {good.isHit && <span className="label label--hit">Хит</span>}
    </div>
  );
}

export function Rating({ value }) {
  if (value == null) return null;
  return (
    <span className="rating" aria-label={`Рейтинг ${formatRating(value)} из 5`}>
      <StarIcon />
      {formatRating(value)}
    </span>
  );
}
