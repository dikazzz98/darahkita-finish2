const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verify transporter connection
const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log('Email service ready to send messages');
    return true;
  } catch (error) {
    console.error('Email service error:', error);
    return false;
  }
};

// Send verification email
const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@darahmu.com',
    to: email,
    subject: 'Verifikasi Email - darahmu',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background: #dc2626; 
            color: white; 
            text-decoration: none; 
            border-radius: 5px;
            margin: 20px 0;
          }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .warning { background: #fff3cd; border: 1px solid #ffeeba; padding: 10px; border-radius: 5px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✨ darahmu</h1>
            <p>Donor Darah Indonesia</p>
          </div>
          <div class="content">
            <h2>Verifikasi Email Anda</h2>
            <p>Halo,</p>
            <p>Terima kasih telah mendaftar di <strong>darahmu</strong>. Untuk melanjutkan, silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:</p>
            <p style="text-align: center;">
              <a href="${verificationUrl}" class="button">Verifikasi Email</a>
            </p>
            <p>Atau salin tautan berikut ke browser Anda:</p>
            <p><code style="word-break: break-all;">${verificationUrl}</code></p>
            <div class="warning">
              <strong>⚠️ Penting:</strong> Tautan ini akan kadaluarsa dalam 24 jam. Jika Anda tidak membuat akun ini, abaikan email ini.
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 darahmu. All rights reserved.</p>
            <p>Setetes Darah, Sejuta Harapan</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
  
  await transporter.sendMail(mailOptions);
};

// Send reset password email
const sendResetPasswordEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@darahmu.com',
    to: email,
    subject: 'Reset Password - darahmu',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background: #dc2626; 
            color: white; 
            text-decoration: none; 
            border-radius: 5px;
            margin: 20px 0;
          }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .warning { background: #fff3cd; border: 1px solid #ffeeba; padding: 10px; border-radius: 5px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 darahmu</h1>
            <p>Reset Password</p>
          </div>
          <div class="content">
            <h2>Reset Password Akun Anda</h2>
            <p>Halo,</p>
            <p>Kami menerima permintaan untuk mereset password akun Anda di <strong>darahmu</strong>. Klik tombol di bawah ini untuk membuat password baru:</p>
            <p style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </p>
            <p>Atau salin tautan berikut ke browser Anda:</p>
            <p><code style="word-break: break-all;">${resetUrl}</code></p>
            <div class="warning">
              <strong>⚠️ Penting:</strong> Tautan ini akan kadaluarsa dalam 1 jam. Jika Anda tidak meminta reset password, abaikan email ini.
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2024 darahmu. All rights reserved.</p>
            <p>Setetes Darah, Sejuta Harapan</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
  
  await transporter.sendMail(mailOptions);
};

// Send notification email
const sendNotificationEmail = async (email, subject, message, type = 'notification') => {
  const colors = {
    notification: '#3b82f6',
    alert: '#ef4444',
    reminder: '#f59e0b',
    success: '#10b981'
  };
  
  const bgColor = colors[type] || colors.notification;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@darahmu.com',
    to: email,
    subject: `${subject} - darahmu`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: ${bgColor}; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📧 darahmu</h1>
            <p>${subject}</p>
          </div>
          <div class="content">
            <h2>${subject}</h2>
            <p>${message}</p>
            <hr style="margin: 20px 0;">
            <p style="font-size: 12px; color: #666;">Ini adalah email otomatis dari darahmu. Mohon tidak membalas email ini.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 darahmu. All rights reserved.</p>
            <p>Setetes Darah, Sejuta Harapan</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
  
  await transporter.sendMail(mailOptions);
};

// Send bulk notifications
const sendBulkNotifications = async (emails, subject, message, type = 'notification') => {
  const results = [];
  for (const email of emails) {
    try {
      await sendNotificationEmail(email, subject, message, type);
      results.push({ email, success: true });
    } catch (error) {
      results.push({ email, success: false, error: error.message });
    }
  }
  return results;
};

module.exports = {
  transporter,
  verifyConnection,
  sendVerificationEmail,
  sendResetPasswordEmail,
  sendNotificationEmail,
  sendBulkNotifications
};