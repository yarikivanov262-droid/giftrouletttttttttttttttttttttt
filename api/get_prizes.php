<?php
require_once '../config.php';

$db = getDB();
$stmt = $db->query("SELECT * FROM prizes ORDER BY created_at DESC");
$prizes = $stmt->fetchAll();

jsonResponse(['success' => true, 'prizes' => $prizes]);

