export function getNotificationEnv() {
  return {
    resendApiKey: process.env.RESEND_API_KEY,
    emailFrom: process.env.EMAIL_FROM,
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID,
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN,
    twilioWhatsappFrom: process.env.TWILIO_WHATSAPP_FROM,
    vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    vapidPrivateKey: process.env.VAPID_PRIVATE_KEY,
    vapidSubject: process.env.VAPID_SUBJECT,
    cronSecret: process.env.CRON_SECRET,
  };
}

export function isEmailConfigured() {
  const e = getNotificationEnv();
  return Boolean(e.resendApiKey && e.emailFrom);
}

export function isWhatsAppConfigured() {
  const e = getNotificationEnv();
  return Boolean(e.twilioAccountSid && e.twilioAuthToken && e.twilioWhatsappFrom);
}

export function isPushConfigured() {
  const e = getNotificationEnv();
  return Boolean(e.vapidPublicKey && e.vapidPrivateKey && e.vapidSubject);
}
