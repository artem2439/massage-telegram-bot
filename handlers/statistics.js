import { Scenes } from 'telegraf';
import { getPeriodButtons, getBackToMenuButton } from '../keyboards.js';
import { calculateProfit, getMonthlyStats } from '../services/database.js';
import { getTodayISO, getYesterdayISO, getMonthRange, formatDateForUser, parseUserDate } from '../utils/dateUtils.js';

// Сцена для расчета прибыли
const profitCalculation = new Scenes.WizardScene(
  'profitCalculation',
  // Шаг 1: Выбор периода
  async (ctx) => {
    await ctx.reply('📅 Выберите период для расчета прибыли:', getPeriodButtons());
    return ctx.wizard.next();
  },
  
  // Шаг 2: Обработка выбора периода
  async (ctx) => {
    if (ctx.callbackQuery) {
      const data = ctx.callbackQuery.data;
      await ctx.answerCbQuery();
      
      let startDate, endDate, periodName;
      const today = getTodayISO();
      
      if (data === 'period_today') {
        startDate = today;
        endDate = today;
        periodName = 'сегодня';
      } else if (data === 'period_yesterday') {
        startDate = getYesterdayISO();
        endDate = getYesterdayISO();
        periodName = 'вчера';
      } else if (data === 'period_this_month') {
        const now = new Date();
        const range = getMonthRange(now.getMonth() + 1, now.getFullYear());
        startDate = range.startDate;
        endDate = range.endDate;
        periodName = 'этот месяц';
      } else if (data === 'period_custom') {
        await ctx.reply('📅 Введите начальную дату в формате ДД.ММ.ГГГГ:');
        ctx.wizard.state.waitingStartDate = true;
        return ctx.wizard.next();
      } else if (data === 'cancel') {
        await ctx.reply('❌ Отменено.', getBackToMenuButton());
        await ctx.scene.leave();
        return;
      } else {
        return;
      }
      
      if (startDate && endDate) {
        try {
          const result = await calculateProfit(startDate, endDate);
          const message = `
💰 Прибыль за ${periodName}:

💵 Общая прибыль: ${result.profit}₽
📊 Количество завершенных сеансов: ${result.sessionsCount}
${result.sessionsCount > 0 ? `📈 Средний чек: ${Math.round(result.profit / result.sessionsCount)}₽` : ''}
          `;
          await ctx.reply(message, getBackToMenuButton());
          await ctx.scene.leave();
        } catch (error) {
          console.error('Ошибка при расчете прибыли:', error);
          await ctx.reply('❌ Произошла ошибка при расчете прибыли.', getBackToMenuButton());
          await ctx.scene.leave();
        }
      }
    }
  },
  
  // Шаг 3: Ввод произвольного периода
  async (ctx) => {
    if (ctx.wizard.state.waitingStartDate) {
      if (!ctx.message?.text) {
        await ctx.reply('❌ Пожалуйста, введите дату.');
        return;
      }
      
      const startDateISO = parseUserDate(ctx.message.text.trim());
      if (!startDateISO) {
        await ctx.reply('❌ Неверный формат даты. Используйте формат ДД.ММ.ГГГГ.');
        return;
      }
      
      ctx.wizard.state.startDate = startDateISO;
      ctx.wizard.state.waitingStartDate = false;
      await ctx.reply('📅 Введите конечную дату в формате ДД.ММ.ГГГГ:');
      return ctx.wizard.next();
    }
  },
  
  // Шаг 4: Расчет для произвольного периода
  async (ctx) => {
    if (!ctx.message?.text) {
      await ctx.reply('❌ Пожалуйста, введите дату.');
      return;
    }
    
    const endDateISO = parseUserDate(ctx.message.text.trim());
    if (!endDateISO) {
      await ctx.reply('❌ Неверный формат даты. Используйте формат ДД.ММ.ГГГГ.');
      return;
    }
    
    if (endDateISO < ctx.wizard.state.startDate) {
      await ctx.reply('❌ Конечная дата не может быть раньше начальной.');
      return;
    }
    
    try {
      const result = await calculateProfit(ctx.wizard.state.startDate, endDateISO);
      const message = `
💰 Прибыль за период с ${formatDateForUser(ctx.wizard.state.startDate)} по ${formatDateForUser(endDateISO)}:

💵 Общая прибыль: ${result.profit}₽
📊 Количество завершенных сеансов: ${result.sessionsCount}
${result.sessionsCount > 0 ? `📈 Средний чек: ${Math.round(result.profit / result.sessionsCount)}₽` : ''}
      `;
      await ctx.reply(message, getBackToMenuButton());
      await ctx.scene.leave();
    } catch (error) {
      console.error('Ошибка при расчете прибыли:', error);
      await ctx.reply('❌ Произошла ошибка при расчете прибыли.', getBackToMenuButton());
      await ctx.scene.leave();
    }
  }
);

// Сцена для статистики за месяц
const monthlyStats = new Scenes.WizardScene(
  'monthlyStats',
  async (ctx) => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    
    try {
      const stats = await getMonthlyStats(month, year);
      
      // Формируем график по дням
      let dailyChart = '';
      if (stats.dailyStats.length > 0) {
        dailyChart = '\n📊 Выручка по дням:\n';
        stats.dailyStats.forEach(day => {
          const date = formatDateForUser(day.date);
          dailyChart += `${date}: ${day.daily_revenue}₽ (${day.sessions_count} сеансов)\n`;
        });
      }
      
      const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
        'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
      
      const message = `
📊 Статистика за ${monthNames[month - 1]} ${year}:

💵 Общая выручка: ${stats.totalRevenue}₽
👥 Всего записей: ${stats.totalSessions}
✅ Завершено сеансов: ${stats.completedSessions}
📈 Средний чек: ${stats.averageCheck}₽
⭐ Самый популярный тип: ${stats.popularServiceType}
${dailyChart}
      `;
      
      await ctx.reply(message, getBackToMenuButton());
      await ctx.scene.leave();
    } catch (error) {
      console.error('Ошибка при получении статистики:', error);
      await ctx.reply('❌ Произошла ошибка при получении статистики.', getBackToMenuButton());
      await ctx.scene.leave();
    }
  }
);

export { profitCalculation, monthlyStats };

