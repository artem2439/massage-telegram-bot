import schedule from 'node-schedule';
import { getTodayAppointments, getSetting } from './database.js';
import { config } from '../config.js';

let botInstance = null;
const scheduledReminders = new Map();

// Установка напоминания для конкретной записи
export function scheduleReminder(appointment, bot) {
  if (!botInstance) {
    botInstance = bot;
  }

  const appointmentDate = new Date(`${appointment.date}T${appointment.time}:00`);
  const reminderTime = new Date(appointmentDate);
  
  // Получаем интервал напоминания из настроек или используем значение по умолчанию
  getSetting('reminder_hours_before').then(hours => {
    const hoursBefore = hours ? parseInt(hours) : config.reminderHoursBefore;
    reminderTime.setHours(reminderTime.getHours() - hoursBefore);
    
    // Проверяем, что напоминание не в прошлом
    if (reminderTime < new Date()) {
      console.log(`Напоминание для записи ${appointment.id} пропущено (время уже прошло)`);
      return;
    }
    
    const reminderId = `reminder_${appointment.id}_${appointmentDate.getTime()}`;
    
    // Отменяем предыдущее напоминание для этой записи, если есть
    if (scheduledReminders.has(appointment.id)) {
      const oldJob = scheduledReminders.get(appointment.id);
      oldJob.cancel();
    }
    
    const job = schedule.scheduleJob(reminderTime, () => {
      sendReminder(appointment, hoursBefore);
      scheduledReminders.delete(appointment.id);
    });
    
    scheduledReminders.set(appointment.id, job);
    console.log(`Напоминание установлено для записи ${appointment.id} на ${reminderTime.toLocaleString()}`);
  });
}

// Отправка напоминания
async function sendReminder(appointment, hoursBefore) {
  if (!botInstance) {
    console.error('Бот не инициализирован для отправки напоминаний');
    return;
  }
  
  try {
    const message = `⏰ Напоминание! Через ${hoursBefore} ${hoursBefore === 1 ? 'час' : hoursBefore < 5 ? 'часа' : 'часов'} (в ${appointment.time}) сеанс у ${appointment.client_name}.\n💆 ${appointment.service_type}.\n📞 Телефон: ${appointment.client_phone}`;
    
    // Отправляем напоминание в чат, где была создана запись
    const chatId = appointment.chat_id || process.env.ADMIN_CHAT_ID;
    
    if (chatId) {
      await botInstance.telegram.sendMessage(chatId, message);
      console.log(`Напоминание отправлено в чат ${chatId} для записи ${appointment.id}`);
    } else {
      // Если chat_id не указан, логируем напоминание
      console.log('Напоминание (chat_id не найден):', message);
    }
  } catch (error) {
    console.error('Ошибка при отправке напоминания:', error);
  }
}

// Ежедневная проверка записей на сегодня
export function setupDailyCheck(bot) {
  if (!botInstance) {
    botInstance = bot;
  }
  
  // Запускаем проверку каждый день в 04:00
  schedule.scheduleJob('0 4 * * *', async () => {
    console.log('Проверка записей на сегодня для установки напоминаний...');
    
    try {
      const appointments = await getTodayAppointments();
      
      for (const appointment of appointments) {
        // Устанавливаем напоминание только для незавершенных записей
        if (!appointment.is_completed) {
          scheduleReminder(appointment, bot);
        }
      }
      
      console.log(`Обработано ${appointments.length} записей на сегодня`);
    } catch (error) {
      console.error('Ошибка при проверке записей:', error);
    }
  });
  
  // Также запускаем проверку сразу при старте бота
  checkTodayAppointments(bot);
}

// Проверка записей на сегодня (для немедленного запуска)
async function checkTodayAppointments(bot) {
  try {
    const appointments = await getTodayAppointments();
    
    for (const appointment of appointments) {
      if (!appointment.is_completed) {
        scheduleReminder(appointment, bot);
      }
    }
  } catch (error) {
    console.error('Ошибка при проверке записей на сегодня:', error);
  }
}

// Отмена всех напоминаний
export function cancelAllReminders() {
  scheduledReminders.forEach((job, appointmentId) => {
    job.cancel();
  });
  scheduledReminders.clear();
  console.log('Все напоминания отменены');
}

