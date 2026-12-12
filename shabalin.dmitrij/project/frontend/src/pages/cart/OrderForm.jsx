import { useRef, useState } from 'react';
import { Checkbox, Radio, Select, TextField } from '../../components/Controls.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { api } from '../../api.js';
import {
  PHONE_TEMPLATE,
  formatPhone,
  phoneDigits,
  validateAddress,
  validateEmail,
  validatePhone,
} from '../../utils/validation.js';

const PAYMENT_OPTIONS = [
  { value: 'card', label: 'По карте' },
  { value: 'cash', label: 'Наличными' },
];

// Подсказки-шаблоны под полями (показываются, пока нет ошибки)
const HINTS = {
  phone: 'Формат: +7 (900) 123-45-67',
  email: 'Необязательно. Формат: name@example.ru',
  address: 'Город, улица, дом, квартира',
};

function validateField(field, values) {
  switch (field) {
    case 'phone':
      return validatePhone(values.phone);
    case 'email':
      return validateEmail(values.email);
    case 'address':
      return values.delivery === 'delivery' ? validateAddress(values.address) : '';
    default:
      return '';
  }
}

const FIELDS = ['phone', 'email', 'address'];

export default function OrderForm({ lines, onSuccess }) {
  const cart = useCart();
  const [values, setValues] = useState({
    phone: '',
    email: '',
    delivery: 'pickup',
    address: '',
    payment: null,
    packaging: false,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const refs = { phone: useRef(null), email: useRef(null), address: useRef(null) };

  const set = (field, value) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // Если поле уже проверялось, перепроверяем его прямо во время ввода
    if (touched[field] || errors[field]) {
      setErrors((er) => ({ ...er, [field]: validateField(field, next) }));
    }
  };

  // Проверка поля при уходе из него
  const blur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((er) => ({ ...er, [field]: validateField(field, values) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    for (const f of FIELDS) {
      const msg = validateField(f, values);
      if (msg) found[f] = msg;
    }
    setErrors(found);
    setTouched({ phone: true, email: true, address: true });
    setServerError('');
    const firstInvalid = FIELDS.find((f) => found[f]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.createOrder({
        phone: formatPhone(values.phone),
        email: values.email.trim(),
        delivery: values.delivery,
        address: values.delivery === 'delivery' ? values.address.trim().replace(/\s+/g, ' ') : '',
        payment: values.payment,
        packaging: values.packaging,
        items: lines.map((l) => ({ id: l.good.id, quantity: l.qty })),
      });
      cart.clear(); // после оформления заказа корзина в localStorage очищается
      onSuccess(order);
    } catch (err) {
      if (err.data?.fields) setErrors(err.data.fields);
      setServerError(err.status === 401 ? 'Сессия истекла — войдите снова' : err.message);
      setSubmitting(false);
    }
  };

  return (
    <form className="order-form" onSubmit={onSubmit} noValidate>
      <div className="order-form__row">
        <TextField
          ref={refs.phone}
          label="Телефон"
          required
          type="tel"
          name="phone"
          inputMode="tel"
          autoComplete="tel"
          placeholder={PHONE_TEMPLATE}
          maxLength={18}
          value={values.phone}
          onChange={(e) => {
            // Форматируем по шаблону. Если стёрли только скобку/дефис — стираем и цифру перед ним
            const raw = e.target.value;
            const deleting = raw.length < values.phone.length;
            let digits = phoneDigits(raw);
            if (deleting && digits === phoneDigits(values.phone)) digits = digits.slice(0, -1);
            set('phone', deleting && digits.length <= 1 ? '' : formatPhone(digits));
          }}
          onBlur={blur('phone')}
          error={errors.phone}
          helper={HINTS.phone}
        />
        <TextField
          ref={refs.email}
          label="E-mail"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="name@example.ru"
          maxLength={100}
          value={values.email}
          onChange={(e) => set('email', e.target.value.replace(/\s/g, ''))}
          onBlur={blur('email')}
          error={errors.email}
          helper={HINTS.email}
        />
      </div>

      <fieldset className="order-form__radios">
        <legend className="visually-hidden">Способ получения</legend>
        <Radio name="delivery" value="pickup" checked={values.delivery === 'pickup'} onChange={(v) => set('delivery', v)}>
          Самовывоз
        </Radio>
        <Radio name="delivery" value="delivery" checked={values.delivery === 'delivery'} onChange={(v) => set('delivery', v)}>
          Доставка
        </Radio>
      </fieldset>

      {values.delivery === 'delivery' && (
        <TextField
          ref={refs.address}
          className="order-form__address"
          label="Адрес доставки"
          required
          name="address"
          autoComplete="street-address"
          placeholder="Санкт-Петербург, Невский пр., д. 10, кв. 5"
          maxLength={200}
          value={values.address}
          onChange={(e) => set('address', e.target.value)}
          onBlur={blur('address')}
          error={errors.address}
          helper={HINTS.address}
        />
      )}

      <Select label="Способ оплаты" value={values.payment} options={PAYMENT_OPTIONS} onChange={(v) => set('payment', v)} />

      <Checkbox checked={values.packaging} onChange={(v) => set('packaging', v)}>
        Нужна упаковка
      </Checkbox>

      {serverError && <p className="order-form__error">{serverError}</p>}

      <button type="submit" className="btn btn--blue order-form__submit" disabled={submitting}>
        {submitting ? 'Оформляем…' : 'Оформить заказ'}
      </button>
    </form>
  );
}
