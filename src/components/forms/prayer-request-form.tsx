"use client";

import { useActionState } from "react";
import { submitPrayerRequestAction, type ActionState } from "@/lib/actions/public-forms";

const initialState: ActionState = { ok: false, message: "" };

export function PrayerRequestForm() {
  const [state, formAction, pending] = useActionState(submitPrayerRequestAction, initialState);

  return (
    <form className="space-y-5" action={formAction}>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">No completar este campo</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-foreground">Nombre (opcional)</label>
        <input id="name" name="name" type="text" autoComplete="name" maxLength={120} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" />
      </div>
      <div>
        <label htmlFor="contact" className="block text-sm font-medium text-foreground">Contacto (opcional)</label>
        <input id="contact" name="contact" type="text" maxLength={200} placeholder="Teléfono o email" className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" />
        <p className="mt-2 text-xs text-muted">Solo si querés que podamos contactarte. No es obligatorio.</p>
      </div>
      <div>
        <label htmlFor="request" className="block text-sm font-medium text-foreground">Pedido de oración <span className="text-brand-red">*</span></label>
        <textarea id="request" name="request" required minLength={5} maxLength={5000} rows={5} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="privacy" required className="mt-1" />
        <span>Acepto que este pedido sea recibido de forma privada por el equipo autorizado de la iglesia. No se publicará.</span>
      </label>
      <p className="text-xs text-muted">Tu pedido no se publica ni se comparte públicamente.</p>
      {state.message ? (
        <p role="status" className={`rounded-md border px-3 py-2 text-sm ${state.ok ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}>
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="inline-flex rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90 disabled:opacity-60">
        {pending ? "Enviando..." : "Enviar pedido"}
      </button>
    </form>
  );
}
