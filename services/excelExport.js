import XLSX from 'xlsx';
import { getAppointmentsByPeriod } from './database.js';
import { formatDateForUser, getTodayISO, getYesterdayISO, getMonthRange, parseUserDate } from '../utils/dateUtils.js';

export async function generateExcel(appointments, startDate, endDate) {
  // Подготовка данных для Excel
  const data = appointments.map(apt => ({
    'Дата': formatDateForUser(apt.date),
    'Время': apt.time,
    'Имя клиента': apt.client_name,
    'Телефон': apt.client_phone,
    'Услуга': apt.service_type,
    'Стоимость': apt.price,
    'Статус': apt.is_completed ? 'Выполнен' : 'Не выполнен'
  }));

  // Создание рабочей книги
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Записи');

  // Настройка ширины колонок
  const colWidths = [
    { wch: 12 }, // Дата
    { wch: 8 },  // Время
    { wch: 20 }, // Имя клиента
    { wch: 15 }, // Телефон
    { wch: 15 }, // Услуга
    { wch: 12 }, // Стоимость
    { wch: 15 }  // Статус
  ];
  worksheet['!cols'] = colWidths;

  // Генерация буфера
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  // Имя файла
  const fileName = `appointments_${startDate}_to_${endDate}.xlsx`;
  
  return { buffer, fileName };
}

