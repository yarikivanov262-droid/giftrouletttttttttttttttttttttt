<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$data = getRequestData();
$code = strtoupper(trim($data['code'] ?? ''));
$starsReward = $data['stars_reward'] ?? 0;
$maxUses = $data['max_uses'] ?? null;

if (!$code || $starsReward <= 0) {
    jsonResponse(['error' => 'Code and stars reward required'], 400);
}

$db = getDB();

// Проверяем, не существует ли уже такой промокод
$stmt = $db->prepare("SELECT id FROM promo_codes WHERE code = :code");
$stmt->bindValue(':code', $code);
$stmt->execute();
if ($stmt->fetch()) {
    jsonResponse(['error' => 'Promo code already exists'], 400);
}

$promoId = 'promo_' . time() . '_' . mt_rand(1000, 9999);

$stmt = $db->prepare("
    INSERT INTO promo_codes (id, code, stars_reward, max_uses, is_active, created_at)
    VALUES (:id, :code, :stars_reward, :max_uses, 1, NOW())
");
$stmt->bindValue(':id', $promoId);
$stmt->bindValue(':code', $code);
$stmt->bindValue(':stars_reward', $starsReward);
$stmt->bindValue(':max_uses', $maxUses, $maxUses ? PDO::PARAM_INT : PDO::PARAM_NULL);
$stmt->execute();

jsonResponse(['success' => true, 'promo_id' => $promoId]);

