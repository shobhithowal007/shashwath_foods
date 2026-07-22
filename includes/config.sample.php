<?php
// Copy this file to "config.php" and fill in real values.
// config.php is gitignored so real credentials never get committed.

return [
    // SMTP account used to SEND mail (the mailbox that authenticates with the SMTP server)
    'smtp_host'       => 'smtp.gmail.com',
    'smtp_port'       => 587,
    'smtp_encryption' => 'tls', // 'tls' or 'ssl'
    'smtp_username'   => 'your-sending-account@gmail.com',
    'smtp_password'   => 'your-app-password',

    // Name shown as the sender on both emails
    'from_name'       => 'Shashwath Dairy Pvt. Ltd.',

    // Business inbox that receives the enquiry notification
    'notify_to'       => 'info@shashwath.in',

    // Address used in Reply-To so replies go to the business, not the SMTP test account
    'reply_to'        => 'info@shashwath.in',
];
