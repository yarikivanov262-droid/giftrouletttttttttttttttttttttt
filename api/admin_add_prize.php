<?php
require_once '../config.php';

session_start();
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    jsonResponse(['error' => 'Unauthorized'], 401);
}

$data = getRequestData();
$name = $data['name'] ?? '';
$image = $data['image'] ?? '';
$type = $data['type'] ?? 'item';
$currencyAmount = $data['currency_amount'] ?? null;
$currencyName = $data['currency_name'] ?? null;
$currencyImage = $data['currency_image'] ?? null;

if (!$name || !$image || !$type) {
    jsonResponse(['error' => 'Name, image and type required'], 400);
}

$db = getDB();
$prizeId = 'prize_' . time() . '_' . mt_rand(1000, 9999);

$stmt = $db->prepare("
    INSERT INTO prizes (id, name, image, type, currency_amount, currency_name, currency_image, created_at)
    VALUES (:id, :name, :image, :type, :currency_amount, :currency_name, :currency_image, NOW())
");
$stmt->bindValue(':id', $prizeId);
$stmt->bindValue(':name', $name);
$stmt->bindValue(':image', $image);
$stmt->bindValue(':type', $type);
$stmt->bindValue(':currency_amount', $currencyAmount);
$stmt->bindValue(':currency_name', $currencyName);
$stmt->bindValue(':currency_image', $currencyImage);
$stmt->execute();

jsonResponse(['success' => true, 'prize_id' => $prizeId]);

