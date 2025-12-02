<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;
$inventoryId = $data['inventory_id'] ?? null;

if (!$userId || !$inventoryId) {
    jsonResponse(['error' => 'User ID and Inventory ID required'], 400);
}

$db = getDB();

// Получаем предмет из инвентаря
$stmt = $db->prepare("SELECT * FROM inventory WHERE id = :id AND user_id = :user_id AND withdrawn = 0");
$stmt->bindValue(':id', $inventoryId);
$stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
$stmt->execute();
$item = $stmt->fetch();

if (!$item) {
    jsonResponse(['error' => 'Item not found'], 404);
}

// Если валюта, просто помечаем как выведенную
if ($item['prize_type'] === 'currency') {
    $stmt = $db->prepare("UPDATE inventory SET withdrawn = 1 WHERE id = :id");
    $stmt->bindValue(':id', $inventoryId);
    $stmt->execute();
    
    jsonResponse(['success' => true, 'message' => 'Currency added to balance']);
}

// Для предметов создаем запрос на вывод
$withdrawalId = 'wd_' . time();
$stmt = $db->prepare("
    INSERT INTO withdrawals (id, user_id, username, prize_id, prize_name, prize_image, status, requested_at)
    VALUES (:id, :user_id, (SELECT username FROM users WHERE id = :user_id), :prize_id, :prize_name, :prize_image, 'pending', NOW())
");
$stmt->bindValue(':id', $withdrawalId);
$stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
$stmt->bindValue(':prize_id', $item['prize_id']);
$stmt->bindValue(':prize_name', $item['prize_name']);
$stmt->bindValue(':prize_image', $item['prize_image']);
$stmt->execute();

// Помечаем предмет как выведенный
$stmt = $db->prepare("UPDATE inventory SET withdrawn = 1 WHERE id = :id");
$stmt->bindValue(':id', $inventoryId);
$stmt->execute();

jsonResponse(['success' => true, 'message' => 'Withdrawal request created']);

