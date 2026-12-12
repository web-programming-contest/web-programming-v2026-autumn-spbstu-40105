// Правила проверки полей форм. Каждая функция возвращает текст ошибки или '' если всё верно.

export const REQUIRED = 'Заполните обязательное поле';

const LOGIN_RE = /^[a-zA-Z0-9._-]+$/;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// ---------- Телефон: шаблон +7 (XXX) XXX-XX-XX ----------

export const PHONE_TEMPLATE = '+7 (___) ___-__-__';

// Оставляет только цифры номера (не больше 11), «8» в начале заменяет на «7»
export function phoneDigits(value) {
  let d = String(value).replace(/\D/g, '');
  if (!d) return '';
  if (d[0] === '8') d = '7' + d.slice(1);
  else if (d[0] !== '7') d = '7' + d;
  return d.slice(0, 11);
}

// Форматирует ввод по шаблону по мере набора: 7900123 → +7 (900) 123
export function formatPhone(value) {
  const d = phoneDigits(value);
  if (!d) return '';
  let out = '+7';
  if (d.length > 1) out += ` (${d.slice(1, 4)}`;
  if (d.length >= 4) out += ')';
  if (d.length > 4) out += ` ${d.slice(4, 7)}`;
  if (d.length > 7) out += `-${d.slice(7, 9)}`;
  if (d.length > 9) out += `-${d.slice(9, 11)}`;
  return out;
}

export function validatePhone(value) {
  if (!value.trim()) return REQUIRED;
  const d = phoneDigits(value);
  if (d.length !== 11) return 'Введите номер полностью: +7 (900) 123-45-67';
  if (!/^7[3-9]/.test(d)) return 'Код оператора должен начинаться с 3–9';
  return '';
}

// ---------- E-mail (необязательное поле) ----------

export function validateEmail(value) {
  const v = value.trim();
  if (!v) return '';
  if (v.length > 100) return 'Слишком длинный адрес';
  if (!EMAIL_RE.test(v)) return 'Введите e-mail в формате name@example.ru';
  return '';
}

// ---------- Адрес доставки ----------

export function validateAddress(value) {
  const v = value.trim();
  if (!v) return REQUIRED;
  if (v.length < 10) return 'Адрес слишком короткий: укажите город, улицу и дом';
  if (v.length > 200) return 'Адрес не длиннее 200 символов';
  if (!/[a-zA-Zа-яА-ЯёЁ]{2,}/.test(v)) return 'Укажите город и улицу';
  if (!/\d/.test(v)) return 'Укажите номер дома';
  return '';
}

// ---------- Логин и пароль ----------

export function validateLogin(value) {
  const v = value.trim();
  if (!v) return REQUIRED;
  if (!LOGIN_RE.test(v)) return 'Только латинские буквы, цифры и знаки . _ -';
  if (v.length < 3) return 'Логин не короче 3 символов';
  if (v.length > 32) return 'Логин не длиннее 32 символов';
  return '';
}

export function validatePassword(value) {
  if (!value) return REQUIRED;
  if (/\s/.test(value)) return 'Пароль не должен содержать пробелы';
  if (value.length < 4) return 'Пароль не короче 4 символов';
  if (value.length > 64) return 'Пароль не длиннее 64 символов';
  return '';
}
