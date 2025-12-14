import { Scenes } from 'telegraf';
import { getServiceTypes, getConfirmationButtons, getAppointmentActions, getBackToMenuButton, getEditFieldButtons, getAppointmentsSubmenu } from '../keyboards.js';
import { addAppointment, getAppointmentById, updateAppointment } from '../services/database.js';
import { formatDateForUser, parseUserDate, isDateInPast, isValidTime } from '../utils/dateUtils.js';

// Форматирование списка записей
export function formatAppointmentList(appointments, period = '') {
  if (appointments.length === 0) {
    return { text: `📋 Записей ${period ? `на ${period}` : ''} нет.`, appointments: [] };
  }

  // Группировка по датам для периодов больше одного дня
  const groupByDate = period.includes('неделю') || period.includes('две недели');
  
  let message = `📋 Записи ${period ? `на ${period}` : ''}:\n\n`;
  
  if (groupByDate) {
    // Группируем по датам
    const groupedByDate = {};
    appointments.forEach(apt => {
      if (!groupedByDate[apt.date]) {
        groupedByDate[apt.date] = [];
      }
      groupedByDate[apt.date].push(apt);
    });
    
    // Сортируем даты
    const sortedDates = Object.keys(groupedByDate).sort();
    
    sortedDates.forEach((date, dateIndex) => {
      const dateFormatted = formatDateForUser(date);
      message += `📅 ${dateFormatted}:\n`;
      
      groupedByDate[date].forEach((apt, index) => {
        const status = apt.is_completed ? '✅' : '⏳';
        message += `   ${status} ${apt.time} - ${apt.client_name}\n`;
        message += `      📞 ${apt.client_phone}\n`;
        message += `      💆 ${apt.service_type} - ${apt.price}₽\n`;
      });
      message += '\n';
    });
  } else {
    // Обычный формат для одного дня
    appointments.forEach((apt, index) => {
      const date = formatDateForUser(apt.date);
      const status = apt.is_completed ? '✅' : '⏳';
      message += `${index + 1}. ${status} ${apt.time} - ${apt.client_name}\n`;
      message += `   📞 ${apt.client_phone}\n`;
      message += `   💆 ${apt.service_type} - ${apt.price}₽\n`;
      message += `   📅 ${date}\n\n`;
    });
  }

  return { text: message, appointments };
}

// Wizard для записи клиента
const appointmentWizard = new Scenes.WizardScene(
  'appointmentWizard',
  // Шаг 1: Имя клиента
  async (ctx) => {
    await ctx.reply('👤 Введите имя клиента:');
    return ctx.wizard.next();
  },
  
  // Шаг 2: Телефон
  async (ctx) => {
    if (!ctx.message || !ctx.message.text) {
      await ctx.reply('❌ Пожалуйста, введите имя клиента текстом.');
      return;
    }
    ctx.wizard.state.clientName = ctx.message.text.trim();
    await ctx.reply('📞 Введите номер телефона клиента (или отправьте контакт):');
    return ctx.wizard.next();
  },
  
  // Шаг 3: Тип массажа
  async (ctx) => {
    // Обработка контакта или текста
    if (ctx.message?.contact) {
      ctx.wizard.state.clientPhone = ctx.message.contact.phone_number;
    } else if (ctx.message?.text) {
      ctx.wizard.state.clientPhone = ctx.message.text.trim();
    } else {
      await ctx.reply('❌ Пожалуйста, введите номер телефона или отправьте контакт.');
      return;
    }
    
    await ctx.reply('💆 Выберите тип массажа:', getServiceTypes());
    return ctx.wizard.next();
  },
  
  // Шаг 4: Тип услуги и стоимость
  async (ctx) => {
    // Обработка выбора типа услуги
    if (ctx.callbackQuery) {
      const data = ctx.callbackQuery.data;
      if (data.startsWith('service_')) {
        const serviceType = data.replace('service_', '');
        await ctx.answerCbQuery();
        if (serviceType === 'other') {
          await ctx.reply('💆 Введите тип массажа вручную:');
          ctx.wizard.state.waitingForCustomService = true;
          return;
        } else {
          ctx.wizard.state.serviceType = serviceType;
          await ctx.reply(`💆 Выбран тип: ${serviceType}\n💰 Введите стоимость услуги (в рублях):`);
          return ctx.wizard.next();
        }
      }
    }
    
    // Обработка ручного ввода типа услуги
    if (ctx.wizard.state.waitingForCustomService && ctx.message?.text) {
      ctx.wizard.state.serviceType = ctx.message.text.trim();
      ctx.wizard.state.waitingForCustomService = false;
      await ctx.reply(`💆 Тип массажа: ${ctx.wizard.state.serviceType}\n💰 Введите стоимость услуги (в рублях):`);
      return ctx.wizard.next();
    }
    
    if (!ctx.wizard.state.serviceType) {
      await ctx.reply('❌ Пожалуйста, выберите тип массажа.');
      return;
    }
  },
  
  // Шаг 5: Стоимость (если тип уже выбран)
  async (ctx) => {
    // Обработка стоимости
    if (ctx.message?.text) {
      const price = parseInt(ctx.message.text.trim());
      if (isNaN(price) || price <= 0) {
        await ctx.reply('❌ Пожалуйста, введите корректную стоимость (положительное число).');
        return;
      }
      ctx.wizard.state.price = price;
      await ctx.reply('📅 Введите дату сеанса в формате ДД.ММ.ГГГГ (например, 25.12.2024):');
      return ctx.wizard.next();
    } else {
      await ctx.reply('❌ Пожалуйста, введите стоимость услуги.');
      return;
    }
  },
  
  // Шаг 6: Дата
  async (ctx) => {
    if (!ctx.message?.text) {
      await ctx.reply('❌ Пожалуйста, введите дату.');
      return;
    }
    
    const userDate = ctx.message.text.trim();
    const isoDate = parseUserDate(userDate);
    
    if (!isoDate) {
      await ctx.reply('❌ Неверный формат даты. Используйте формат ДД.ММ.ГГГГ (например, 25.12.2024).');
      return;
    }
    
    if (isDateInPast(isoDate)) {
      await ctx.reply('❌ Нельзя записывать на прошедшую дату. Введите будущую дату.');
      return;
    }
    
    ctx.wizard.state.date = isoDate;
    await ctx.reply('🕐 Введите время сеанса в формате ЧЧ:ММ (например, 15:00):');
    return ctx.wizard.next();
  },
  
  // Шаг 7: Время
  async (ctx) => {
    if (!ctx.message?.text) {
      await ctx.reply('❌ Пожалуйста, введите время.');
      return;
    }
    
    const time = ctx.message.text.trim();
    if (!isValidTime(time)) {
      await ctx.reply('❌ Неверный формат времени. Используйте формат ЧЧ:ММ (например, 15:00).');
      return;
    }
    
    ctx.wizard.state.time = time;
    
    // Формируем сводку
    const summary = `
📋 Подтвердите запись:

👤 Клиент: ${ctx.wizard.state.clientName}
📞 Телефон: ${ctx.wizard.state.clientPhone}
💆 Услуга: ${ctx.wizard.state.serviceType}
💰 Стоимость: ${ctx.wizard.state.price}₽
📅 Дата: ${formatDateForUser(ctx.wizard.state.date)}
🕐 Время: ${ctx.wizard.state.time}
    `;
    
    await ctx.reply(summary, getConfirmationButtons());
    return ctx.wizard.next();
  },
  
  // Шаг 9: Сохранение
  async (ctx) => {
    if (ctx.callbackQuery?.data === 'confirm_save') {
      await ctx.answerCbQuery();
      try {
        const appointmentId = await addAppointment({
          clientName: ctx.wizard.state.clientName,
          clientPhone: ctx.wizard.state.clientPhone,
          serviceType: ctx.wizard.state.serviceType,
          price: ctx.wizard.state.price,
          date: ctx.wizard.state.date,
          time: ctx.wizard.state.time,
          chatId: ctx.from.id
        });
        
        await ctx.reply('✅ Запись успешно сохранена!', getBackToMenuButton());
        await ctx.scene.leave();
      } catch (error) {
        console.error('Ошибка при сохранении записи:', error);
        await ctx.reply('❌ Произошла ошибка при сохранении записи.', getBackToMenuButton());
        await ctx.scene.leave();
      }
    } else if (ctx.callbackQuery?.data === 'cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('❌ Запись отменена.', getBackToMenuButton());
      await ctx.scene.leave();
    } else {
      await ctx.reply('Пожалуйста, подтвердите или отмените запись.');
    }
  }
);

// Wizard для редактирования записи
const editAppointmentWizard = new Scenes.WizardScene(
  'editAppointmentWizard',
  // Шаг 1: Загрузка записи и выбор поля
  async (ctx) => {
    const appointmentId = ctx.scene.state?.appointmentId;
    try {
      const appointment = await getAppointmentById(appointmentId);
      if (!appointment) {
        await ctx.reply('❌ Запись не найдена.', getBackToMenuButton());
        return await ctx.scene.leave();
      }
      
      ctx.wizard.state.appointment = appointment;
      
      const message = `
✏️ Редактирование записи:

👤 Клиент: ${appointment.client_name}
📞 Телефон: ${appointment.client_phone}
💆 Услуга: ${appointment.service_type}
💰 Стоимость: ${appointment.price}₽
📅 Дата: ${formatDateForUser(appointment.date)}
🕐 Время: ${appointment.time}

Выберите поле для редактирования:
      `;
      
      await ctx.reply(message, getEditFieldButtons());
      return ctx.wizard.next();
    } catch (error) {
      console.error('Ошибка при загрузке записи:', error);
      await ctx.reply('❌ Произошла ошибка при загрузке записи.', getBackToMenuButton());
      return await ctx.scene.leave();
    }
  },
  
  // Шаг 2: Обработка выбора поля и ввода нового значения
  async (ctx) => {
    const appointment = ctx.wizard.state.appointment;
    
    // Обработка выбора поля
    if (ctx.callbackQuery) {
      const data = ctx.callbackQuery.data;
      await ctx.answerCbQuery();
      
      if (data === 'cancel_edit') {
        await ctx.reply('❌ Редактирование отменено.', getBackToMenuButton());
        return await ctx.scene.leave();
      }
      
      if (data === 'edit_field_name') {
        ctx.wizard.state.editingField = 'name';
        await ctx.reply(`Текущее имя: ${appointment.client_name}\n\nВведите новое имя клиента:`);
        return ctx.wizard.next();
      }
      
      if (data === 'edit_field_phone') {
        ctx.wizard.state.editingField = 'phone';
        await ctx.reply(`Текущий телефон: ${appointment.client_phone}\n\nВведите новый номер телефона:`);
        return ctx.wizard.next();
      }
      
      if (data === 'edit_field_service') {
        ctx.wizard.state.editingField = 'service';
        await ctx.reply(`Текущая услуга: ${appointment.service_type}\n\nВыберите новый тип массажа:`, getServiceTypes());
        return ctx.wizard.next();
      }
      
      if (data === 'edit_field_price') {
        ctx.wizard.state.editingField = 'price';
        await ctx.reply(`Текущая стоимость: ${appointment.price}₽\n\nВведите новую стоимость (в рублях):`);
        return ctx.wizard.next();
      }
      
      if (data === 'edit_field_date') {
        ctx.wizard.state.editingField = 'date';
        await ctx.reply(`Текущая дата: ${formatDateForUser(appointment.date)}\n\nВведите новую дату в формате ДД.ММ.ГГГГ:`);
        return ctx.wizard.next();
      }
      
      if (data === 'edit_field_time') {
        ctx.wizard.state.editingField = 'time';
        await ctx.reply(`Текущее время: ${appointment.time}\n\nВведите новое время в формате ЧЧ:ММ:`);
        return ctx.wizard.next();
      }
    }
    
    // Обработка ввода нового значения
    if (ctx.message?.text) {
      const field = ctx.wizard.state.editingField;
      const value = ctx.message.text.trim();
      
      if (field === 'name') {
        ctx.wizard.state.newValue = value;
        await saveEdit(ctx);
        return await ctx.scene.leave();
      }
      
      if (field === 'phone') {
        ctx.wizard.state.newValue = value;
        await saveEdit(ctx);
        return await ctx.scene.leave();
      }
      
      if (field === 'price') {
        const price = parseInt(value);
        if (isNaN(price) || price <= 0) {
          await ctx.reply('❌ Пожалуйста, введите корректную стоимость (положительное число).');
          return;
        }
        ctx.wizard.state.newValue = price;
        await saveEdit(ctx);
        return await ctx.scene.leave();
      }
      
      if (field === 'date') {
        const isoDate = parseUserDate(value);
        if (!isoDate) {
          await ctx.reply('❌ Неверный формат даты. Используйте формат ДД.ММ.ГГГГ.');
          return;
        }
        if (isDateInPast(isoDate)) {
          await ctx.reply('❌ Нельзя записывать на прошедшую дату.');
          return;
        }
        ctx.wizard.state.newValue = isoDate;
        await saveEdit(ctx);
        return await ctx.scene.leave();
      }
      
      if (field === 'time') {
        if (!isValidTime(value)) {
          await ctx.reply('❌ Неверный формат времени. Используйте формат ЧЧ:ММ.');
          return;
        }
        ctx.wizard.state.newValue = value;
        await saveEdit(ctx);
        return await ctx.scene.leave();
      }
    }
    
    // Обработка выбора типа услуги
    if (ctx.callbackQuery && ctx.wizard.state.editingField === 'service') {
      const data = ctx.callbackQuery.data;
      if (data.startsWith('service_')) {
        const serviceType = data.replace('service_', '');
        await ctx.answerCbQuery();
        if (serviceType === 'other') {
          await ctx.reply('💆 Введите тип массажа вручную:');
          ctx.wizard.state.waitingForCustomService = true;
          return;
        } else {
          ctx.wizard.state.newValue = serviceType;
          await saveEdit(ctx);
          return await ctx.scene.leave();
        }
      }
    }
    
    // Обработка ручного ввода типа услуги
    if (ctx.wizard.state.waitingForCustomService && ctx.message?.text) {
      ctx.wizard.state.newValue = ctx.message.text.trim();
      ctx.wizard.state.waitingForCustomService = false;
      await saveEdit(ctx);
      return await ctx.scene.leave();
    }
  }
);

// Функция сохранения изменений
async function saveEdit(ctx) {
  const appointment = ctx.wizard.state.appointment;
  const field = ctx.wizard.state.editingField;
  const newValue = ctx.wizard.state.newValue;
  
  const updateData = {
    clientName: appointment.client_name,
    clientPhone: appointment.client_phone,
    serviceType: appointment.service_type,
    price: appointment.price,
    date: appointment.date,
    time: appointment.time
  };
  
  // Обновляем нужное поле
  if (field === 'name') updateData.clientName = newValue;
  else if (field === 'phone') updateData.clientPhone = newValue;
  else if (field === 'service') updateData.serviceType = newValue;
  else if (field === 'price') updateData.price = newValue;
  else if (field === 'date') updateData.date = newValue;
  else if (field === 'time') updateData.time = newValue;
  
  try {
    await updateAppointment(appointment.id, updateData);
    
    // Обновляем напоминание, если изменились дата или время
    if (field === 'date' || field === 'time') {
      const { scheduleReminder } = await import('../services/reminder.js');
      const updatedAppointment = await getAppointmentById(appointment.id);
      // Получаем bot instance из глобального контекста или передаем через state
      // Для простоты просто логируем - напоминание обновится при следующей проверке
      console.log(`Напоминание для записи ${appointment.id} будет обновлено при следующей проверке`);
    }
    
    const fieldNames = {
      name: 'Имя клиента',
      phone: 'Телефон',
      service: 'Услуга',
      price: 'Стоимость',
      date: 'Дата',
      time: 'Время'
    };
    
    await ctx.reply(`✅ ${fieldNames[field]} успешно обновлено!`, getAppointmentsSubmenu());
  } catch (error) {
    console.error('Ошибка при сохранении изменений:', error);
    await ctx.reply('❌ Произошла ошибка при сохранении изменений.', getBackToMenuButton());
  }
}

// Обработка действий с записями
export function setupAppointmentActions(bot) {
  // Редактировать запись
  bot.action(/^edit_(\d+)$/, async (ctx) => {
    const appointmentId = parseInt(ctx.match[1]);
    await ctx.answerCbQuery();
    ctx.scene.enter('editAppointmentWizard', { appointmentId });
  });

  // Завершить запись
  bot.action(/^complete_(\d+)$/, async (ctx) => {
    const appointmentId = parseInt(ctx.match[1]);
    await ctx.answerCbQuery();
    try {
      const { updateAppointmentStatus } = await import('../services/database.js');
      await updateAppointmentStatus(appointmentId, true);
      await ctx.reply('✅ Запись отмечена как завершенная!', getAppointmentsSubmenu());
    } catch (error) {
      console.error('Ошибка при обновлении статуса:', error);
      await ctx.reply('❌ Произошла ошибка.', getAppointmentsSubmenu());
    }
  });

  // Удалить запись
  bot.action(/^delete_(\d+)$/, async (ctx) => {
    const appointmentId = parseInt(ctx.match[1]);
    await ctx.answerCbQuery();
    try {
      const { deleteAppointment } = await import('../services/database.js');
      await deleteAppointment(appointmentId);
      await ctx.reply('✅ Запись удалена!', getAppointmentsSubmenu());
    } catch (error) {
      console.error('Ошибка при удалении записи:', error);
      await ctx.reply('❌ Произошла ошибка.', getAppointmentsSubmenu());
    }
  });
}

export { appointmentWizard, editAppointmentWizard };

