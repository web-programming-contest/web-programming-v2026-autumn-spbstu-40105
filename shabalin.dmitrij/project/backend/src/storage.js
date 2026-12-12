// Асинхронное чтение/запись JSON-файлов с данными.
// Записи в один файл выстраиваются в очередь, чтобы параллельные запросы
// не перетирали изменения друг друга.
const fs = require('fs/promises');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const queues = new Map();

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

async function readJson(name) {
  const raw = await fs.readFile(filePath(name), 'utf-8');
  return JSON.parse(raw);
}

async function writeJson(name, data) {
  const target = filePath(name);
  const tmp = `${target}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  await fs.rename(tmp, target);
}

// Прочитать файл, изменить данные функцией updater и записать обратно.
// Вызовы для одного файла выполняются строго по очереди.
function updateJson(name, updater) {
  const prev = queues.get(name) || Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(async () => {
      const data = await readJson(name);
      const result = await updater(data);
      await writeJson(name, data);
      return result;
    });
  queues.set(name, next);
  return next;
}

module.exports = {readJson, writeJson, updateJson};
