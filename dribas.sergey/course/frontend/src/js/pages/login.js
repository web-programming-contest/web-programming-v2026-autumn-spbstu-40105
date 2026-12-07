/**
 * Страница логина (ТЗ п.4.2): «Добро пожаловать!», поля Логин и Пароль.
 */
import { esc } from '../utils.js';
import { state } from '../store.js';
import { apiLogin } from '../api.js';
import { renderHeader } from '../header.js';
import { errorPopup } from '../modal.js';

export function renderLogin(app) {
  app.innerHTML = `
    <div class="login">
      <h1 class="login__title">Добро пожаловать!</h1>
      <div class="login__card">
        <form class="login__form" id="login-form" novalidate>
          <div class="field" data-field="login">
            <label class="field__label" for="login-input">Логин <span class="field__star">*</span></label>
            <input class="input" id="login-input" name="login" type="text" placeholder="Введите логин" autocomplete="username">
            <span class="field__error">Заполните обязательное поле</span>
          </div>
          <div class="field" data-field="password">
            <label class="field__label" for="password-input">Пароль <span class="field__star">*</span></label>
            <input class="input" id="password-input" name="password" type="password" placeholder="Введите пароль" autocomplete="current-password">
            <span class="field__error">Заполните обязательное поле</span>
          </div>
          <button class="btn" type="submit">Войти</button>
        </form>
      </div>
    </div>`;

  const form = app.querySelector('#login-form');

  // при вводе снимаем красную подсветку (лекция 6 — событие input)
  form.querySelectorAll('.input').forEach(input => {
    input.addEventListener('input', () => {
      input.closest('.field').classList.remove('field--invalid');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // запрет отправки формы по умолчанию (лекция 10)

    const login = form.login.value.trim();
    const password = form.password.value.trim();

    // невалидные (пустые) поля выделяются красным, отправки нет (ТЗ п.4.2)
    let valid = true;
    form.querySelector('[data-field="login"]').classList.toggle('field--invalid', !login);
    form.querySelector('[data-field="password"]').classList.toggle('field--invalid', !password);
    if (!login) valid = false;
    if (!password) valid = false;
    if (!valid) return;

    try {
      const res = await apiLogin(login, password);
      state.user = res.login;
      renderHeader();
      // успешный логин — переходим на главную страницу (ТЗ п.4.2)
      if (location.hash === '#/login') {
        location.hash = '#/'; // hashchange перерисует страницу
      }
    } catch (err) {
      // «такого пользователя нет, возможно неправильный логин или пароль...»
      errorPopup(esc(err.message));
    }
  });
}
