<?php
require_once '../config.php';

$db = getDB();
$rarity = $_GET['rarity'] ?? 'all';

$query = "SELECT * FROM cases WHERE is_active = 1";
if ($rarity !== 'all') {
    $query .= " AND rarity = :rarity";
}

$stmt = $db->prepare($query);
if ($rarity !== 'all') {
    $stmt->bindValue(':rarity', $rarity);
}
$stmt->execute();
$cases = $stmt->fetchAll();

// Загружаем призы для каждого кейса
foreach ($cases as &$case) {
    $stmt = $db->prepare("
        SELECT cp.*, p.name as prize_name, p.image as prize_image, p.type as prize_type
        FROM case_prizes cp
        JOIN prizes p ON cp.prize_id = p.id
        WHERE cp.case_id = :case_id
    ");
    $stmt->bindValue(':case_id', $case['id']);
    $stmt->execute();
    $case['prizes'] = $stmt->fetchAll();
}

jsonResponse(['success' => true, 'cases' => $cases]);

