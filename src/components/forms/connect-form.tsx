"use client";

import { useActionState } from "react";
import { submitConnectAction, type ActionState } from "@/lib/actions/public-forms";

const initialState: ActionState = { ok: false, message: "" };

export function ConnectForm() {
  const [state, formAction, pending] = useActionState(submitConnectAction, initialState);

  return (
    <form className="space-y-5" action={formAction}>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">No completar este campo</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-foreground">Nombre <span className="text-brand-red">*</span></label>
        <input id="name" name="name" type="text" required autoComplete="name" maxLength={120} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" />
      </div>
      <div>
        <label htmlFor="contact" className="block text-sm font-medium text-foreground">WhatsApp o email <span className="text-brand-red">*</span></label>
        <input id="contact" name="contact" type="text" required maxLength={200} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-foreground">Mensaje (opcional)</label>
        <textarea id="message" name="message" rows={3} maxLength={1000} className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" placeholder="¿Cómo podemos ayudarte?" />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>Acepto que la iglesia Jesús es Rey use estos datos para contactarme. Podré pedir su corrección o eliminación.</span>
      </label>
      {state.message ? (
        <p role="status" className={`rounded-md border px-3 py-2 text-sm ${state.ok ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}>
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="inline-flex rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90 disabled:opacity-60">
        {pending ? "Enviando..." : "Enviar"}
      </button>
    </form>
  );
}
