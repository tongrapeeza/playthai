<?php
declare(strict_types=1);
require __DIR__ . '/../config.php';

$u = require_auth(['admin']);
$m = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $row = $m->query('SELECT require_approval, accept_submissions, report_email, updated_at FROM settings WHERE id = 1')->fetch_assoc();
    if (!$row) $row = ['require_approval' => 1, 'accept_submissions' => 1, 'report_email' => '', 'updated_at' => null];
    $row['require_approval'] = (bool)$row['require_approval'];
    $row['accept_submissions'] = (bool)$row['accept_submissions'];
    json_out(true, ['settings' => $row]);
}

if ($method === 'POST') {
    check_csrf();
    $b = body_json();
    $req = !empty($b['require_approval']) ? 1 : 0;
    $acc = !empty($b['accept_submissions']) ? 1 : 0;
    $email = trim((string)($b['report_email'] ?? ''));
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('รูปแบบอีเมลไม่ถูกต้อง');
    $st = $m->prepare('UPDATE settings SET require_approval = ?, accept_submissions = ?, report_email = ?, updated_at = NOW() WHERE id = 1');
    $st->bind_param('iis', $req, $acc, $email);
    $st->execute();
    log_activity($u, 'settings', 'ตั้งค่าพื้นฐาน', 'อัปเดตการตั้งค่าแพลตฟอร์ม');
    json_out(true, ['message' => 'บันทึกการตั้งค่าแล้ว']);
}

fail('Method not allowed', 405);
