<?php
// login.php — CORS-friendly dev version with debug logging
session_start();
ini_set('display_errors', 1);
error_reporting(E_ALL);

// --- CORS (local development) -----------------------------
// You can change 'http://localhost' to the exact origin if needed.
// For quick local testing you may use '*' but it's less strict.
header('Access-Control-Allow-Origin: http://localhost');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: text/plain; charset=utf-8');

// Log requests for debugging (file will be created in same folder)
function dbg($msg) {
    file_put_contents(__DIR__ . '/debug_login.txt', date('[Y-m-d H:i:s] ') . $msg . PHP_EOL, FILE_APPEND);
}

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    dbg("Received OPTIONS preflight from " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    exit;
}

// Only accept POST for actual login
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo "Method Not Allowed. Use POST.";
    dbg("Rejected method: " . ($_SERVER['REQUEST_METHOD'] ?? 'unknown'));
    exit;
}

// --- For debugging: record what was posted ---
dbg("Received POST from " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . " ; Raw POST: " . json_encode($_POST));

// Simple validation
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo "Invalid email.";
    dbg("Invalid email: $email");
    exit;
}

try {
    $pdo = new PDO('mysql:host=127.0.0.1;dbname=portal;charset=utf8mb4', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $pdo->prepare("SELECT id, fullname, password FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo "Invalid email or password.";
        dbg("No user for email: $email");
        exit;
    }

    if (password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['fullname'] = $user['fullname'];
        echo "success";
        dbg("Login success for user_id: " . $user['id']);
    } else {
        echo "Invalid email or password.";
        dbg("Wrong password for email: $email");
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo "DB error: " . $e->getMessage();
    dbg("DB error: " . $e->getMessage());
}
