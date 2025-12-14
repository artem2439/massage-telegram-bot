import { Scenes } from 'telegraf';
import { getReminderIntervalButtons, getBackToMenuButton } from '../keyboards.js';
import { getSetting, setSetting } from '../services/database.js';

const reminderSettings = new Scenes.WizardScene(
  'reminderSettings',
  async (ctx) => {
    try {
      const currentInterval = await getSetting('reminder_hours_before') || '4';
      
      const message = `
⚙️ Настройки напоминаний

Текущий интервал: за ${currentInterval} ${currentInterval === '1' ? 'час' : currentInterval < '5' ? 'часа' : 'часов'} до сеанса

Выберите новый интервал:
      `;
      
      await ctx.reply(message, getReminderIntervalButtons());
      return ctx.wizard.next();
    } catch (error) {
      console.error('Ошибка при получении настроек:', error);
      await ctx.reply('❌ Произошла ошибка при получении настроек.', getBackToMenuButton());
      await ctx.scene.leave();
    }
  },
  
  async (ctx) => {
    if (ctx.callbackQuery) {
      const data = ctx.callbackQuery.data;
      await ctx.answerCbQuery();
      
      if (data.startsWith('reminder_')) {
        const hours = data.replace('reminder_', '');
        
        try {
          await setSetting('reminder_hours_before', hours);
          
          const message = `✅ Интервал напоминаний изменен на: за ${hours} ${hours === '1' ? 'час' : hours < '5' ? 'часа' : 'часов'} до сеанса\n\nИзменения вступят в силу для новых записей.`;
          await ctx.reply(message, getBackToMenuButton());
          await ctx.scene.leave();
        } catch (error) {
          console.error('Ошибка при сохранении настроек:', error);
          await ctx.reply('❌ Произошла ошибка при сохранении настроек.', getBackToMenuButton());
          await ctx.scene.leave();
        }
      } else if (data === 'cancel') {
        await ctx.reply('❌ Отменено.', getBackToMenuButton());
        await ctx.scene.leave();
      }
    }
  }
);

export { reminderSettings };

