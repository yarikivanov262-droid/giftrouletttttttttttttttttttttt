<?php
require_once '../config.php';

// Проверка авторизации админа
session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$db = getDB();

$stats = [];

// Общее количество открытий кейсов
$stmt = $db->query("SELECT COUNT(*) as count FROM case_openings");
$stats['total_cases_opened'] = (int)$stmt->fetch()['count'];

// Общее количество пополнений
$stmt = $db->query("SELECT COUNT(*) as count FROM top_ups");
$stats['total_top_ups'] = (int)$stmt->fetch()['count'];

// Общее количество выигранных призов
$stmt = $db->query("SELECT COUNT(*) as count FROM inventory");
$stats['total_prizes_won'] = (int)$stmt->fetch()['count'];

// Общее количество запросов на вывод
$stmt = $db->query("SELECT COUNT(*) as count FROM withdrawals");
$stats['total_withdrawals'] = (int)$stmt->fetch()['count'];

// Ожидающие выдачи
$stmt = $db->query("SELECT COUNT(*) as count FROM withdrawals WHERE status = 'pending'");
$stats['pending_withdrawals'] = (int)$stmt->fetch()['count'];

jsonResponse(['success' => true, 'stats' => $stats]);

