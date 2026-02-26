## Cursor Cloud specific instructions

### Overview

This is a single-process Node.js Telegram bot ("Massage Organizer") built with Telegraf. It uses SQLite (embedded, no external DB server) and ES modules. See `README.md` for full feature list and project structure.

### Running the bot

- **Dev mode:** `npm run dev` (uses `node --watch` for auto-reload)
- **Production:** `npm start` (runs `node index.js`)
- Requires a valid `BOT_TOKEN` in `.env` (from Telegram @BotFather). Without it, `config.js` throws immediately.
- The `.env` file also accepts optional `REMINDER_HOURS_BEFORE` (default 4) and `ADMIN_CHAT_ID`.
- SQLite database file `database.db` is auto-created on first run — no migrations needed.

### Key gotchas

- The `sqlite3` npm package compiles a native addon. The VM has `python3`, `make`, and `g++` pre-installed, so `npm install` works out of the box.
- There is no linter, no test framework, and no build step configured in this project. The only validation available is running the app itself and testing database operations via Node.js scripts.
- All source files use ES module syntax (`import`/`export`). The `"type": "module"` field is set in `package.json`.
- The bot uses Telegram long-polling (`bot.launch()`), so it needs outbound HTTPS access to `api.telegram.org`.
