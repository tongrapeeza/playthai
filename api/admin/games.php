<?php
declare(strict_types=1);
require __DIR__ . '/../config.php';

$u = require_auth(['admin', 'moderator']);
$m = db();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $q = trim((string)($_GET['q'] ?? ''));
    $status = trim((string)($_GET['status'] ?? ''));
    $sql = "SELECT g.id, g.seed_id, g.slug, g.title, g.cover, g.category_slug, g.developer_slug, g.method_slug,
                   g.status, g.pinned, g.featured, g.rejection_reason, g.suspension_reason,
                   g.views, g.play_clicks, g.base_likes, g.published_at, g.created_at, g.updated_at,
                   d.name AS developer_name, c.name AS category_name
            FROM games g
            LEFT JOIN developers d ON d.slug = g.developer_slug
            LEFT JOIN categories c ON c.slug = g.category_slug
            WHERE 1=1";
    if ($q !== '') {
        $like = $m->real_escape_string($q);
        $sql .= " AND (g.title LIKE '%$like%' OR g.slug LIKE '%$like%' OR d.name LIKE '%$like%')";
    }
    if ($status !== '' && $status !== 'all' && in_array($status, ['published', 'pending', 'draft', 'rejected', 'suspended'], true)) {
        $sql .= " AND g.status = '$status'";
    }
    $sql .= " ORDER BY g.updated_at DESC, g.id DESC";
    $st = $m->prepare($sql);
    $st->execute();
    $res = $st->get_result();
    $rows = [];
    while ($row = $res->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['views'] = (int)$row['views'];
        $row['play_clicks'] = (int)$row['play_clicks'];
        $row['base_likes'] = (int)$row['base_likes'];
        $row['pinned'] = (int)$row['pinned'];
        $row['featured'] = (int)$row['featured'];
        $rows[] = $row;
    }
    json_out(true, ['games' => $rows]);
}

if ($method === 'POST') {
    check_csrf();
    $b = body_json();
    $action = (string)($b['action'] ?? '');
    $id = (int)($b['id'] ?? 0);
    if ($id <= 0) fail('ไม่พบรหัสเกม');
    $st = $m->prepare('SELECT id, title, slug, status, pinned FROM games WHERE id = ? LIMIT 1');
    $st->bind_param('i', $id);
    $st->execute();
    $g = $st->get_result()->fetch_assoc();
    if (!$g) fail('ไม่พบเกมในระบบ', 404);
    $reason = trim((string)($b['reason'] ?? ''));

    if ($action === 'pin') {
        $m->query("UPDATE games SET pinned = 1, featured = 1, updated_at = NOW() WHERE id = $id");
        log_activity($u, 'pin', $g['title'], 'ปักหมุดเป็นโปรเจกต์เด่น');
        json_out(true, ['message' => 'ปักหมุด “' . $g['title'] . '” เป็นโปรเจกต์เด่นแล้ว']);
    }
    if ($action === 'unpin') {
        $m->query("UPDATE games SET pinned = 0, updated_at = NOW() WHERE id = $id");
        log_activity($u, 'unpin', $g['title'], 'นำออกจากโปรเจกต์เด่น');
        json_out(true, ['message' => 'นำ “' . $g['title'] . '” ออกจากโปรเจกต์เด่นแล้ว']);
    }
    if ($action === 'approve') {
        $m->query("UPDATE games SET status = 'published', rejection_reason = NULL, published_at = COALESCE(published_at, CURDATE()), updated_at = NOW() WHERE id = $id");
        log_activity($u, 'approve', $g['title'], 'อนุมัติและเผยแพร่');
        json_out(true, ['message' => 'อนุมัติและเผยแพร่ “' . $g['title'] . '” แล้ว']);
    }
    if ($action === 'reject') {
        if (mb_strlen($reason) < 5) fail('กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร');
        $st = $m->prepare("UPDATE games SET status = 'rejected', rejection_reason = ?, updated_at = NOW() WHERE id = ?");
        $st->bind_param('si', $reason, $id);
        $st->execute();
        log_activity($u, 'reject', $g['title'], $reason);
        json_out(true, ['message' => 'ปฏิเสธ “' . $g['title'] . '” และบันทึกเหตุผลแล้ว']);
    }
    if ($action === 'suspend') {
        if (mb_strlen($reason) < 5) fail('กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร');
        $st = $m->prepare("UPDATE games SET status = 'suspended', suspension_reason = ?, pinned = 0, updated_at = NOW() WHERE id = ?");
        $st->bind_param('si', $reason, $id);
        $st->execute();
        log_activity($u, 'suspend', $g['title'], $reason);
        json_out(true, ['message' => 'ระงับการเผยแพร่ “' . $g['title'] . '” แล้ว']);
    }
    if ($action === 'restore') {
        $m->query("UPDATE games SET status = 'published', suspension_reason = NULL, updated_at = NOW() WHERE id = $id");
        log_activity($u, 'restore', $g['title'], 'คืนสถานะการเผยแพร่');
        json_out(true, ['message' => 'คืนสถานะการเผยแพร่ “' . $g['title'] . '” แล้ว']);
    }
    fail('ไม่รู้จักคำสั่ง: ' . $action);
}

fail('Method not allowed', 405);
