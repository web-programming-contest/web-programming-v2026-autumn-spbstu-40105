/**
 * Модальные окна: попап товара, подтверждение удаления, сообщение (успех/ошибка).
 * Закрытие: клик по крестику, Esc, клик по затемнению (ТЗ п.4.4.5).
 */

const overlay = () => document.getElementById('modal-overlay');
const modal = () => document.getElementById('modal');

let activeOnClose = null;
let escHandler = null;

export function openModal(html, { onClose } = {}) {
  activeOnClose = onClose || null;
  overlay().hidden = false;
  modal().innerHTML = html;

  // закрытие по крестику
  const closeBtn = modal().querySelector('.modal__close');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  // закрытие по Esc — обработчик события keydown (лекция 6)
  escHandler = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', escHandler);
}

export function closeModal() {
  if (overlay().hidden) return;
  overlay().hidden = true;
  modal().innerHTML = '';
  if (escHandler) {
    document.removeEventListener('keydown', escHandler);
    escHandler = null;
  }
  const cb = activeOnClose;
  activeOnClose = null;
  if (cb) cb();
}

// клик по затемнению — закрыть
document.addEventListener('click', (e) => {
  if (e.target === overlay()) closeModal();
});

/** Попап-подтверждение «Вы действительно хотите удалить…?» — Promise<bool> */
export function confirmPopup(text) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      resolve(result);
    };
    openModal(`
      <div class="modal-confirm">
        <p class="modal-confirm__text">${text}</p>
        <div class="modal-confirm__actions">
          <button class="btn btn--link-danger" data-confirm="no">Отмена</button>
          <button class="btn" data-confirm="yes">Да, удалить</button>
        </div>
      </div>`, {
      onClose: () => finish(false)
    });
    modal().querySelector('[data-confirm="yes"]').addEventListener('click', () => {
      finish(true);
      closeModal();
    });
    modal().querySelector('[data-confirm="no"]').addEventListener('click', () => {
      finish(false);
      closeModal();
    });
  });
}

/** Попап-сообщение с кнопкой «Ок» (успешный заказ, ошибка логина) — Promise */
export function alertPopup(html, { okText = 'Ок' } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    openModal(`
      <div class="modal-alert">
        <p class="modal-alert__emoji">😊</p>
        ${html}
        <div class="modal-alert__actions">
          <button class="btn" data-ok>${okText}</button>
        </div>
      </div>`, {
      onClose: finish
    });
    modal().querySelector('[data-ok]').addEventListener('click', () => {
      finish();
      closeModal();
    });
  });
}

/** Всплывающее окно с ошибкой (логин: «такого пользователя нет...») */
export function errorPopup(text) {
  openModal(`
    <div class="modal-error">
      <p class="modal-error__text">${text}</p>
      <div class="modal-error__actions">
        <button class="btn" data-ok>Ок</button>
      </div>
    </div>`);
  modal().querySelector('[data-ok]').addEventListener('click', closeModal);
}
