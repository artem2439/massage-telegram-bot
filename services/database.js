import { getDatabase } from '../database/db.js';

const db = getDatabase();

// Промис-обертки для работы с БД
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Добавление новой записи
export async function addAppointment(data) {
  const { clientName, clientPhone, serviceType, price, date, time, chatId } = data;
  const sql = `
    INSERT INTO appointments (client_name, client_phone, service_type, price, date, time, chat_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const result = await run(sql, [clientName, clientPhone, serviceType, price, date, time, chatId || null]);
  return result.lastID;
}

// Получить записи на сегодня
export async function getTodayAppointments() {
  const today = new Date().toISOString().split('T')[0];
  const sql = `
    SELECT * FROM appointments 
    WHERE date = ? 
    ORDER BY time ASC
  `;
  return await all(sql, [today]);
}

// Получить записи на завтра
export async function getTomorrowAppointments() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const sql = `
    SELECT * FROM appointments 
    WHERE date = ? 
    ORDER BY time ASC
  `;
  return await all(sql, [tomorrowStr]);
}

// Получить записи на неделю
export async function getWeekAppointments() {
  const today = new Date().toISOString().split('T')[0];
  const weekLater = new Date();
  weekLater.setDate(weekLater.getDate() + 7);
  const weekLaterStr = weekLater.toISOString().split('T')[0];
  const sql = `
    SELECT * FROM appointments 
    WHERE date >= ? AND date <= ?
    ORDER BY date ASC, time ASC
  `;
  return await all(sql, [today, weekLaterStr]);
}

// Получить записи на две недели
export async function getTwoWeeksAppointments() {
  const today = new Date().toISOString().split('T')[0];
  const twoWeeksLater = new Date();
  twoWeeksLater.setDate(twoWeeksLater.getDate() + 14);
  const twoWeeksLaterStr = twoWeeksLater.toISOString().split('T')[0];
  const sql = `
    SELECT * FROM appointments 
    WHERE date >= ? AND date <= ?
    ORDER BY date ASC, time ASC
  `;
  return await all(sql, [today, twoWeeksLaterStr]);
}

// Получить записи за период
export async function getAppointmentsByPeriod(startDate, endDate) {
  const sql = `
    SELECT * FROM appointments 
    WHERE date >= ? AND date <= ?
    ORDER BY date ASC, time ASC
  `;
  return await all(sql, [startDate, endDate]);
}

// Обновить статус записи
export async function updateAppointmentStatus(id, isCompleted) {
  const sql = `
    UPDATE appointments 
    SET is_completed = ? 
    WHERE id = ?
  `;
  return await run(sql, [isCompleted ? 1 : 0, id]);
}

// Обновить запись
export async function updateAppointment(id, data) {
  const { clientName, clientPhone, serviceType, price, date, time } = data;
  const sql = `
    UPDATE appointments 
    SET client_name = ?, 
        client_phone = ?, 
        service_type = ?, 
        price = ?, 
        date = ?, 
        time = ?
    WHERE id = ?
  `;
  return await run(sql, [clientName, clientPhone, serviceType, price, date, time, id]);
}

// Удалить запись
export async function deleteAppointment(id) {
  const sql = `DELETE FROM appointments WHERE id = ?`;
  return await run(sql, [id]);
}

// Получить запись по ID
export async function getAppointmentById(id) {
  const sql = `SELECT * FROM appointments WHERE id = ?`;
  return await get(sql, [id]);
}

// Статистика за месяц
export async function getMonthlyStats(month, year) {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
  
  // Общая выручка и количество завершенных сеансов
  const statsSql = `
    SELECT 
      SUM(price) as total_revenue,
      COUNT(*) as total_sessions,
      SUM(CASE WHEN is_completed = 1 THEN price ELSE 0 END) as completed_revenue,
      COUNT(CASE WHEN is_completed = 1 THEN 1 END) as completed_sessions
    FROM appointments
    WHERE date >= ? AND date <= ?
  `;
  const stats = await get(statsSql, [startDate, endDate]);
  
  // Самый популярный тип массажа
  const popularServiceSql = `
    SELECT service_type, COUNT(*) as count
    FROM appointments
    WHERE date >= ? AND date <= ?
    GROUP BY service_type
    ORDER BY count DESC
    LIMIT 1
  `;
  const popularService = await get(popularServiceSql, [startDate, endDate]);
  
  // Статистика по дням
  const dailyStatsSql = `
    SELECT 
      date,
      COUNT(*) as sessions_count,
      SUM(CASE WHEN is_completed = 1 THEN price ELSE 0 END) as daily_revenue
    FROM appointments
    WHERE date >= ? AND date <= ?
    GROUP BY date
    ORDER BY date ASC
  `;
  const dailyStats = await all(dailyStatsSql, [startDate, endDate]);
  
  return {
    totalRevenue: stats.completed_revenue || 0,
    totalSessions: stats.total_sessions || 0,
    completedSessions: stats.completed_sessions || 0,
    averageCheck: stats.completed_sessions > 0 
      ? Math.round((stats.completed_revenue || 0) / stats.completed_sessions) 
      : 0,
    popularServiceType: popularService?.service_type || 'Нет данных',
    dailyStats: dailyStats
  };
}

// Расчет прибыли за период
export async function calculateProfit(startDate, endDate) {
  const sql = `
    SELECT 
      SUM(price) as total_profit,
      COUNT(*) as sessions_count
    FROM appointments
    WHERE date >= ? AND date <= ? AND is_completed = 1
  `;
  const result = await get(sql, [startDate, endDate]);
  return {
    profit: result.total_profit || 0,
    sessionsCount: result.sessions_count || 0
  };
}

// Поиск клиента по имени
export async function searchClientByName(name) {
  const sql = `
    SELECT * FROM appointments 
    WHERE client_name LIKE ? 
    ORDER BY date DESC, time DESC
    LIMIT 20
  `;
  return await all(sql, [`%${name}%`]);
}

// Получить настройку
export async function getSetting(key) {
  const sql = `SELECT value FROM settings WHERE key = ?`;
  const result = await get(sql, [key]);
  return result?.value;
}

// Установить настройку
export async function setSetting(key, value) {
  const sql = `
    INSERT OR REPLACE INTO settings (key, value) 
    VALUES (?, ?)
  `;
  return await run(sql, [key, value]);
}

