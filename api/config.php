<?php
declare(strict_types=1);
/**
 * PLAY-THAI — shared backend config & helpers (PHP 8 + MySQL/MariaDB)
 * ใช้กับระบบหลังบ้าน (admin) และ API ต่าง ๆ
 */
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'path' => '/',
    ]);
    session_start();
}

/** ค่าเชื่อมต่อฐานข้อมูล: ใช้ค่าจริงบนโฮสต์ play-thai.com และค่า local สำหรับทดสอบ */
function config_db(): array
{
    $host = $_SERVER['HTTP_HOST'] ?? '';
    if (stripos($host, 'play-thai.com') !== false) {
        return ['localhost', 'nokza_playthai', 'PlayThai-Db-2027!', 'nokza_playthai'];
    }
    return ['127.0.0.1', 'root', '', 'nokza_playthai'];
}

function db(): mysqli
{
    static $m = null;
    if ($m instanceof mysqli) return $m;
    [$h, $u, $p, $d] = config_db();
    $m = @new mysqli($h, $u, $p, $d);
    if ($m->connect_errno) {
        json_out(false, null, 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ', 500);
    }
    $m->set_charset('utf8mb4');
    return $m;
}

function json_out(bool $ok, $data = null, ?string $error = null, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['ok' => $ok, 'data' => $data, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $msg, int $code = 400): void
{
    json_out(false, null, $msg, $code);
}

function body_json(): array
{
    $raw = file_get_contents('php://input');
    $j = json_decode((string)$raw, true);
    return is_array($j) ? $j : [];
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(24));
    }
    return $_SESSION['csrf'];
}

function check_csrf(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
        $t = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!$t || !hash_equals(csrf_token(), $t)) {
            fail('Invalid CSRF token', 403);
        }
    }
}

function current_user(): ?array
{
    if (empty($_SESSION['uid'])) return null;
    $m = db();
    $st = $m->prepare('SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1');
    $id = (int)$_SESSION['uid'];
    $st->bind_param('i', $id);
    $st->execute();
    $row = $st->get_result()->fetch_assoc();
    return $row ?: null;
}

function require_auth(array $roles = []): array
{
    $u = current_user();
    if (!$u) fail('กรุณาเข้าสู่ระบบ', 401);
    if ($roles && !in_array($u['role'], $roles, true)) fail('ไม่มีสิทธิ์เข้าถึง', 403);
    return $u;
}

function log_activity(array $u, string $action, string $target = '', string $detail = ''): void
{
    $m = db();
    $st = $m->prepare('INSERT INTO activity_log (user_id, user_name, action, target, detail) VALUES (?,?,?,?,?)');
    $uid = (int)$u['id'];
    $nm = (string)$u['name'];
    $st->bind_param('issss', $uid, $nm, $action, $target, $detail);
    $st->execute();
}
