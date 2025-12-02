<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$data = getRequestData();
$title = $data['title'] ?? '';
$description = $data['description'] ?? '';
$type = $data['type'] ?? 'link';
$reward = $data['reward'] ?? 0;
$rewardCurrency = $data['reward_currency'] ?? 'stars';
$targetValue = $data['target_value'] ?? null;
$targetUrl = $data['target_url'] ?? null;
$targetChannel = $data['target_channel'] ?? null;

if (!$title || !$description || $reward <= 0) {
    jsonResponse(['error' => 'Title, description and reward required'], 400);
}

$db = getDB();
$taskId = 'task_' . time() . '_' . mt_rand(1000, 9999);

$stmt = $db->prepare("
    INSERT INTO tasks (id, title, description, type, reward, reward_currency, target_value, target_url, target_channel, is_active, created_at)
    VALUES (:id, :title, :description, :type, :reward, :reward_currency, :target_value, :target_url, :target_channel, 1, NOW())
");
$stmt->bindValue(':id', $taskId);
$stmt->bindValue(':title', $title);
$stmt->bindValue(':description', $description);
$stmt->bindValue(':type', $type);
$stmt->bindValue(':reward', $reward);
$stmt->bindValue(':reward_currency', $rewardCurrency);
$stmt->bindValue(':target_value', $targetValue, $targetValue ? PDO::PARAM_STR : PDO::PARAM_NULL);
$stmt->bindValue(':target_url', $targetUrl);
$stmt->bindValue(':target_channel', $targetChannel);
$stmt->execute();

jsonResponse(['success' => true, 'task_id' => $taskId]);

