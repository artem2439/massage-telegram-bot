import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;

export function getDatabase() {
  if (!db) {
    const dbPath = path.join(__dirname, '..', 'database.db');
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
      } else {
        console.log('Подключено к базе данных SQLite');
      }
    });
  }
  return db;
}

export function initDatabase() {
  const database = getDatabase();
  
  return new Promise((resolve, reject) => {
    database.serialize(() => {
      database.run(`
        CREATE TABLE IF NOT EXISTS appointments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          client_name TEXT NOT NULL,
          client_phone TEXT NOT NULL,
          service_type TEXT NOT NULL,
          price INTEGER NOT NULL,
          date TEXT NOT NULL,
          time TEXT NOT NULL,
          is_completed BOOLEAN DEFAULT 0,
          chat_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Таблица appointments создана или уже существует');
          // Добавляем колонку chat_id если её нет (для существующих БД)
          database.run(`
            ALTER TABLE appointments ADD COLUMN chat_id INTEGER
          `, (err) => {
            // Игнорируем ошибку если колонка уже существует
            if (err && !err.message.includes('duplicate column name')) {
              console.warn('Предупреждение при добавлении колонки chat_id:', err.message);
            }
          });
          resolve();
        }
      });

      // Таблица для настроек напоминаний
      database.run(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Таблица settings создана или уже существует');
          // Устанавливаем значение по умолчанию для интервала напоминаний
          database.run(`
            INSERT OR IGNORE INTO settings (key, value) 
            VALUES ('reminder_hours_before', '4')
          `);
          resolve();
        }
      });
    });
  });
}

