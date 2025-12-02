# 🚀 Установка на хостинг - Краткая инструкция

## Быстрая установка

### 1. База данных
- Откройте phpMyAdmin
- Создайте БД: `gift_roulette`
- Импортируйте файл `database.sql`

### 2. Настройка
- Откройте `config.php`
- Замените данные БД:
  ```php
  define('DB_NAME', 'gift_roulette');
  define('DB_USER', 'ваш_логин');
  define('DB_PASS', 'ваш_пароль');
  ```
- Укажите URL: `define('SITE_URL', 'https://gift-roulette.ru');`

### 3. Загрузка файлов
Загрузите на хостинг:
- `/api/` - вся папка
- `/bot.php`
- `/config.php`
- `/.htaccess`
- `/index.html`
- `/dist/` - вся папка (после `npm run build`)
- `/styles/` - вся папка

### 4. Сборка проекта
```bash
npm install
npm run build
```
Загрузите папку `dist/` на хостинг.

### 5. Webhook бота
В @BotFather:
```
/setwebhook
https://gift-roulette.ru/bot
```

### 6. Mini App
В @BotFather:
```
/newapp
```
- URL: `https://gift-roulette.ru`

## Админ панель

1. Откройте: `https://gift-roulette.ru?admin`
2. Логин: `reytzov`
3. Пароль: `1029384756`
4. В разделе **Призы** → **Добавить приз**
5. Формат: `Название|тип|изображение|сумма`
   - Пример: `Золотое кольцо|item|💍|0`
   - Пример: `100 Алмазов|currency|💎|100`

Призы автоматически сохраняются в MySQL!

## Готово! ✅

Все функции работают через базу данных MySQL.

