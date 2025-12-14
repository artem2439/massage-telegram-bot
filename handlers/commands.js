import { getMainMenu } from '../keyboards.js';

export function setupCommands(bot) {
  // Команда /start
  bot.start(async (ctx) => {
    const welcomeMessage = `
👋 Добро пожаловать в бот "Массаж-Органайзер"!

Я помогу вам:
📝 Записывать клиентов
📋 Просматривать записи
💰 Учитывать прибыль
📊 Анализировать статистику
📤 Экспортировать данные в Excel
⏰ Напоминать о предстоящих сеансах

Выберите действие из меню:
    `;
    
    await ctx.reply(welcomeMessage, getMainMenu());
  });

  // Команда /menu
  bot.command('menu', async (ctx) => {
    await ctx.reply('🏠 Главное меню:', getMainMenu());
  });
}

