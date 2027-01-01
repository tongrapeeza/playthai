<?php
declare(strict_types=1);
require __DIR__ . '/../config.php';

$u = require_auth(['admin', 'moderator']);
$m = db();

$cnt = function (string $sql) use ($m): int {
    $r = $m->query($sql);
    return $r ? (int)$r->fetch_row()[0] : 0;
};

$stats = [
    'published' => $cnt("SELECT COUNT(*) FROM games WHERE status = 'published'"),
    'pending'   => $cnt("SELECT COUNT(*) FROM games WHERE status = 'pending'"),
    'draft'     => $cnt("SELECT COUNT(*) FROM games WHERE status = 'draft'"),
    'rejected'  => $cnt("SELECT COUNT(*) FROM games WHERE status = 'rejected'"),
    'suspended' => $cnt("SELECT COUNT(*) FROM games WHERE status = 'suspended'"),
    'pinned'    => $cnt("SELECT COUNT(*) FROM games WHERE pinned = 1"),
    'users'     => $cnt("SELECT COUNT(*) FROM users"),
    'open_reports' => $cnt("SELECT COUNT(*) FROM reports WHERE status = 'open'"),
    'total_views' => $cnt("SELECT COALESCE(SUM(views),0) FROM games"),
    'total_plays' => $cnt("SELECT COALESCE(SUM(play_clicks),0) FROM games"),
    'games_total'  => $cnt("SELECT COUNT(*) FROM games"),
];
$stats['developers'] = $cnt("SELECT COUNT(*) FROM developers");
$stats['articles'] = $cnt("SELECT COUNT(*) FROM articles");

$pinned = [];
$r = $m->query("SELECT g.id, g.slug, g.title, g.cover, g.views, g.play_clicks, g.base_likes, d.name AS developer_name, c.name AS category_name
    FROM games g
    LEFT JOIN developers d ON d.slug = g.developer_slug
    LEFT JOIN categories c ON c.slug = g.category_slug
    WHERE g.pinned = 1 ORDER BY g.updated_at DESC");
while ($row = $r->fetch_assoc()) $pinned[] = $row;

$activity = [];
$r = $m->query("SELECT user_name, action, target, detail, created_at FROM activity_log ORDER BY id DESC LIMIT 10");
while ($row = $r->fetch_assoc()) $activity[] = $row;

json_out(true, ['stats' => $stats, 'pinned' => $pinned, 'activity' => $activity, 'user' => $u]);
