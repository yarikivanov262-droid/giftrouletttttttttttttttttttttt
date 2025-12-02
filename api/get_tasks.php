<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;

$db = getDB();

// Получаем все активные задания
$stmt = $db->query("SELECT * FROM tasks WHERE is_active = 1 ORDER BY created_at DESC");
$tasks = $stmt->fetchAll();

// Для каждого задания проверяем, выполнено ли оно пользователем
if ($userId) {
    foreach ($tasks as &$task) {
        $stmt = $db->prepare("SELECT id FROM task_completions WHERE task_id = :task_id AND user_id = :user_id");
        $stmt->bindValue(':task_id', $task['id']);
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->execute();
        $task['completed'] = $stmt->fetch() !== false;
        
        // Для заданий типа invite получаем количество рефералов
        if ($task['type'] === 'invite') {
            $stmt = $db->prepare("SELECT referrals FROM users WHERE id = :id");
            $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
            $stmt->execute();
            $user = $stmt->fetch();
            $task['progress'] = $user ? $user['referrals'] : 0;
        }
    }
}

jsonResponse(['success' => true, 'tasks' => $tasks]);

