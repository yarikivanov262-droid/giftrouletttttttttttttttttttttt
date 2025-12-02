<?php
require_once '../config.php';

$period = $_GET['period'] ?? 'all';
$db = getDB();

if ($period === 'week') {
    $query = "
        SELECT 
            u.id as user_id,
            u.username,
            u.avatar,
            SUM(COALESCE(u.total_stars_earned, 0)) as stars,
            SUM(COALESCE(u.total_cases_opened, 0)) as cases_opened
        FROM users u
        WHERE u.total_stars_earned > 0
        GROUP BY u.id, u.username, u.avatar
        ORDER BY stars DESC, cases_opened DESC
        LIMIT 100
    ";
} else {
    $query = "
        SELECT 
            u.id as user_id,
            u.username,
            u.avatar,
            u.total_stars_earned as stars,
            u.total_cases_opened as cases_opened
        FROM users u
        WHERE u.total_stars_earned > 0
        ORDER BY stars DESC, cases_opened DESC
        LIMIT 100
    ";
}

$stmt = $db->query($query);
$ratings = $stmt->fetchAll();

// Добавляем позиции
foreach ($ratings as $index => &$rating) {
    $rating['position'] = $index + 1;
}

jsonResponse(['success' => true, 'ratings' => $ratings]);

