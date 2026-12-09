import { env } from '../config/env.js';

export const sendSmsCode = async (phone, code) => {
  if (env.smsProvider === 'twilio' && env.twilioSid && env.twilioToken && env.twilioPhone) {
    const auth = Buffer.from(`${env.twilioSid}:${env.twilioToken}`).toString('base64');
    const body = new URLSearchParams({ To: phone, From: env.twilioPhone, Body: `CHEMVERSE verification code: ${code}` });
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.twilioSid}/Messages.json`, {
      method: 'POST', headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body,
    });
    if (!res.ok) throw new Error(`SMS provider error: ${res.status}`);
    return { delivered: true };
  }
  console.log(`\n[CHEMVERSE SMS — DEV, not delivered]\nTo: ${phone}\nCode: ${code}\n`);
  return { delivered: false };
};

export const smsStatus = () => ({
  configured: env.smsProvider === 'twilio' && Boolean(env.twilioSid && env.twilioToken && env.twilioPhone),
  mode: env.smsProvider,
});
