<?php
declare(strict_types=1);
require __DIR__ . '/../config.php';

$u = require_auth(['admin', 'moderator']);
$m = db();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $rows = [];
    $res = $m->query("SELECT r.id, r.game_id, r.game_title, r.reason, r.detail, r.reporter_name, r.status, r.resolution, r.created_at, r.resolved_at,
                             g.slug AS game_slug, g.cover AS game_cover
                      FROM reports r LEFT JOIN games g ON g.id = r.game_id
                      ORDER BY (r.status = 'open') DESC, r.created_at DESC");
    while ($row = $res->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $rows[] = $row;
    }
    json_out(true, ['reports' => $rows]);
}

if ($method === 'POST') {
    check_csrf();
    $b = body_json();
    $id = (int)($b['id'] ?? 0);
    $action = (string)($b['action'] ?? '');
    $note = trim((string)($b['note'] ?? ''));
    if ($id <= 0) fail('ไม่พบรายงาน');
    $st = $m->prepare('SELECT id, game_id, game_title, status FROM reports WHERE id = ? LIMIT 1');
    $st->bind_param('i', $id);
    $st->execute();
    $r = $st->get_result()->fetch_assoc();
    if (!$r) fail('ไม่พบรายงาน', 404);
    if ($action === 'resolve') {
        $resolution = $note !== '' ? $note : 'ดำเนินการแล้ว';
        $st = $m->prepare("UPDATE reports SET status = 'resolved', resolution = ?, resolved_at = NOW() WHERE id = ?");
        $st->bind_param('si', $resolution, $id);
        $st->execute();
        log_activity($u, 'report-resolve', $r['game_title'], $resolution);
        json_out(true, ['message' => 'บันทึกการดำเนินการและปิดรายงานแล้ว']);
    }
    if ($action === 'dismiss') {
        $resolution = $note !== '' ? $note : 'ตรวจสอบแล้วไม่พบปัญหาที่ต้องดำเนินการ';
        $st = $m->prepare("UPDATE reports SET status = 'dismissed', resolution = ?, resolved_at = NOW() WHERE id = ?");
        $st->bind_param('si', $resolution, $id);
        $st->execute();
        log_activity($u, 'report-dismiss', $r['game_title'], $resolution);
        json_out(true, ['message' => 'ปิดรายงานแล้ว (ไม่พบปัญหา)']);
    }
    fail('ไม่รู้จักคำสั่ง: ' . $action);
}

fail('Method not allowed', 405);
