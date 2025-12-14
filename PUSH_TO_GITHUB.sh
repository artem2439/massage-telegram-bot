#!/bin/bash

# Скрипт для загрузки кода на GitHub

echo "🚀 Загрузка кода на GitHub..."
echo ""

# Проверка наличия remote
if git remote get-url origin > /dev/null 2>&1; then
    echo "✅ Remote 'origin' уже настроен"
else
    echo "📝 Настраиваю remote..."
    git remote add origin https://github.com/artem2439/massage-telegram-bot.git
fi

# Переименование ветки в main (если нужно)
git branch -M main

echo ""
echo "📤 Загружаю код на GitHub..."
echo "⚠️  Если появится запрос на аутентификацию:"
echo "   1. Используйте Personal Access Token вместо пароля"
echo "   2. Или настройте SSH ключ"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Код успешно загружен на GitHub!"
    echo "📱 Теперь можно клонировать на телефон через Termux:"
    echo "   git clone https://github.com/artem2439/massage-telegram-bot.git"
else
    echo ""
    echo "❌ Ошибка при загрузке. Возможные решения:"
    echo "   1. Проверьте доступ к интернету"
    echo "   2. Настройте аутентификацию GitHub"
    echo "   3. Убедитесь, что репозиторий существует на GitHub"
fi

