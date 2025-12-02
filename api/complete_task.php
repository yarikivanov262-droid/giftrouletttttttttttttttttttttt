<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;
$taskId = $data['task_id'] ?? null;

if (!$userId || !$taskId) {
    jsonResponse(['error' => 'User ID and Task ID required'], 400);
}

$db = getDB();

// Проверяем, выполнено ли уже задание
$stmt = $db->prepare("SELECT id FROM task_completions WHERE task_id = :task_id AND user_id = :user_id");
$stmt->bindValue(':task_id', $taskId);
$stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
$stmt->execute();

if ($stmt->fetch()) {
    jsonResponse(['error' => 'Task already completed'], 400);
}

// Получаем задание
$stmt = $db->prepare("SELECT * FROM tasks WHERE id = :id AND is_active = 1");
$stmt->bindValue(':id', $taskId);
$stmt->execute();
$task = $stmt->fetch();

if (!$task) {
    jsonResponse(['error' => 'Task not found'], 404);
}

// Проверяем условия выполнения
if ($task['type'] === 'invite' && $task['target_value']) {
    $stmt = $db->prepare("SELECT referrals FROM users WHERE id = :id");
    $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    $user = $stmt->fetch();
    
    if (!$user || $user['referrals'] < $task['target_value']) {
        jsonResponse(['error' => 'Task conditions not met'], 400);
    }
}

$db->beginTransaction();

try {
    // Записываем выполнение
    $stmt = $db->prepare("
        INSERT INTO task_completions (task_id, user_id, completed_at)
        VALUES (:task_id, :user_id, NOW())
    ");
    $stmt->bindValue(':task_id', $taskId);
    $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    
    // Начисляем награду
    if ($task['reward_currency'] === 'stars') {
        $stmt = $db->prepare("
            UPDATE users 
            SET stars = stars + :reward, total_stars_earned = total_stars_earned + :reward
            WHERE id = :id
        ");
    } else {
        $stmt = $db->prepare("UPDATE users SET balance = balance + :reward WHERE id = :id");
    }
    $stmt->bindValue(':reward', $task['reward']);
    $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    
    $db->commit();
    
    jsonResponse(['success' => true, 'reward' => $task['reward']]);
    
} catch (Exception $e) {
    $db->rollBack();
    error_log("Error completing task: " . $e->getMessage());
    jsonResponse(['error' => 'Failed to complete task'], 500);
}

