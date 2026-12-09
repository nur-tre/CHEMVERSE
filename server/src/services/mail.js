import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;
const configured = () => env.smtpUser && env.smtpPass;
const get = () => {
  if (!configured()) return null;
  if (!transporter) transporter = nodemailer.createTransport({ host: env.smtpHost, port: env.smtpPort, secure: env.smtpPort === 465, auth: { user: env.smtpUser, pass: env.smtpPass } });
  return transporter;
};

const html = (title, code) => `<div style="font-family:Arial;background:#faf8f3;padding:32px"><div style="max-width:520px;margin:auto;background:#fff;border:1px solid #e5e7eb;border-radius:20px;padding:32px"><h1 style="color:#064e3b;font-size:22px">CHEMVERSE</h1><h2>${title}</h2><div style="font-size:34px;letter-spacing:10px;font-weight:700;color:#047857;padding:18px;background:#ecfdf5;border-radius:14px;text-align:center">${code}</div><p style="color:#64748b;font-size:12px">This code expires in ${env.codeExpiryMinutes} minutes.</p></div></div>`;

export const sendCode = async (to, code, subject = 'Your CHEMVERSE code') => {
  const t = get();
  if (t) { await t.sendMail({ from: env.smtpFrom, to, subject, html: html(subject, code) }); return { delivered: true }; }
  console.log(`\n[CHEMVERSE MAIL — DEV, not delivered]\nTo: ${to}\nCode: ${code}\n`);
  return { delivered: false };
};

export const mailStatus = () => ({ configured: Boolean(configured()), mode: configured() ? 'smtp' : 'development-console' });
