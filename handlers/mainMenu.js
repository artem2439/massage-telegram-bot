import { getMainMenu, getBackToMenuButton, getAppointmentsSubmenu, getFinanceSubmenu, getExportSubmenu, getSettingsSubmenu } from '../keyboards.js';
import { getTodayAppointments, getTomorrowAppointments, getWeekAppointments, getTwoWeeksAppointments } from '../services/database.js';
import { formatAppointmentList } from './appointment.js';
import { Markup } from 'telegraf';

export function setupMainMenu(bot, stage) {
  // Обработка кнопки "Главное меню"
  bot.action('main_menu', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText('🏠 Главное меню:', getMainMenu());
  });

  // Разворачивание подменю "Записи"
  bot.action('menu_appointments_expand', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText('📋 Записи:', getAppointmentsSubmenu());
  });

  // Разворачивание подменю "Финансы"
  bot.action('menu_finance_expand', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText('💰 Финансы:', getFinanceSubmenu());
  });

  // Разворачивание подменю "Экспорт"
  bot.action('menu_export_expand', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText('📤 Экспорт данных:', getExportSubmenu());
  });

  // Разворачивание подменю "Настройки"
  bot.action('menu_settings_expand', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.editMessageText('⚙️ Настройки:', getSettingsSubmenu());
  });

  // Записать нового клиента - запуск Wizard
  bot.action('create_appointment', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('appointmentWizard');
  });

  // Записи на сегодня
  bot.action('appointments_today', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      const appointments = await getTodayAppointments();
      
      if (appointments.length === 0) {
        await ctx.reply('📋 На сегодня записей нет.', getAppointmentsSubmenu());
      } else {
        const result = formatAppointmentList(appointments, 'сегодня');
        
        // Создаем клавиатуру с кнопками для каждой записи
        const buttons = [];
        result.appointments.forEach(apt => {
          buttons.push([
            Markup.button.callback(`✏️ ${apt.time} - ${apt.client_name}`, `edit_${apt.id}`)
          ]);
          if (!apt.is_completed) {
            buttons.push([
              Markup.button.callback(`✅ Завершено`, `complete_${apt.id}`),
              Markup.button.callback(`❌ Удалить`, `delete_${apt.id}`)
            ]);
          }
        });
        
        if (buttons.length > 0) {
          buttons.push([Markup.button.callback('◀️ Назад к записям', 'menu_appointments_expand')]);
          await ctx.reply(result.text, Markup.inlineKeyboard(buttons));
        } else {
          await ctx.reply(result.text, getAppointmentsSubmenu());
        }
      }
    } catch (error) {
      console.error('Ошибка при получении записей на сегодня:', error);
      await ctx.reply('❌ Произошла ошибка при получении записей.', getAppointmentsSubmenu());
    }
  });

  // Записи на завтра
  bot.action('appointments_tomorrow', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      const appointments = await getTomorrowAppointments();
      
      if (appointments.length === 0) {
        await ctx.reply('📋 На завтра записей нет.', getAppointmentsSubmenu());
      } else {
        const result = formatAppointmentList(appointments, 'завтра');
        
        // Создаем клавиатуру с кнопками для каждой записи
        const buttons = [];
        result.appointments.forEach(apt => {
          buttons.push([
            Markup.button.callback(`✏️ ${apt.time} - ${apt.client_name}`, `edit_${apt.id}`)
          ]);
          if (!apt.is_completed) {
            buttons.push([
              Markup.button.callback(`✅ Завершено`, `complete_${apt.id}`),
              Markup.button.callback(`❌ Удалить`, `delete_${apt.id}`)
            ]);
          }
        });
        
        if (buttons.length > 0) {
          buttons.push([Markup.button.callback('◀️ Назад к записям', 'menu_appointments_expand')]);
          await ctx.reply(result.text, Markup.inlineKeyboard(buttons));
        } else {
          await ctx.reply(result.text, getAppointmentsSubmenu());
        }
      }
    } catch (error) {
      console.error('Ошибка при получении записей на завтра:', error);
      await ctx.reply('❌ Произошла ошибка при получении записей.', getAppointmentsSubmenu());
    }
  });

  // Записи на неделю
  bot.action('appointments_week', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      const appointments = await getWeekAppointments();
      
      if (appointments.length === 0) {
        await ctx.reply('📋 На неделю записей нет.', getAppointmentsSubmenu());
      } else {
        const result = formatAppointmentList(appointments, 'неделю');
        
        // Создаем клавиатуру с кнопками для каждой записи
        const buttons = [];
        result.appointments.forEach(apt => {
          buttons.push([
            Markup.button.callback(`✏️ ${apt.time} - ${apt.client_name}`, `edit_${apt.id}`)
          ]);
          if (!apt.is_completed) {
            buttons.push([
              Markup.button.callback(`✅ Завершено`, `complete_${apt.id}`),
              Markup.button.callback(`❌ Удалить`, `delete_${apt.id}`)
            ]);
          }
        });
        
        if (buttons.length > 0) {
          buttons.push([Markup.button.callback('◀️ Назад к записям', 'menu_appointments_expand')]);
          await ctx.reply(result.text, Markup.inlineKeyboard(buttons));
        } else {
          await ctx.reply(result.text, getAppointmentsSubmenu());
        }
      }
    } catch (error) {
      console.error('Ошибка при получении записей на неделю:', error);
      await ctx.reply('❌ Произошла ошибка при получении записей.', getAppointmentsSubmenu());
    }
  });

  // Записи на две недели
  bot.action('appointments_two_weeks', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      const appointments = await getTwoWeeksAppointments();
      
      if (appointments.length === 0) {
        await ctx.reply('📋 На две недели записей нет.', getAppointmentsSubmenu());
      } else {
        const result = formatAppointmentList(appointments, 'две недели');
        
        // Создаем клавиатуру с кнопками для каждой записи
        const buttons = [];
        result.appointments.forEach(apt => {
          buttons.push([
            Markup.button.callback(`✏️ ${apt.time} - ${apt.client_name}`, `edit_${apt.id}`)
          ]);
          if (!apt.is_completed) {
            buttons.push([
              Markup.button.callback(`✅ Завершено`, `complete_${apt.id}`),
              Markup.button.callback(`❌ Удалить`, `delete_${apt.id}`)
            ]);
          }
        });
        
        if (buttons.length > 0) {
          buttons.push([Markup.button.callback('◀️ Назад к записям', 'menu_appointments_expand')]);
          await ctx.reply(result.text, Markup.inlineKeyboard(buttons));
        } else {
          await ctx.reply(result.text, getAppointmentsSubmenu());
        }
      }
    } catch (error) {
      console.error('Ошибка при получении записей на две недели:', error);
      await ctx.reply('❌ Произошла ошибка при получении записей.', getAppointmentsSubmenu());
    }
  });

  // Рассчитать прибыль
  bot.action('calculate_profit', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('profitCalculation');
  });

  // Статистика за месяц
  bot.action('monthly_stats', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('monthlyStats');
  });

  // Экспорт в Excel
  bot.action('export_excel', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('exportWizard');
  });

  // Настройки напоминаний
  bot.action('reminder_settings', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.scene.enter('reminderSettings');
  });
}

