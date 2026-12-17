<?php
// Contact form handler: validates input, saves to data/messages.log, optionally emails you.
header('Content-Type: application/json; charset=utf-8');

const ADMIN_EMAIL = '';   // put your email here to also receive mail, e.g. 'you@example.com'
const LOG_FILE    = __DIR__ . '/../data/messages.log';

function reply(bool $ok, string $message, int $code = 200): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(false, 'Invalid request.', 405);
if (!empty($_POST['website'])) reply(true, 'Thanks! We will reply soon.');   // honeypot: bots fill this

$clean = fn(string $k, int $max) => mb_substr(trim(strip_tags($_POST[$k] ?? '')), 0, $max);
$name    = $clean('name', 80);
$email   = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$course  = $clean('course', 80);
$message = $clean('message', 2000);

if ($name === '' || !$email || $message === '') reply(false, 'Please fill in all required fields.', 422);

// basic rate limit: 1 message per 20 seconds per session
session_start();
if (isset($_SESSION['last']) && time() - $_SESSION['last'] < 20) reply(false, 'Please wait a few seconds before sending again.', 429);
$_SESSION['last'] = time();

$line = json_encode(['time' => date('c'), 'name' => $name, 'email' => $email, 'course' => $course, 'message' => $message], JSON_UNESCAPED_UNICODE) . PHP_EOL;
if (@file_put_contents(LOG_FILE, $line, FILE_APPEND | LOCK_EX) === false) reply(false, 'Server could not save your message.', 500);

if (ADMIN_EMAIL !== '') {
    $headers = 'From: no-reply@' . preg_replace('/[^a-z0-9.-]/i', '', $_SERVER['SERVER_NAME'] ?? 'localhost') . "\r\nReply-To: " . $email;
    @mail(ADMIN_EMAIL, 'CyberLab contact: ' . $course, "From: $name <$email>\n\n$message", $headers);
}
reply(true, 'Thanks! We will reply soon.');
