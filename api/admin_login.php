<?php
require_once '../config.php';

$data = getRequestData();
$username = $data['username'] ?? '';
$password = $data['password'] ?? '';

if ($username === ADMIN_USERNAME && $password === ADMIN_PASSWORD) {
    session_start();
    $_SESSION['admin_logged_in'] = true;
    jsonResponse(['success' => true, 'message' => 'Login successful']);
} else {
    jsonResponse(['error' => 'Invalid credentials'], 401);
}

