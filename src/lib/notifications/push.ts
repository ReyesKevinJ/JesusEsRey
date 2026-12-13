import * as webpush from "web-push";

export type PushPayload = { title: string; body: string; url?: string; tag?: string };

let configured = false;
function ensureConfigured() {
  if (configured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return false;
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
  return true;
}

export async function sendPush(subscription: { endpoint: string; p256dh: string; auth: string }, payload: PushPayload) {
  if (!ensureConfigured()) return { ok: false as const, provider: "web_push", skipped: true, error: "Web Push no configurado" };
  try {
    const res = await webpush.sendNotification(
      { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
      JSON.stringify(payload),
      { TTL: 60 * 60 },
    );
    return { ok: true as const, provider: "web_push", id: String(res.statusCode) };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error de push";
    const statusCode = typeof err === "object" && err && "statusCode" in err ? (err as { statusCode?: number }).statusCode : undefined;
    return { ok: false as const, provider: "web_push", error: message, statusCode };
  }
}
