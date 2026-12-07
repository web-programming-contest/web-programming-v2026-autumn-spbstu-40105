const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

function normalizeName(name) {
  return String(name ?? '').trim();
}

function toList(items) {
  return items === null || items === undefined ? [] : Array.from(items);
}

function padNumber(value) {
  return String(value).padStart(2, '0');
}

/**
 * Ключ даты для группировки: «ГГГГ-ММ-ДД».
 * Строки в ISO-формате обрезаются до даты, объекты Date форматируются.
 */
function getDateKey(date) {
  if (date instanceof Date) {
    return [
      date.getFullYear(),
      padNumber(date.getMonth() + 1),
      padNumber(date.getDate()),
    ].join('-');
  }

  const text = String(date);
  return ISO_DATE_PATTERN.test(text) ? text.slice(0, 10) : text;
}

/** Номер месяца (1-12) или null, если дату не удалось разобрать. */
function getMonthNumber(date) {
  if (date instanceof Date) {
    return Number.isNaN(date.getTime()) ? null : date.getMonth() + 1;
  }

  const match = ISO_DATE_PATTERN.exec(String(date));
  if (match) {
    return Number(match[2]);
  }

  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getMonth() + 1;
}

/** Мероприятие с участниками. */
export class Event {
  constructor(id, title, participants = [], date = '') {
    this.id = id;
    this.title = title;
    this.participants = [...participants];
    this.date = date;
  }

  /** Добавляет участника. Возвращает false для пустого имени и дубликата. */
  addParticipant(name) {
    const normalized = normalizeName(name);

    if (normalized === '' || this.participants.includes(normalized)) {
      return false;
    }

    this.participants.push(normalized);
    return true;
  }

  /** Удаляет участника по имени. Возвращает false, если его нет. */
  removeParticipant(name) {
    const index = this.participants.indexOf(normalizeName(name));

    if (index === -1) {
      return false;
    }

    this.participants.splice(index, 1);
    return true;
  }

  get participantCount() {
    return this.participants.length;
  }
}

/** Группирует мероприятия по дате: Map «ГГГГ-ММ-ДД» -> массив мероприятий. */
export function groupEventsByDate(events) {
  const groups = new Map();

  for (const item of toList(events)) {
    const key = getDateKey(item.date);
    const group = groups.get(key) ?? [];

    group.push(item);
    groups.set(key, group);
  }

  return groups;
}

/** Уникальный список всех участников из всех мероприятий. */
export function getUniqueParticipants(events) {
  return [...new Set(toList(events).flatMap((item) => item.participants))];
}

/** Группирует мероприятия по количеству участников: Map число -> массив. */
export function groupEventsByParticipantCount(events) {
  const groups = new Map();

  for (const item of toList(events)) {
    const key = item.participants.length;
    const group = groups.get(key) ?? [];

    group.push(item);
    groups.set(key, group);
  }

  return groups;
}

/** Мероприятия, в которых участвует заданный человек. */
export function findEventsByParticipant(events, name) {
  const normalized = normalizeName(name);

  return toList(events).filter((item) =>
    item.participants.includes(normalized),
  );
}

/** Мероприятия, проходящие в заданном месяце (число от 1 до 12). */
export function findEventsByMonth(events, month) {
  const target = Number(month);

  return toList(events).filter((item) => getMonthNumber(item.date) === target);
}
