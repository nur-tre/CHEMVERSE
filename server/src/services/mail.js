import nodemailer from 'nodemailer';
import { env, isDev } from '../config/env.js';

let transporter = null;

export const isMailConfigured = () => Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

const getTransporter = () => {
  if (!isMailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    });
  }
  return transporter;
};

const baseTemplate = (title, body, code) => `
<!DOCTYPE html>
<html><body style="margin:0;padding:32px;background:#f5f6fa;font-family:Arial,sans-serif;color:#111827">
  <div style="max-width:560px;margin:auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;padding:32px">
    <h1 style="font-size:22px;margin:0 0 16px">ClassHub</h1>
    <h2 style="font-size:18px;margin:0 0 12px">${title}</h2>
    <p style="font-size:14px;line-height:1.6;color:#4b5563">${body}</p>
    ${code ? `<div style="margin:24px 0;padding:18px;background:#f3f0ff;border:1px solid #ddd6fe;border-radius:12px;text-align:center;font-size:32px;letter-spacing:8px;font-weight:700;color:#6d28d9">${code}</div>` : ''}
    <p style="font-size:12px;color:#9ca3af;margin-top:24px">If you did not request this, you can safely ignore this email.</p>
  </div>
</body></html>`;

export const sendMail = async ({ to, subject, html }) => {
  const transport = getTransporter();
  if (transport) {
    await transport.sendMail({ from: env.smtpFrom, to, subject, html });
    return { delivered: true, mode: 'smtp' };
  }
  // Development fallback: never pretend an email was delivered. The API
  // includes the code in the response in development so flows are testable.
  console.log(`\n[ClassHub Mail — DEV MODE, not delivered]\nTo: ${to}\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}\n`);
  return { delivered: false, mode: 'development-console' };
};

export const sendVerificationEmail = (to, code) =>
  sendMail({
    to,
    subject: 'Verify your ClassHub email',
    html: baseTemplate('Verify your email', 'Enter this 6-digit code to activate your ClassHub student account. The code expires shortly.', code),
  });

export const sendPasswordResetEmail = (to, code) =>
  sendMail({
    to,
    subject: 'Reset your ClassHub password',
    html: baseTemplate('Reset your password', 'Enter this 6-digit code to choose a new password. The code expires shortly.', code),
  });

export const sendWelcomeEmail = (to, name) =>
  sendMail({
    to,
    subject: 'Welcome to ClassHub',
    html: baseTemplate('Welcome aboard, ' + name, 'Your email is verified. ChunmadimAI and all learning tools are ready for you.'),
  });

export const mailStatus = () => ({
  configured: isMailConfigured(),
  mode: isMailConfigured() ? 'smtp' : 'development-console',
  from: env.smtpFrom,
});
