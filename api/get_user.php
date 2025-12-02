<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;

if (!$userId) {
    jsonResponse(['error' => 'User ID required'], 400);
}

$db = getDB();
$stmt = $db->prepare("SELECT * FROM users WHERE id = :id");
$stmt->bindValue(':id', $userId, PDO::PARAM_INT);
$stmt->execute();
$user = $stmt->fetch();

if (!$user) {
    jsonResponse(['error' => 'User not found'], 404);
}

// Загружаем инвентарь
$stmt = $db->prepare("SELECT * FROM inventory WHERE user_id = :user_id AND withdrawn = 0 ORDER BY received_at DESC");
$stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
$stmt->execute();
$user['inventory'] = $stmt->fetchAll();

jsonResponse(['success' => true, 'user' => $user]);

