<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$data = getRequestData();
$name = $data['name'] ?? '';
$price = $data['price'] ?? 0;
$priceType = $data['price_type'] ?? 'stars';
$rarity = $data['rarity'] ?? 'common';
$image = $data['image'] ?? '📦';
$maxOpened = $data['max_opened'] ?? null;

if (!$name) {
    jsonResponse(['error' => 'Name required'], 400);
}

$db = getDB();
$caseId = 'case_' . time() . '_' . mt_rand(1000, 9999);

$stmt = $db->prepare("
    INSERT INTO cases (id, name, price, price_type, rarity, image, total_opened, max_opened, is_active, created_at)
    VALUES (:id, :name, :price, :price_type, :rarity, :image, 0, :max_opened, 1, NOW())
");
$stmt->bindValue(':id', $caseId);
$stmt->bindValue(':name', $name);
$stmt->bindValue(':price', $price);
$stmt->bindValue(':price_type', $priceType);
$stmt->bindValue(':rarity', $rarity);
$stmt->bindValue(':image', $image);
$stmt->bindValue(':max_opened', $maxOpened, $maxOpened ? PDO::PARAM_INT : PDO::PARAM_NULL);
$stmt->execute();

jsonResponse(['success' => true, 'case_id' => $caseId]);

