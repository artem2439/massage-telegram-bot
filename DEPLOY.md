# Инструкция по загрузке на GitHub и запуску на телефоне

## ✅ Шаг 1: Код готов к загрузке

Все файлы подготовлены и закоммичены. Осталось только загрузить на GitHub.

## 📤 Шаг 2: Загрузка на GitHub

Выполните в терминале MacBook:

```bash
cd "/Users/artemzagorulko/Desktop/ОРГАНАЙЗЕР"

# Если нужно настроить git (только первый раз)
git config --global user.name "Ваше Имя"
git config --global user.email "ваш@email.com"

# Загрузить код на GitHub
git push -u origin main
```

**Если появится запрос на аутентификацию:**
- Используйте Personal Access Token вместо пароля
- Или настройте SSH ключ для GitHub

### Альтернативный способ (через браузер):
1. Откройте https://github.com/artem2439/massage-telegram-bot
2. Нажмите "uploading an existing file"
3. Перетащите все файлы из папки проекта (кроме node_modules, .env, database.db)

## 📱 Шаг 3: Установка и запуск на телефоне (Termux)

После загрузки на GitHub, в Termux выполните:

```bash
# Обновить пакеты
pkg update && pkg upgrade -y

# Установить Node.js
pkg install nodejs -y

# Установить git (если еще не установлен)
pkg install git -y

# Клонировать репозиторий
git clone https://github.com/artem2439/massage-telegram-bot.git

# Перейти в папку проекта
cd massage-telegram-bot

# Установить зависимости
npm install

# Создать файл .env с токеном
echo "BOT_TOKEN=8320879207:AAHqG33MTic9B_nShIYYiQ8NY177VkQuXtQ" > .env
echo "REMINDER_HOURS_BEFORE=4" >> .env

# Запустить бота
node index.js
```

## 🔧 Для постоянной работы бота (фоном)

В Termux используйте `nohup` или `tmux`:

```bash
# Вариант 1: nohup
nohup node index.js > bot.log 2>&1 &

# Вариант 2: tmux (рекомендуется)
pkg install tmux -y
tmux new -s bot
node index.js
# Нажмите Ctrl+B, затем D для отсоединения
# Для возврата: tmux attach -t bot
```

## 📋 Структура проекта

```
massage-telegram-bot/
├── .env                    # Токен (не загружается на GitHub)
├── .gitignore             # Игнорируемые файлы
├── package.json           # Зависимости
├── index.js              # Главный файл
├── config.js             # Конфигурация
├── database/
│   └── db.js             # Инициализация БД
├── services/
│   ├── database.js       # CRUD операции
│   ├── reminder.js       # Напоминания
│   └── excelExport.js     # Экспорт Excel
├── handlers/
│   ├── commands.js        # Команды /start, /menu
│   ├── mainMenu.js        # Главное меню
│   ├── appointment.js     # Запись и редактирование
│   ├── statistics.js      # Статистика
│   ├── export.js          # Экспорт
│   └── reminderSettings.js # Настройки
├── utils/
│   └── dateUtils.js       # Утилиты дат
└── keyboards.js           # Клавиатуры
```

## ⚠️ Важно

1. **Файл .env не загружается на GitHub** - создайте его вручную на телефоне
2. **База данных создается автоматически** при первом запуске
3. **Токен бота** должен быть в файле .env

## 🚀 Готово!

После выполнения всех шагов бот будет работать на вашем телефоне!

