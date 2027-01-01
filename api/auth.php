<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';
$m = db();

if ($action === 'me') {
    json_out(true, ['user' => current_user(), 'csrf' => csrf_token()]);
}

if ($action === 'login') {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') fail('Method not allowed', 405);
    check_csrf();
    $b = body_json();
    $email = strtolower(trim((string)($b['email'] ?? '')));
    $pass = (string)($b['password'] ?? '');
    if ($email === '' || $pass === '') fail('กรุณากรอกอีเมลและรหัสผ่าน');
    $st = $m->prepare('SELECT id, name, email, role, password_hash FROM users WHERE email = ? LIMIT 1');
    $st->bind_param('s', $email);
    $st->execute();
    $u = $st->get_result()->fetch_assoc();
    if (!$u || !password_verify($pass, $u['password_hash'])) {
        fail('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);
    }
    if (!in_array($u['role'], ['admin', 'moderator'], true)) {
        fail('บัญชีนี้ไม่มีสิทธิ์เข้าหลังบ้าน (เฉพาะผู้ดูแลระบบ/ผู้กลั่นกรอง)', 403);
    }
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$u['id'];
    unset($u['password_hash']);
    log_activity($u, 'login', 'หลังบ้าน', 'เข้าสู่ระบบผู้ดูแล');
    json_out(true, ['user' => $u, 'csrf' => csrf_token()]);
}

if ($action === 'logout') {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') fail('Method not allowed', 405);
    check_csrf();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    json_out(true, ['loggedOut' => true]);
}

fail('Unknown action', 404);
