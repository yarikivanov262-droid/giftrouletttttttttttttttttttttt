<?php
// Конфигурация базы данных
define('DB_HOST', 'localhost'); // Обычно localhost на хостинге
define('DB_NAME', 'gift_roulette'); // Имя вашей базы данных
define('DB_USER', 'your_db_username'); // Имя пользователя БД
define('DB_PASS', 'your_db_password'); // Пароль БД
define('DB_CHARSET', 'utf8mb4');

// Telegram Bot Token
define('BOT_TOKEN', '8356357930:AAGLYEB09IvRU2RBfOIYxMqAxXBNylTbciM');

// URL вашего сайта (замените на ваш домен)
define('SITE_URL', 'https://gift-roulette.ru');

// Админ панель
define('ADMIN_USERNAME', 'reytzov');
define('ADMIN_PASSWORD', '1029384756');

// Подключение к базе данных
function getDB() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            http_response_code(500);
            die(json_encode(['error' => 'Database connection failed']));
        }
    }
    return $pdo;
}

// CORS заголовки
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Функция для безопасного вывода JSON
function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// Функция для получения данных из запроса
function getRequestData() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?? [];
}

// Функция для проверки Telegram WebApp данных (упрощенная версия)
function verifyTelegramWebApp($initData) {
    // В продакшене здесь должна быть полная проверка подписи
    // Для упрощения пока пропускаем
    parse_str($initData, $data);
    return isset($data['user']) ? json_decode(urldecode($data['user']), true) : null;
}

