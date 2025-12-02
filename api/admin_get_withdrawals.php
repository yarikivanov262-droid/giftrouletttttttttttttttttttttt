<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$db = getDB();
$status = $_GET['status'] ?? 'pending';

$stmt = $db->prepare("SELECT * FROM withdrawals WHERE status = :status ORDER BY requested_at DESC");
$stmt->bindValue(':status', $status);
$stmt->execute();
$withdrawals = $stmt->fetchAll();

jsonResponse(['success' => true, 'withdrawals' => $withdrawals]);

