import dotenv from 'dotenv';

dotenv.config();

export const config = {
  botToken: process.env.BOT_TOKEN,
  reminderHoursBefore: parseInt(process.env.REMINDER_HOURS_BEFORE) || 4,
};

if (!config.botToken) {
  throw new Error('BOT_TOKEN не найден в переменных окружения!');
}

