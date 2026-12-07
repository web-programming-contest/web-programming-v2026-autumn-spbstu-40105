import {Event, getUniqueParticipants} from './model.js';

const STORAGE_KEY = 'event-planner:events';
const OPERATION_DELAY_MS = 400;

const elements = {
  entityForm: document.querySelector('[data-testid="entity-form"]'),
  participantForm: document.querySelector('[data-testid="participant-form"]'),
  eventSelect: document.querySelector('[data-testid="participant-event"]'),
  participantInput: document.querySelector('[data-testid="participant-name"]'),
  removeParticipantButton: document.querySelector(
    '[data-testid="remove-participant"]',
  ),
  list: document.querySelector('[data-testid="entity-list"]'),
  stats: document.querySelector('[data-testid="stats"]'),
  message: document.querySelector('[data-testid="message"]'),
};

function createSampleEvents() {
  return [
    new Event(
      1,
      'Хакатон по веб-разработке',
      ['Анна', 'Борис', 'Мария'],
      '2030-03-15',
    ),
    new Event(2, 'Встреча выпускников', ['Борис', 'Елена'], '2030-05-20'),
  ];
}

function isValidRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    Number.isInteger(record.id) &&
    typeof record.title === 'string' &&
    Array.isArray(record.participants) &&
    typeof record.date === 'string'
  );
}

function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null) {
      return createSampleEvents();
    }

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed
          .filter(isValidRecord)
          .map(
            (record) =>
              new Event(
                record.id,
                record.title,
                record.participants,
                record.date,
              ),
          )
      : [];
  } catch {
    return [];
  }
}

let events = loadEvents();

function saveEvents() {
  const records = events.map((item) => ({
    id: item.id,
    title: item.title,
    participants: item.participants,
    date: item.date,
  }));

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error('Не удалось сохранить данные', error);
  }
}

function delay(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function createElement(tagName, className, text) {
  const node = document.createElement(tagName);

  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }

  return node;
}

function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  return match ? `${match[3]}.${match[2]}.${match[1]}` : value;
}

function showMessage(text, type = 'info') {
  elements.message.className = `message message-${type}`;
  elements.message.textContent = text;
}

function createCard(item) {
  const card = createElement('article', 'card');
  card.dataset.testid = 'entity-card';
  card.dataset.id = String(item.id);

  const header = createElement('div', 'card-header');
  header.append(
    createElement('h3', 'card-title', item.title),
    createElement('span', 'card-id', `ID ${item.id}`),
  );

  const date = createElement(
    'p',
    'card-line',
    `Дата: ${formatDate(item.date)}`,
  );
  const count = createElement(
    'p',
    'card-line',
    `Участников: ${item.participantCount}`,
  );

  const participants = createElement('ul', 'participant-list');
  for (const name of item.participants) {
    participants.append(createElement('li', 'participant', name));
  }

  const deleteButton = createElement(
    'button',
    'button button-danger',
    'Удалить мероприятие',
  );
  deleteButton.type = 'button';
  deleteButton.dataset.testid = 'delete-entity';

  card.append(header, date, count);
  if (item.participantCount > 0) {
    card.append(participants);
  } else {
    card.append(createElement('p', 'card-empty', 'Участников пока нет'));
  }
  card.append(deleteButton);

  return card;
}

function renderList() {
  if (events.length === 0) {
    elements.list.replaceChildren(
      createElement('p', 'empty', 'Мероприятий пока нет'),
    );
    return;
  }

  elements.list.replaceChildren(...events.map(createCard));
}

function renderOptions() {
  const selected = elements.eventSelect.value;
  const options = events.map((item) => {
    const option = createElement('option', '', `${item.title} (ID ${item.id})`);
    option.value = String(item.id);
    return option;
  });

  elements.eventSelect.replaceChildren(...options);
  if (events.some((item) => String(item.id) === selected)) {
    elements.eventSelect.value = selected;
  }
}

function renderStats() {
  const participants = getUniqueParticipants(events);

  elements.stats.textContent =
    `Мероприятий: ${events.length}. ` +
    `Уникальных участников: ${participants.length}.`;
}

function render() {
  renderStats();
  renderOptions();
  renderList();
}

/** Имитирует асинхронный запрос: действие выполняется после setTimeout. */
async function runOperation(action, successText) {
  showMessage('Выполняется операция…');

  try {
    await delay(OPERATION_DELAY_MS);
    action();
    saveEvents();
    render();
    showMessage(successText, 'success');
    return true;
  } catch (error) {
    showMessage(error.message, 'error');
    return false;
  }
}

elements.entityForm.addEventListener('submit', async (submitEvent) => {
  submitEvent.preventDefault();

  const data = new FormData(elements.entityForm);
  const id = Number(data.get('id'));
  const title = String(data.get('title')).trim();
  const date = String(data.get('date'));

  const added = await runOperation(() => {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID должен быть положительным целым числом');
    }
    if (title === '') {
      throw new Error('Введите название мероприятия');
    }
    if (events.some((item) => item.id === id)) {
      throw new Error(`Мероприятие с ID ${id} уже существует`);
    }

    events = [...events, new Event(id, title, [], date)];
  }, `Мероприятие «${title}» добавлено`);

  if (added) {
    elements.entityForm.reset();
  }
});

elements.list.addEventListener('click', (clickEvent) => {
  const button = clickEvent.target.closest('[data-testid="delete-entity"]');

  if (!button) {
    return;
  }

  const id = Number(button.closest('[data-testid="entity-card"]').dataset.id);

  runOperation(() => {
    events = events.filter((item) => item.id !== id);
  }, 'Мероприятие удалено');
});

async function changeParticipant(shouldAdd) {
  const eventId = Number(elements.eventSelect.value);
  const name = elements.participantInput.value.trim();

  if (events.length === 0) {
    showMessage('Сначала добавьте мероприятие', 'error');
    return;
  }
  if (name === '') {
    showMessage('Введите имя участника', 'error');
    return;
  }

  const done = await runOperation(
    () => {
      const target = events.find((item) => item.id === eventId);

      if (!target) {
        throw new Error('Мероприятие не найдено');
      }
      if (shouldAdd && !target.addParticipant(name)) {
        throw new Error(`${name} уже участвует в мероприятии`);
      }
      if (!shouldAdd && !target.removeParticipant(name)) {
        throw new Error(`Участник ${name} не найден в мероприятии`);
      }
    },
    shouldAdd ? `Участник ${name} добавлен` : `Участник ${name} удалён`,
  );

  if (done) {
    elements.participantInput.value = '';
  }
}

elements.participantForm.addEventListener('submit', (submitEvent) => {
  submitEvent.preventDefault();
  changeParticipant(true);
});

elements.removeParticipantButton.addEventListener('click', () => {
  changeParticipant(false);
});

render();
