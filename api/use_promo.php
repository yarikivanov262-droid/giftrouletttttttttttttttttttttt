<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;
$code = strtoupper(trim($data['code'] ?? ''));

if (!$userId || !$code) {
    jsonResponse(['error' => 'User ID and code required'], 400);
}

$db = getDB();

// Получаем промокод
$stmt = $db->prepare("SELECT * FROM promo_codes WHERE code = :code AND is_active = 1");
$stmt->bindValue(':code', $code);
$stmt->execute();
$promo = $stmt->fetch();

if (!$promo) {
    jsonResponse(['error' => 'Promo code not found'], 404);
}

// Проверяем лимит использований
if ($promo['max_uses']) {
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM promo_code_uses WHERE promo_code_id = :id");
    $stmt->bindValue(':id', $promo['id']);
    $stmt->execute();
    $useCount = $stmt->fetch()['count'];
    
    if ($useCount >= $promo['max_uses']) {
        jsonResponse(['error' => 'Promo code limit reached'], 400);
    }
}

// Проверяем, использовал ли пользователь уже этот промокод
$stmt = $db->prepare("SELECT id FROM promo_code_uses WHERE promo_code_id = :promo_id AND user_id = :user_id");
$stmt->bindValue(':promo_id', $promo['id']);
$stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
$stmt->execute();

if ($stmt->fetch()) {
    jsonResponse(['error' => 'Promo code already used'], 400);
}

$db->beginTransaction();

try {
    // Записываем использование
    $stmt = $db->prepare("
        INSERT INTO promo_code_uses (promo_code_id, user_id, used_at)
        VALUES (:promo_id, :user_id, NOW())
    ");
    $stmt->bindValue(':promo_id', $promo['id']);
    $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    
    // Начисляем награду
    $stmt = $db->prepare("
        UPDATE users 
        SET stars = stars + :reward, total_stars_earned = total_stars_earned + :reward
        WHERE id = :id
    ");
    $stmt->bindValue(':reward', $promo['stars_reward']);
    $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    
    $db->commit();
    
    jsonResponse([
        'success' => true,
        'reward' => $promo['stars_reward'],
        'message' => 'Promo code activated'
    ]);
    
} catch (Exception $e) {
    $db->rollBack();
    error_log("Error using promo code: " . $e->getMessage());
    jsonResponse(['error' => 'Failed to use promo code'], 500);
}

