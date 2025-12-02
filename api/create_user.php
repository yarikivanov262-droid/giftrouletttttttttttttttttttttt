<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;
$username = $data['username'] ?? '';
$firstName = $data['first_name'] ?? '';
$lastName = $data['last_name'] ?? null;
$avatar = $data['avatar'] ?? null;

if (!$userId) {
    jsonResponse(['error' => 'User ID required'], 400);
}

$db = getDB();

// Проверяем, существует ли пользователь
$stmt = $db->prepare("SELECT id FROM users WHERE id = :id");
$stmt->bindValue(':id', $userId, PDO::PARAM_INT);
$stmt->execute();

if ($stmt->fetch()) {
    jsonResponse(['error' => 'User already exists'], 400);
}

// Создаем пользователя
$stmt = $db->prepare("
    INSERT INTO users (id, username, first_name, last_name, avatar, balance, stars, referrals, referral_balance, total_stars_earned, total_cases_opened)
    VALUES (:id, :username, :first_name, :last_name, :avatar, 0, 0, 0, 0, 0, 0)
");
$stmt->bindValue(':id', $userId, PDO::PARAM_INT);
$stmt->bindValue(':username', $username);
$stmt->bindValue(':first_name', $firstName);
$stmt->bindValue(':last_name', $lastName);
$stmt->bindValue(':avatar', $avatar);
$stmt->execute();

jsonResponse(['success' => true, 'user_id' => $userId]);

