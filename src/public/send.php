<?php
/**
 * Lead form handler for prestyzhbud.com (static build).
 * Receives POST from the site's forms and e-mails it to the company.
 * Responds with JSON: {"ok":true} or {"ok":false,"error":"..."}.
 */
declare(strict_types=1);

const TO_EMAIL   = 'prestyzhbud@gmail.com';
const FROM_EMAIL = 'no-reply@prestyzhbud.com';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'Method not allowed']);
}

// Same-site check (best effort)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !preg_match('~^https?://(www\.)?prestyzhbud\.com$~i', $origin) && !preg_match('~^https?://(localhost|127\.0\.0\.1)(:\d+)?$~', $origin)) {
    respond(403, ['ok' => false, 'error' => 'Forbidden']);
}

// Honeypot: bots fill the hidden "website" field
if (!empty($_POST['website'])) {
    respond(200, ['ok' => true]);
}

$clean = static function (string $key, int $max): string {
    $v = trim((string)($_POST[$key] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
};

$name      = $clean('name', 80);
$phone     = $clean('phone', 20);
$email     = $clean('email', 120);
$message   = $clean('message', 2000);
$equipment = $clean('equipment', 120);
$source    = $clean('source', 200);

$digits = preg_replace('/\D+/', '', $phone);
if ($name === '' || strlen($digits) < 10 || strlen($digits) > 13) {
    respond(422, ['ok' => false, 'error' => 'Перевірте імʼя та телефон']);
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, ['ok' => false, 'error' => 'Перевірте email']);
}

// Simple rate limit: 1 request / 20 s per IP
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$lock = sys_get_temp_dir() . '/pb_form_' . md5($ip);
if (is_file($lock) && (time() - (int)@filemtime($lock)) < 20) {
    respond(429, ['ok' => false, 'error' => 'Забагато запитів. Спробуйте за хвилину.']);
}
@touch($lock);

$lines = [
    'Нова заявка з сайту prestyzhbud.com',
    '',
    'Імʼя: ' . $name,
    'Телефон: ' . $phone,
];
if ($email !== '')     $lines[] = 'Email: ' . $email;
if ($equipment !== '') $lines[] = 'Техніка: ' . $equipment;
if ($message !== '')   { $lines[] = ''; $lines[] = 'Повідомлення:'; $lines[] = $message; }
$lines[] = '';
$lines[] = 'Джерело: ' . ($source !== '' ? $source : '—');
$lines[] = 'Дата: ' . date('d.m.Y H:i');

$subject = '=?UTF-8?B?' . base64_encode('Заявка з сайту: ' . $name) . '?=';
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: =?UTF-8?B?' . base64_encode('Сайт Престижбуд') . '?= <' . FROM_EMAIL . '>',
];
if ($email !== '') {
    $headers[] = 'Reply-To: ' . $email;
}

$sent = @mail(TO_EMAIL, $subject, implode("\n", $lines), implode("\r\n", $headers));
if (!$sent) {
    respond(500, ['ok' => false, 'error' => 'Не вдалося надіслати. Зателефонуйте нам, будь ласка.']);
}
respond(200, ['ok' => true]);
