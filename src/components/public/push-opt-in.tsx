"use client";

import { useState } from "react";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export function PushOptIn() {
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  async function subscribe() {
    setBusy(true); setStatus("");
    try {
      if (!publicKey) { setStatus("Notificaciones push no configuradas todavía."); return; }
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) { setStatus("Este navegador no soporta notificaciones push."); return; }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") { setStatus("No se activaron las notificaciones."); return; }
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
      const json = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys, topic: "devotionals", consent: true }),
      });
      setStatus(res.ok ? "Listo. Te avisaremos cuando haya un nuevo devocional." : "No se pudo guardar la suscripción.");
    } catch {
      setStatus("No se pudo activar la notificación.");
    } finally { setBusy(false); }
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h3 className="font-display text-xl font-semibold text-foreground">Recibir devocionales</h3>
      <p className="mt-2 text-sm text-muted">Activá notificaciones en este dispositivo. Podés desactivarlas cuando quieras desde tu navegador.</p>
      <button type="button" onClick={subscribe} disabled={busy} className="mt-4 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:opacity-90 disabled:opacity-60">
        {busy ? "Activando..." : "Activar notificaciones"}
      </button>
      {status ? <p className="mt-3 text-sm text-muted">{status}</p> : null}
    </div>
  );
}
