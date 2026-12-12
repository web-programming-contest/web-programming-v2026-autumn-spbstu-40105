#!/bin/zsh -l
# Запуск Gadget Hub: бекенд на http://localhost:8080, сайт на http://localhost:3000
cd "$(dirname "$0")"
echo "=== Gadget Hub ==="
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js не найден. Установите его с https://nodejs.org (версия 18+) и запустите этот файл снова."
  read -k1 "?Нажмите любую клавишу..."
  exit 1
fi
echo "Node.js $(node -v)"
echo "Проверяю зависимости (при первом запуске — около минуты)..."
npm run install:all --silent >/dev/null 2>&1 || npm run install:all || { echo "Не удалось установить зависимости"; read -k1 "?Нажмите любую клавишу..."; exit 1; }
( sleep 5; open "http://localhost:3000" ) &
echo "Запускаю... Сайт: http://localhost:3000  (логин user, пароль 12345)"
echo "Выдача заказов по QR-коду: http://localhost:3000/pickup"
echo "Чтобы остановить — закройте это окно или нажмите Ctrl+C"
# Для демонстрации статусы заказов меняются каждые 15 секунд
ORDER_STEP_MINUTES=0.25 npm start
