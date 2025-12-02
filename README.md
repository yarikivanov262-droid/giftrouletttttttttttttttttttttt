# 🎁 Gift Roulette - Telegram Mini App

Игра-рулетка с кейсами для Telegram Mini App на PHP + MySQL.

## ✨ Возможности

- 🎰 Открытие кейсов с призами
- 💎 Система валют (звёзды, алмазы)
- 🎁 Инвентарь пользователей
- 📊 Рейтинг игроков
- 🎯 Система заданий
- 🎫 Промокоды
- 👥 Реферальная система
- 🔐 Админ панель
- 💰 Запросы на вывод призов

## 🚀 Быстрая установка

### 1. База данных
1. Откройте **phpMyAdmin**
2. Создайте БД: `gift_roulette`
3. Импортируйте `database.sql`

### 2. Настройка
Откройте `config.php` и укажите:
```php
define('DB_NAME', 'gift_roulette');
define('DB_USER', 'ваш_логин');
define('DB_PASS', 'ваш_пароль');
define('SITE_URL', 'https://gift-roulette.ru');
define('BOT_TOKEN', 'ваш_токен_бота');
```

### 3. Загрузка на хостинг

**Обязательные файлы:**
- `/api/` - вся папка (все PHP файлы)
- `/bot.php` - webhook бота
- `/config.php` - конфигурация
- `/.htaccess` - настройки Apache
- `/index.html` - главная страница
- `/dist/` - скомпилированные JS (после `npm run build`)
- `/styles/` - CSS файлы

### 4. Сборка проекта
```bash
npm install
npm run build
```
Загрузите папку `dist/` на хостинг.

### 5. Настройка Telegram

**Webhook:**
```
/setwebhook
https://gift-roulette.ru/bot
```

**Mini App:**
```
/newapp
URL: https://gift-roulette.ru
```

## 🔐 Админ панель

1. Откройте: `https://gift-roulette.ru?admin`
2. Логин: `reytzov`
3. Пароль: `1029384756`

**Добавление призов:**
- Формат: `Название|тип|изображение|сумма`
- Пример: `Золотое кольцо|item|💍|0`
- Пример: `100 Алмазов|currency|💎|100`

Призы автоматически сохраняются в MySQL!

## 📁 Структура проекта

```
/
├── api/              # PHP API endpoints
├── bot.php           # Telegram bot webhook
├── config.php        # Конфигурация
├── database.sql      # Схема БД
├── index.html        # Главная страница
├── dist/             # Скомпилированные JS
├── src/              # TypeScript исходники
└── styles/           # CSS стили
```

## 🗄️ База данных

Все данные хранятся в MySQL:
- `users` - пользователи
- `cases` - кейсы
- `prizes` - призы
- `case_prizes` - призы в кейсах
- `inventory` - инвентарь
- `promo_codes` - промокоды
- `tasks` - задания
- `withdrawals` - запросы на вывод

## 📝 API Endpoints

- `GET /api/get_cases.php` - получить кейсы
- `POST /api/open_case.php` - открыть кейс
- `POST /api/get_user.php` - получить пользователя
- `POST /api/create_user.php` - создать пользователя
- `POST /api/withdraw.php` - вывести предмет
- `POST /api/use_promo.php` - использовать промокод
- `POST /api/complete_task.php` - выполнить задание
- И другие...

## 🎯 Требования

- PHP 7.4+
- MySQL 5.7+
- Apache с mod_rewrite
- Node.js 14+ (для сборки)

## 📚 Документация

- `INSTALL.md` - подробная инструкция по установке
- `FILES_TO_UPLOAD.md` - список файлов для загрузки
- `README-HOSTING.md` - краткая инструкция для хостинга

## ✅ Готово!

Проект полностью готов к работе на хостинге с PHP и MySQL!
