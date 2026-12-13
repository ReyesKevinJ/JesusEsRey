import { afterEach, describe, expect, it } from "vitest";
import { isEmailConfigured, isPushConfigured, isWhatsAppConfigured } from "@/lib/notifications/env";

const keys = [
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "TWILIO_ACCOUNT_SID",
  "TWILIO_AUTH_TOKEN",
  "TWILIO_WHATSAPP_FROM",
  "NEXT_PUBLIC_VAPID_PUBLIC_KEY",
  "VAPID_PRIVATE_KEY",
  "VAPID_SUBJECT",
] as const;

afterEach(() => {
  for (const key of keys) delete process.env[key];
});

describe("notification env helpers", () => {
  it("no reporta canales configurados sin credenciales", () => {
    expect(isEmailConfigured()).toBe(false);
    expect(isWhatsAppConfigured()).toBe(false);
    expect(isPushConfigured()).toBe(false);
  });

  it("detecta Resend configurado", () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.EMAIL_FROM = "no-reply@example.com";
    expect(isEmailConfigured()).toBe(true);
  });

  it("detecta Twilio WhatsApp configurado", () => {
    process.env.TWILIO_ACCOUNT_SID = "AC123";
    process.env.TWILIO_AUTH_TOKEN = "token";
    process.env.TWILIO_WHATSAPP_FROM = "whatsapp:+14155238886";
    expect(isWhatsAppConfigured()).toBe(true);
  });

  it("detecta Push configurado", () => {
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY = "public";
    process.env.VAPID_PRIVATE_KEY = "private";
    process.env.VAPID_SUBJECT = "mailto:test@example.com";
    expect(isPushConfigured()).toBe(true);
  });
});
