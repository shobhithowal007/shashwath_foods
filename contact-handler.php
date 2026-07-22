<?php
declare(strict_types=1);

require __DIR__ . '/includes/PHPMailer/Exception.php';
require __DIR__ . '/includes/PHPMailer/PHPMailer.php';
require __DIR__ . '/includes/PHPMailer/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['success' => false, 'message' => 'Method not allowed.']);
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot: real users never fill this hidden field, bots usually do.
if (!empty($data['website'] ?? '')) {
    respond(200, ['success' => true]); // pretend success, drop silently
}

$name    = trim((string)($data['name'] ?? ''));
$email   = trim((string)($data['email'] ?? ''));
$phone   = trim((string)($data['phone'] ?? ''));
$reason  = trim((string)($data['reason'] ?? 'General Enquiry'));
$message = trim((string)($data['message'] ?? ''));

$errors = [];

if ($name === '' || mb_strlen($name) < 2 || mb_strlen($name) > 100) {
    $errors['name'] = 'Please enter your full name (2-100 characters).';
} elseif (!preg_match("/^[\p{L}\s.'-]+$/u", $name)) {
    $errors['name'] = 'Name can only contain letters, spaces, and basic punctuation.';
}

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}

if ($phone !== '') {
    $digitsOnly = preg_replace('/[^0-9]/', '', $phone);
    if (!preg_match('/^[0-9+\s()-]{7,20}$/', $phone) || strlen($digitsOnly) < 7 || strlen($digitsOnly) > 15) {
        $errors['phone'] = 'Please enter a valid phone number.';
    }
}

$allowedReasons = ['General Enquiry', 'Become a Distributor', 'Bulk / Institutional Order', 'Media & Press'];
if (!in_array($reason, $allowedReasons, true)) {
    $reason = 'General Enquiry';
}

if ($message === '' || mb_strlen($message) < 10 || mb_strlen($message) > 2000) {
    $errors['message'] = 'Please enter a message between 10 and 2000 characters.';
}

if (!empty($errors)) {
    respond(422, ['success' => false, 'errors' => $errors]);
}

$configFile = __DIR__ . '/includes/config.php';
if (!is_file($configFile)) {
    error_log('contact-handler: missing includes/config.php');
    respond(500, ['success' => false, 'message' => 'Server is not configured to send email yet.']);
}
$config = require $configFile;

$safeName    = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safeEmail   = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$safePhone   = htmlspecialchars($phone !== '' ? $phone : 'Not provided', ENT_QUOTES, 'UTF-8');
$safeReason  = htmlspecialchars($reason, ENT_QUOTES, 'UTF-8');
$safeMessage = nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8'));

function buildMailer(array $config): PHPMailer
{
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $config['smtp_host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $config['smtp_username'];
    $mail->Password   = $config['smtp_password'];
    $mail->SMTPSecure = $config['smtp_encryption'] === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = (int)$config['smtp_port'];
    $mail->CharSet    = 'UTF-8';
    return $mail;
}

try {
    // 1) Notification email to the business inbox
    $notify = buildMailer($config);
    $notify->setFrom($config['smtp_username'], $config['from_name']);
    $notify->addAddress($config['notify_to']);
    $notify->addReplyTo($email, $name);
    $notify->isHTML(true);
    $notify->Subject = 'New Website Enquiry: ' . $reason;
    $notify->Body = "
        <h2 style=\"color:#C5341A;\">New Contact Form Submission</h2>
        <table cellpadding=\"6\" cellspacing=\"0\" style=\"border-collapse:collapse;\">
            <tr><td><strong>Name</strong></td><td>{$safeName}</td></tr>
            <tr><td><strong>Email</strong></td><td>{$safeEmail}</td></tr>
            <tr><td><strong>Phone</strong></td><td>{$safePhone}</td></tr>
            <tr><td><strong>Reason</strong></td><td>{$safeReason}</td></tr>
        </table>
        <p><strong>Message:</strong><br>{$safeMessage}</p>
    ";
    $notify->AltBody = "New enquiry\nName: $name\nEmail: $email\nPhone: $phone\nReason: $reason\n\n$message";
    $notify->send();

    // 2) Thank-you auto-reply to the visitor
    $reply = buildMailer($config);
    $reply->setFrom($config['smtp_username'], $config['from_name']);
    $reply->addAddress($email, $name);
    $reply->addReplyTo($config['reply_to'], $config['from_name']);
    $reply->isHTML(true);
    $reply->Subject = 'Thanks for contacting Shashwath Dairy!';
    $reply->Body = "
        <div style=\"font-family:Arial,Helvetica,sans-serif; max-width:560px; margin:0 auto;\">
            <div style=\"background:#C5341A; padding:20px; text-align:center;\">
                <h1 style=\"color:#fff; margin:0; font-size:20px;\">Shashwath Dairy Pvt. Ltd.</h1>
            </div>
            <div style=\"padding:24px; border:1px solid #eee; border-top:none;\">
                <p>Hi {$safeName},</p>
                <p>Thank you for reaching out to <strong>Shashwath Dairy</strong>! We've received your message and our team will get back to you within 1-2 business days.</p>
                <p style=\"background:#f9f4ee; padding:14px; border-left:4px solid #C5341A; margin:20px 0;\">
                    <strong>Your message:</strong><br>{$safeMessage}
                </p>
                <p>In the meantime, if it's urgent, feel free to call us at <strong>+91 97664 06629</strong> or reply directly to this email.</p>
                <p style=\"margin-top:30px;\">Warm regards,<br><strong>Team Shashwath Dairy</strong><br>Pune, Maharashtra, India</p>
            </div>
            <div style=\"text-align:center; padding:14px; font-size:12px; color:#999;\">
                &copy; " . date('Y') . " Shashwath Dairy Pvt. Ltd. All Rights Reserved.
            </div>
        </div>
    ";
    $reply->AltBody = "Hi $name,\n\nThank you for reaching out to Shashwath Dairy! We've received your message and our team will get back to you within 1-2 business days.\n\nYour message:\n$message\n\nIf urgent, call us at +91 97664 06629.\n\nWarm regards,\nTeam Shashwath Dairy";
    $reply->send();

    respond(200, ['success' => true, 'message' => "Thanks, {$name}! Your message has been sent — check your inbox for a confirmation."]);
} catch (PHPMailerException $e) {
    error_log('contact-handler mail error: ' . $e->getMessage());
    respond(500, ['success' => false, 'message' => 'Sorry, something went wrong while sending your message. Please try again later or email us directly.']);
}
