import { Markup } from 'telegraf';

// Главное меню (свернутое)
export function getMainMenu(collapsed = true) {
  if (collapsed) {
    return Markup.inlineKeyboard([
      [Markup.button.callback('📝 Записать нового клиента', 'create_appointment')],
      [Markup.button.callback('📋 Записи ▶️', 'menu_appointments_expand')],
      [Markup.button.callback('💰 Финансы ▶️', 'menu_finance_expand')],
      [Markup.button.callback('📤 Экспорт ▶️', 'menu_export_expand')],
      [Markup.button.callback('⚙️ Настройки ▶️', 'menu_settings_expand')]
    ]);
  } else {
    // Развернутое меню (если нужно)
    return Markup.inlineKeyboard([
      [Markup.button.callback('📝 Записать нового клиента', 'create_appointment')],
      [Markup.button.callback('📋 Записи ▼', 'menu_appointments_collapse')],
      [
        Markup.button.callback('📋 Сегодня', 'appointments_today'),
        Markup.button.callback('📋 Завтра', 'appointments_tomorrow')
      ],
      [Markup.button.callback('💰 Финансы ▼', 'menu_finance_collapse')],
      [
        Markup.button.callback('💰 Прибыль', 'calculate_profit'),
        Markup.button.callback('📊 Статистика', 'monthly_stats')
      ],
      [Markup.button.callback('📤 Экспорт ▼', 'menu_export_collapse')],
      [Markup.button.callback('📤 Excel', 'export_excel')],
      [Markup.button.callback('⚙️ Настройки ▼', 'menu_settings_collapse')],
      [Markup.button.callback('⚙️ Напоминания', 'reminder_settings')]
    ]);
  }
}

// Подменю "Записи"
export function getAppointmentsSubmenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📋 Записи на сегодня', 'appointments_today')],
    [Markup.button.callback('📋 Записи на завтра', 'appointments_tomorrow')],
    [Markup.button.callback('📅 Записи на неделю', 'appointments_week')],
    [Markup.button.callback('📆 Записи на две недели', 'appointments_two_weeks')],
    [Markup.button.callback('◀️ Назад', 'main_menu')]
  ]);
}

// Подменю "Финансы"
export function getFinanceSubmenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('💰 Рассчитать прибыль', 'calculate_profit')],
    [Markup.button.callback('📊 Статистика за месяц', 'monthly_stats')],
    [Markup.button.callback('◀️ Назад', 'main_menu')]
  ]);
}

// Подменю "Экспорт"
export function getExportSubmenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📤 Экспорт в Excel', 'export_excel')],
    [Markup.button.callback('◀️ Назад', 'main_menu')]
  ]);
}

// Подменю "Настройки"
export function getSettingsSubmenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('⚙️ Настройки напоминаний', 'reminder_settings')],
    [Markup.button.callback('◀️ Назад', 'main_menu')]
  ]);
}

// Типы массажа
export function getServiceTypes() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('Общий', 'service_Общий'),
      Markup.button.callback('Спортивный', 'service_Спортивный')
    ],
    [
      Markup.button.callback('Лечебный', 'service_Лечебный'),
      Markup.button.callback('Релакс', 'service_Релакс')
    ],
    [Markup.button.callback('Другое', 'service_other')]
  ]);
}

// Кнопки выбора периода
export function getPeriodButtons() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('Сегодня', 'period_today'),
      Markup.button.callback('Вчера', 'period_yesterday')
    ],
    [
      Markup.button.callback('Этот месяц', 'period_this_month'),
      Markup.button.callback('Произвольный период', 'period_custom')
    ],
    [Markup.button.callback('❌ Отмена', 'cancel')]
  ]);
}

// Кнопки подтверждения
export function getConfirmationButtons() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('✅ Сохранить', 'confirm_save'),
      Markup.button.callback('❌ Отменить', 'cancel')
    ]
  ]);
}

// Действия с записью
export function getAppointmentActions(appointmentId) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('✏️ Редактировать', `edit_${appointmentId}`),
      Markup.button.callback('✅ Завершено', `complete_${appointmentId}`)
    ],
    [
      Markup.button.callback('❌ Отменить', `delete_${appointmentId}`)
    ]
  ]);
}

// Кнопки выбора поля для редактирования
export function getEditFieldButtons() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('👤 Имя', 'edit_field_name'),
      Markup.button.callback('📞 Телефон', 'edit_field_phone')
    ],
    [
      Markup.button.callback('💆 Услуга', 'edit_field_service'),
      Markup.button.callback('💰 Стоимость', 'edit_field_price')
    ],
    [
      Markup.button.callback('📅 Дата', 'edit_field_date'),
      Markup.button.callback('🕐 Время', 'edit_field_time')
    ],
    [
      Markup.button.callback('❌ Отмена', 'cancel_edit')
    ]
  ]);
}

// Кнопка "Назад в меню"
export function getBackToMenuButton() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('🏠 Главное меню', 'main_menu')]
  ]);
}

// Настройки интервала напоминаний
export function getReminderIntervalButtons() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('За 2 часа', 'reminder_2'),
      Markup.button.callback('За 4 часа', 'reminder_4')
    ],
    [
      Markup.button.callback('За 6 часов', 'reminder_6'),
      Markup.button.callback('За 24 часа', 'reminder_24')
    ],
    [Markup.button.callback('❌ Отмена', 'cancel')]
  ]);
}

