<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$data = getRequestData();
$withdrawalId = $data['withdrawal_id'] ?? null;

if (!$withdrawalId) {
    jsonResponse(['error' => 'Withdrawal ID required'], 400);
}

$db = getDB();
$stmt = $db->prepare("UPDATE withdrawals SET status = 'completed', completed_at = NOW() WHERE id = :id");
$stmt->bindValue(':id', $withdrawalId);
$stmt->execute();

jsonResponse(['success' => true, 'message' => 'Withdrawal completed']);

