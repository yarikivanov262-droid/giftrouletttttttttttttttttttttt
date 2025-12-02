<?php
// Telegram Bot Webhook Handler
require_once 'config.php';

$input = file_get_contents('php://input');
$update = json_decode($input, true);

if (!$update) {
    http_response_code(400);
    exit;
}

$message = $update['message'] ?? null;
$callbackQuery = $update['callback_query'] ?? null;

if ($message) {
    $chatId = $message['chat']['id'];
    $text = $message['text'] ?? '';
    $userId = $message['from']['id'];
    $username = $message['from']['username'] ?? '';
    $firstName = $message['from']['first_name'] ?? '';
    
    // Команда /start
    if ($text === '/start') {
        $startParam = $message['entities'][0]['text'] ?? '';
        if (strpos($startParam, 'ref_') === 0) {
            $referrerId = (int)str_replace('ref_', '', $startParam);
            // Обработка реферала
            handleReferral($userId, $referrerId);
        }
        
        $webAppUrl = SITE_URL . '/index.html';
        sendMessage($chatId, "🎁 Добро пожаловать в Gift Roulette!\n\nОткройте мини-приложение:", [
            'reply_markup' => [
                'inline_keyboard' => [[
                    ['text' => '🎰 Открыть игру', 'web_app' => ['url' => $webAppUrl]]
                ]]
            ]
        ]);
    }
    
    // Команда /help
    if ($text === '/help') {
        sendMessage($chatId, "🎮 <b>Gift Roulette - Помощь</b>\n\n" .
            "• Открывайте кейсы и выигрывайте призы\n" .
            "• Выполняйте задания для получения наград\n" .
            "• Приглашайте друзей и получайте бонусы\n" .
            "• Используйте промокоды для дополнительных звёзд\n\n" .
            "Откройте мини-приложение для начала игры!", ['parse_mode' => 'HTML']);
    }
}

if ($callbackQuery) {
    $chatId = $callbackQuery['message']['chat']['id'];
    $data = $callbackQuery['data'];
    $userId = $callbackQuery['from']['id'];
    
    // Обработка callback'ов
    answerCallbackQuery($callbackQuery['id'], 'OK');
}

// Функция отправки сообщения
function sendMessage($chatId, $text, $options = []) {
    $url = "https://api.telegram.org/bot" . BOT_TOKEN . "/sendMessage";
    $data = array_merge([
        'chat_id' => $chatId,
        'text' => $text
    ], $options);
    
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_exec($ch);
    curl_close($ch);
}

// Функция ответа на callback query
function answerCallbackQuery($callbackQueryId, $text) {
    $url = "https://api.telegram.org/bot" . BOT_TOKEN . "/answerCallbackQuery";
    $data = [
        'callback_query_id' => $callbackQueryId,
        'text' => $text
    ];
    
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_exec($ch);
    curl_close($ch);
}

// Обработка реферала
function handleReferral($userId, $referrerId) {
    if ($userId === $referrerId) return;
    
    $db = getDB();
    
    // Проверяем, новый ли пользователь
    $stmt = $db->prepare("SELECT id FROM users WHERE id = :id");
    $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    
    if ($stmt->fetch()) {
        return; // Пользователь уже существует
    }
    
    // Начисляем бонус рефереру
    $stmt = $db->prepare("
        UPDATE users 
        SET referrals = referrals + 1, 
            referral_balance = referral_balance + 5,
            stars = stars + 5,
            total_stars_earned = total_stars_earned + 5
        WHERE id = :id
    ");
    $stmt->bindValue(':id', $referrerId, PDO::PARAM_INT);
    $stmt->execute();
}

http_response_code(200);
echo 'OK';

