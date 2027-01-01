<?php
declare(strict_types=1);
require __DIR__ . '/../config.php';

$u = require_auth(['admin']);
$m = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $rows = [];
    $res = $m->query("SELECT u.id, u.name, u.email, u.role, u.created_at,
        (SELECT COUNT(*) FROM games g WHERE g.owner_id = u.id) AS games_count
        FROM users u ORDER BY u.id ASC");
    while ($row = $res->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['games_count'] = (int)$row['games_count'];
        $rows[] = $row;
    }
    json_out(true, ['users' => $rows]);
}

if ($method === 'POST') {
    check_csrf();
    $b = body_json();
    $id = (int)($b['id'] ?? 0);
    $role = (string)($b['role'] ?? '');
    if ($id <= 0) fail('ไม่พบผู้ใช้');
    if (!in_array($role, ['player', 'creator', 'moderator', 'admin'], true)) fail('บทบาทไม่ถูกต้อง');
    if ($id === (int)$u['id']) fail('ไม่สามารถเปลี่ยนบทบาทของตัวเองได้');
    $st = $m->prepare('SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1');
    $st->bind_param('i', $id);
    $st->execute();
    $target = $st->get_result()->fetch_assoc();
    if (!$target) fail('ไม่พบผู้ใช้ในระบบ', 404);
    $st = $m->prepare('UPDATE users SET role = ? WHERE id = ?');
    $st->bind_param('si', $role, $id);
    $st->execute();
    log_activity($u, 'role', $target['email'], $target['role'] . ' → ' . $role);
    json_out(true, ['message' => 'เปลี่ยนบทบาทของ ' . $target['name'] . ' เป็น ' . $role . ' แล้ว']);
}

fail('Method not allowed', 405);
