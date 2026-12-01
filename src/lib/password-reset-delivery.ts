import nodemailer from 'nodemailer';

interface PasswordResetDelivery {
  smsSent: boolean;
}

function isTwilioConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER
  );
}

async function sendSms(phone: string, code: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID!;
  const authToken = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.TWILIO_FROM_NUMBER!;
  const normalizedPhone = phone.replace(/[\s()-]/g, '');

  if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
    throw new Error('The saved phone number must use international format, such as +85512345678.');
  }

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        From: from,
        To: normalizedPhone,
        Body: `Your NOMZY password reset code is ${code}. It expires in 10 minutes.`,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`SMS provider returned HTTP ${response.status}.`);
  }
}

export async function sendPasswordResetCode(
  email: string,
  phone: string,
  code: string
): Promise<PasswordResetDelivery> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !password || !from || !Number.isInteger(port) || port < 1) {
    throw new Error('SMTP is not fully configured for password-reset email.');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: { user, pass: password },
  });

  await transporter.sendMail({
    from,
    to: email,
    subject: 'Your NOMZY password reset code',
    text: `Your NOMZY password reset code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
    html: `<p>Your NOMZY password reset code is <strong>${code}</strong>.</p><p>It expires in 10 minutes. If you did not request this, you can ignore this email.</p>`,
  });

  if (!phone || !isTwilioConfigured()) {
    return { smsSent: false };
  }

  try {
    await sendSms(phone, code);
    return { smsSent: true };
  } catch (error) {
    console.error('Password reset SMS delivery failed:', error);
    return { smsSent: false };
  }
}
