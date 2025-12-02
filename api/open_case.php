<?php
require_once '../config.php';

$data = getRequestData();
$userId = $data['user_id'] ?? null;
$caseId = $data['case_id'] ?? null;
$openCount = $data['open_count'] ?? 1;

if (!$userId || !$caseId) {
    jsonResponse(['error' => 'User ID and Case ID required'], 400);
}

$db = getDB();

// Получаем кейс
$stmt = $db->prepare("SELECT * FROM cases WHERE id = :id AND is_active = 1");
$stmt->bindValue(':id', $caseId);
$stmt->execute();
$case = $stmt->fetch();

if (!$case) {
    jsonResponse(['error' => 'Case not found'], 404);
}

// Проверяем лимит
if ($case['max_opened'] && $case['total_opened'] >= $case['max_opened']) {
    jsonResponse(['error' => 'Case limit reached'], 400);
}

// Получаем пользователя
$stmt = $db->prepare("SELECT * FROM users WHERE id = :id");
$stmt->bindValue(':id', $userId, PDO::PARAM_INT);
$stmt->execute();
$user = $stmt->fetch();

if (!$user) {
    jsonResponse(['error' => 'User not found'], 404);
}

// Проверяем баланс
$totalPrice = $case['price'] * $openCount;
if ($case['price'] > 0 && $user['stars'] < $totalPrice) {
    jsonResponse(['error' => 'Insufficient stars'], 400);
}

// Получаем призы кейса
$stmt = $db->prepare("
    SELECT cp.*, p.*
    FROM case_prizes cp
    JOIN prizes p ON cp.prize_id = p.id
    WHERE cp.case_id = :case_id
    ORDER BY cp.chance DESC
");
$stmt->bindValue(':case_id', $caseId);
$stmt->execute();
$casePrizes = $stmt->fetchAll();

if (empty($casePrizes)) {
    jsonResponse(['error' => 'No prizes in case'], 400);
}

$db->beginTransaction();

try {
    $wonPrizes = [];
    
    for ($i = 0; $i < $openCount; $i++) {
        // Выбираем случайный приз на основе шансов
        $random = mt_rand(1, 10000) / 100; // 0.01 - 100.00
        $cumulative = 0;
        $selectedPrize = null;
        
        foreach ($casePrizes as $cp) {
            $cumulative += $cp['chance'];
            if ($random <= $cumulative) {
                $selectedPrize = $cp;
                break;
            }
        }
        
        if (!$selectedPrize) {
            $selectedPrize = $casePrizes[0]; // Fallback
        }
        
        // Добавляем в инвентарь
        $inventoryId = 'inv_' . time() . '_' . $i;
        $stmt = $db->prepare("
            INSERT INTO inventory (id, user_id, prize_id, prize_name, prize_image, prize_type, currency_amount, currency_image, currency_name, received_at, withdrawn)
            VALUES (:id, :user_id, :prize_id, :prize_name, :prize_image, :prize_type, :currency_amount, :currency_image, :currency_name, NOW(), 0)
        ");
        $stmt->bindValue(':id', $inventoryId);
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':prize_id', $selectedPrize['id']);
        $stmt->bindValue(':prize_name', $selectedPrize['name']);
        $stmt->bindValue(':prize_image', $selectedPrize['image']);
        $stmt->bindValue(':prize_type', $selectedPrize['type']);
        $stmt->bindValue(':currency_amount', $selectedPrize['currency_amount'] ?? null);
        $stmt->bindValue(':currency_image', $selectedPrize['currency_image'] ?? null);
        $stmt->bindValue(':currency_name', $selectedPrize['currency_name'] ?? null);
        $stmt->execute();
        
        // Если валюта, добавляем на баланс
        if ($selectedPrize['type'] === 'currency' && $selectedPrize['currency_amount']) {
            $stmt = $db->prepare("UPDATE users SET balance = balance + :amount WHERE id = :id");
            $stmt->bindValue(':amount', $selectedPrize['currency_amount']);
            $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
            $stmt->execute();
        }
        
        // Записываем статистику
        $stmt = $db->prepare("
            INSERT INTO case_openings (user_id, case_id, prize_id, opened_at)
            VALUES (:user_id, :case_id, :prize_id, NOW())
        ");
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':case_id', $caseId);
        $stmt->bindValue(':prize_id', $selectedPrize['id']);
        $stmt->execute();
        
        $wonPrizes[] = $selectedPrize;
    }
    
    // Списываем звезды
    if ($case['price'] > 0) {
        $stmt = $db->prepare("UPDATE users SET stars = stars - :amount WHERE id = :id");
        $stmt->bindValue(':amount', $totalPrice);
        $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
        $stmt->execute();
    }
    
    // Обновляем счетчик открытий кейса
    $stmt = $db->prepare("UPDATE cases SET total_opened = total_opened + :count WHERE id = :id");
    $stmt->bindValue(':count', $openCount, PDO::PARAM_INT);
    $stmt->bindValue(':id', $caseId);
    $stmt->execute();
    
    // Обновляем статистику пользователя
    $stmt = $db->prepare("UPDATE users SET total_cases_opened = total_cases_opened + :count WHERE id = :id");
    $stmt->bindValue(':count', $openCount, PDO::PARAM_INT);
    $stmt->bindValue(':id', $userId, PDO::PARAM_INT);
    $stmt->execute();
    
    $db->commit();
    
    // Получаем последний выигранный приз
    $lastPrize = end($wonPrizes);
    
    jsonResponse([
        'success' => true,
        'prize' => $lastPrize,
        'all_prizes' => $wonPrizes
    ]);
    
} catch (Exception $e) {
    $db->rollBack();
    error_log("Error opening case: " . $e->getMessage());
    jsonResponse(['error' => 'Failed to open case'], 500);
}

