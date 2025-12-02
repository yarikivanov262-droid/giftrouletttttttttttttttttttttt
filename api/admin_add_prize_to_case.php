<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$data = getRequestData();
$caseId = $data['case_id'] ?? null;
$prizeId = $data['prize_id'] ?? null;
$chance = $data['chance'] ?? 0;

if (!$caseId || !$prizeId || $chance <= 0) {
    jsonResponse(['error' => 'Case ID, Prize ID and chance required'], 400);
}

$db = getDB();

// Проверяем текущую сумму шансов
$stmt = $db->prepare("SELECT SUM(chance) as total FROM case_prizes WHERE case_id = :case_id");
$stmt->bindValue(':case_id', $caseId);
$stmt->execute();
$currentTotal = (float)($stmt->fetch()['total'] ?? 0);

if ($currentTotal + $chance > 100) {
    jsonResponse(['error' => 'Total chance would exceed 100%'], 400);
}

$cpId = 'cp_' . time() . '_' . mt_rand(1000, 9999);

$stmt = $db->prepare("
    INSERT INTO case_prizes (id, case_id, prize_id, chance)
    VALUES (:id, :case_id, :prize_id, :chance)
");
$stmt->bindValue(':id', $cpId);
$stmt->bindValue(':case_id', $caseId);
$stmt->bindValue(':prize_id', $prizeId);
$stmt->bindValue(':chance', $chance);
$stmt->execute();

jsonResponse(['success' => true, 'case_prize_id' => $cpId]);

