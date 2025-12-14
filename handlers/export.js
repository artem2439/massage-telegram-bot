import { Scenes } from 'telegraf';
import { getPeriodButtons, getBackToMenuButton } from '../keyboards.js';
import { getAppointmentsByPeriod } from '../services/database.js';
import { generateExcel } from '../services/excelExport.js';
import { getTodayISO, getYesterdayISO, getMonthRange, parseUserDate, formatDateForUser } from '../utils/dateUtils.js';

const exportWizard = new Scenes.WizardScene(
  'exportWizard',
  // Шаг 1: Выбор периода
  async (ctx) => {
    await ctx.reply('📅 Выберите период для экспорта:', getPeriodButtons());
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
        await exportData(ctx, startDate, endDate, periodName);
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
  
  // Шаг 4: Экспорт для произвольного периода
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
    
    const periodName = `с ${formatDateForUser(ctx.wizard.state.startDate)} по ${formatDateForUser(endDateISO)}`;
    await exportData(ctx, ctx.wizard.state.startDate, endDateISO, periodName);
  }
);

async function exportData(ctx, startDate, endDate, periodName) {
  try {
    await ctx.reply('⏳ Генерирую файл Excel...');
    
    const appointments = await getAppointmentsByPeriod(startDate, endDate);
    
    if (appointments.length === 0) {
      await ctx.reply(`📋 Записей за ${periodName} не найдено.`, getBackToMenuButton());
      await ctx.scene.leave();
      return;
    }
    
    const { buffer, fileName } = await generateExcel(appointments, startDate, endDate);
    
    await ctx.replyWithDocument(
      { source: buffer, filename: fileName },
      { caption: `📤 Экспорт данных за ${periodName}\n📊 Записей: ${appointments.length}` }
    );
    
    await ctx.reply('✅ Файл успешно создан!', getBackToMenuButton());
    await ctx.scene.leave();
  } catch (error) {
    console.error('Ошибка при экспорте:', error);
    await ctx.reply('❌ Произошла ошибка при создании файла.', getBackToMenuButton());
    await ctx.scene.leave();
  }
}

export { exportWizard };

