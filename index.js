import { Telegraf, session, Scenes } from 'telegraf';
import { config } from './config.js';
import { initDatabase } from './database/db.js';
import { setupCommands } from './handlers/commands.js';
import { setupMainMenu } from './handlers/mainMenu.js';
import { appointmentWizard, editAppointmentWizard, setupAppointmentActions } from './handlers/appointment.js';
import { profitCalculation, monthlyStats } from './handlers/statistics.js';
import { exportWizard } from './handlers/export.js';
import { reminderSettings } from './handlers/reminderSettings.js';
import { setupDailyCheck } from './services/reminder.js';

// Инициализация бота
const bot = new Telegraf(config.botToken);

// Настройка сессий и сцен
const stage = new Scenes.Stage([
  appointmentWizard,
  editAppointmentWizard,
  profitCalculation,
  monthlyStats,
  exportWizard,
  reminderSettings
]);

bot.use(session());
bot.use(stage.middleware());

// Обработка ошибок
bot.catch((err, ctx) => {
  console.error('Ошибка в боте:', err);
  ctx.reply('❌ Произошла ошибка. Попробуйте позже или обратитесь к администратору.');
});

// Инициализация и запуск
async function start() {
  try {
    // Инициализация базы данных
    await initDatabase();
    console.log('База данных инициализирована');

    // Регистрация обработчиков
    setupCommands(bot);
    setupMainMenu(bot, stage);
    setupAppointmentActions(bot);

    // Настройка системы напоминаний
    setupDailyCheck(bot);

    // Запуск бота
    await bot.launch();
    console.log('Бот запущен и готов к работе!');

    // Graceful shutdown
    process.once('SIGINT', () => {
      console.log('Получен сигнал SIGINT, завершаем работу...');
      bot.stop('SIGINT');
      process.exit(0);
    });

    process.once('SIGTERM', () => {
      console.log('Получен сигнал SIGTERM, завершаем работу...');
      bot.stop('SIGTERM');
      process.exit(0);
    });
  } catch (error) {
    console.error('Критическая ошибка при запуске:', error);
    process.exit(1);
  }
}

start();

