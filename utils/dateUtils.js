// Конвертация ISO даты (YYYY-MM-DD) в формат ДД.ММ.ГГГГ
export function formatDateForUser(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

// Конвертация ДД.ММ.ГГГГ в ISO формат (YYYY-MM-DD)
export function parseUserDate(userDate) {
  if (!userDate) return null;
  
  // Пробуем разные форматы
  const formats = [
    /^(\d{2})\.(\d{2})\.(\d{4})$/,  // ДД.ММ.ГГГГ
    /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/,  // Д.М.ГГГГ или ДД.М.ГГГГ
  ];
  
  for (const format of formats) {
    const match = userDate.match(format);
    if (match) {
      const [, day, month, year] = match;
      const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      
      // Проверка валидности даты
      const date = new Date(isoDate);
      if (date.toISOString().split('T')[0] === isoDate) {
        return isoDate;
      }
    }
  }
  
  return null;
}

// Получить сегодняшнюю дату в ISO формате
export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

// Получить завтрашнюю дату в ISO формате
export function getTomorrowISO() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

// Получить вчерашнюю дату в ISO формате
export function getYesterdayISO() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

// Получить первый и последний день месяца
export function getMonthRange(month, year) {
  const firstDay = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).toISOString().split('T')[0];
  return { startDate: firstDay, endDate: lastDay };
}

// Проверка, что дата не в прошлом
export function isDateInPast(dateISO) {
  const today = getTodayISO();
  return dateISO < today;
}

// Валидация времени (ЧЧ:ММ)
export function isValidTime(time) {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

// Форматирование времени для отображения
export function formatTime(time) {
  if (!time) return '';
  return time;
}

// Получить дату через N дней от сегодня
export function getDateInDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

// Получить диапазон дат на неделю (от сегодня)
export function getWeekRange() {
  const startDate = getTodayISO();
  const endDate = getDateInDays(7);
  return { startDate, endDate };
}

// Получить диапазон дат на две недели (от сегодня)
export function getTwoWeeksRange() {
  const startDate = getTodayISO();
  const endDate = getDateInDays(14);
  return { startDate, endDate };
}

