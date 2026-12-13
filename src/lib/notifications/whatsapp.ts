type SendResult = { ok: boolean; provider: string; id?: string; error?: string; skipped?: boolean };

export async function sendWhatsAppTemplate(input: { to: string; contentSid: string; contentVariables?: Record<string, string> }): Promise<SendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM; // e.g. whatsapp:+14155238886
  if (!sid || !token || !from) return { ok: false, provider: "twilio_whatsapp", skipped: true, error: "Twilio WhatsApp no configurado" };

  const to = input.to.startsWith("whatsapp:") ? input.to : `whatsapp:${input.to}`;
  const body = new URLSearchParams();
  body.set("From", from);
  body.set("To", to);
  body.set("ContentSid", input.contentSid);
  if (input.contentVariables) body.set("ContentVariables", JSON.stringify(input.contentVariables));

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
  if (!res.ok) return { ok: false, provider: "twilio_whatsapp", error: data.message || `HTTP ${res.status}` };
  return { ok: true, provider: "twilio_whatsapp", id: data.sid };
}
