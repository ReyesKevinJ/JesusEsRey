type SendResult = { ok: boolean; provider: string; id?: string; error?: string; skipped?: boolean };

export async function sendEmail(input: { to: string; subject: string; text: string; html?: string }): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return { ok: false, provider: "resend", skipped: true, error: "Resend no configurado" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text, html: input.html }),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) return { ok: false, provider: "resend", error: data.message || `HTTP ${res.status}` };
  return { ok: true, provider: "resend", id: data.id };
}
