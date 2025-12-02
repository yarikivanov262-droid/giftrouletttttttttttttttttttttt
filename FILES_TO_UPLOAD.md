# 📁 Файлы для загрузки на хостинг

## Обязательные файлы:

```
/
├── api/                          (ВСЯ ПАПКА)
│   ├── admin_add_prize.php
│   ├── admin_complete_withdrawal.php
│   ├── admin_get_withdrawals.php
│   ├── admin_login.php
│   ├── admin_stats.php
│   ├── complete_task.php
│   ├── create_user.php
│   ├── get_cases.php
│   ├── get_prizes.php
│   ├── get_rating.php
│   ├── get_tasks.php
│   ├── get_user.php
│   ├── open_case.php
│   ├── use_promo.php
│   └── withdraw.php
│
├── bot.php                       (Telegram бот webhook)
├── config.php                    (Конфигурация - НАСТРОЙТЕ ПЕРЕД ЗАГРУЗКОЙ!)
├── .htaccess                     (Настройки Apache)
├── index.html                    (Главная страница)
│
├── dist/                         (ВСЯ ПАПКА - скомпилированные JS)
│   ├── main.js
│   ├── main.js.map
│   ├── types.js
│   └── ... (все файлы из dist/)
│
└── styles/                       (ВСЯ ПАПКА)
    └── main.css
```

## НЕ загружайте:

- `src/` - исходники TypeScript (не нужны на хостинге)
- `node_modules/` - зависимости (не нужны на хостинге)
- `database.sql` - только для импорта в phpMyAdmin
- `package.json`, `tsconfig.json` - только для разработки
- `INSTALL.md`, `README.md` - документация
- Все файлы с `.md` расширением

## Порядок действий:

1. **Соберите проект локально:**
   ```bash
   npm install
   npm run build
   ```

2. **Настройте config.php:**
   - Укажите данные БД
   - Укажите URL сайта
   - Проверьте токен бота

3. **Загрузите файлы на хостинг:**
   - Загрузите все файлы из списка выше
   - Убедитесь, что права доступа правильные (644 для файлов, 755 для папок)

4. **Импортируйте БД:**
   - Откройте phpMyAdmin
   - Создайте БД
   - Импортируйте `database.sql`

5. **Настройте webhook бота:**
   - В @BotFather: `/setwebhook`
   - URL: `https://ваш-домен.ru/bot`

6. **Проверьте работу:**
   - Откройте сайт в браузере
   - Проверьте API: `https://ваш-домен.ru/api/get_cases.php`

## Готово! 🎉

