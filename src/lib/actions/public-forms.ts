"use server";

import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { connectSchema, prayerRequestSchema } from "@/lib/validators/public-forms";

export type ActionState = { ok: boolean; message: string };

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const hits = new Map<string, { count: number; resetAt: number }>();

function getClientIp(headerList: Headers) {
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headerList.get("x-real-ip") || "unknown";
}

function rateLimit(key: string): boolean {
  const now = Date.now();
  const current = hits.get(key);
  if (!current || current.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_REQUESTS) return false;
  current.count += 1;
  return true;
}

function asString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function hasSpam(formData: FormData) {
  return asString(formData.get("website")).length > 0;
}

export async function submitPrayerRequestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    if (hasSpam(formData)) return { ok: true, message: "Recibimos tu pedido. Gracias por escribirnos." };

    const headerList = await headers();
    const ip = getClientIp(headerList);
    if (!rateLimit(`prayer:${ip}`)) {
      return { ok: false, message: "Hiciste varios intentos en poco tiempo. Esperá unos minutos y volvé a intentar." };
    }

    const parsed = prayerRequestSchema.safeParse({
      name: asString(formData.get("name")),
      contact: asString(formData.get("contact")),
      request: asString(formData.get("request")),
      privacy: formData.get("privacy") === "on",
    });
    if (!parsed.success) {
      return { ok: false, message: "Revisá los datos del formulario e intentá de nuevo." };
    }

    const admin = createAdminClient();
    const { error } = await admin.rpc("submit_prayer_request", {
      p_name: parsed.data.name || null,
      p_contact: parsed.data.contact || null,
      p_request_text: parsed.data.request,
      p_share_identity: false,
    });
    if (error) {
      console.error("[prayer_request] submit failed", error.message);
      return { ok: false, message: "No pudimos guardar tu pedido en este momento. Intentá nuevamente." };
    }

    return { ok: true, message: "Recibimos tu pedido de oración. Lo vamos a tratar con cuidado y confidencialidad." };
  } catch (err) {
    console.error("[prayer_request] unexpected", err);
    return { ok: false, message: "No pudimos guardar tu pedido en este momento. Intentá nuevamente." };
  }
}

export async function submitConnectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    if (hasSpam(formData)) return { ok: true, message: "¡Gracias! Recibimos tus datos." };

    const headerList = await headers();
    const ip = getClientIp(headerList);
    if (!rateLimit(`connect:${ip}`)) {
      return { ok: false, message: "Hiciste varios intentos en poco tiempo. Esperá unos minutos y volvé a intentar." };
    }

    const parsed = connectSchema.safeParse({
      name: asString(formData.get("name")),
      contact: asString(formData.get("contact")),
      message: asString(formData.get("message")),
      consent: formData.get("consent") === "on",
    });
    if (!parsed.success) {
      return { ok: false, message: "Revisá los datos del formulario e intentá de nuevo." };
    }

    const admin = createAdminClient();
    const contact = parsed.data.contact;
    const isEmail = contact.includes("@");
    const { data: person, error: personError } = await admin
      .from("people")
      .insert({
        full_name: parsed.data.name,
        email: isEmail ? contact : null,
        phone: isEmail ? null : contact,
        notes: parsed.data.message ? `Mensaje inicial: ${parsed.data.message}` : null,
      })
      .select("id")
      .single();

    if (personError || !person) {
      console.error("[connect] person insert failed", personError?.message);
      return { ok: false, message: "No pudimos guardar tus datos en este momento. Intentá nuevamente." };
    }

    const { data: cat } = await admin.from("person_categories").select("id").eq("key", "visitor").maybeSingle();
    if (cat?.id) {
      await admin.from("person_category_assignments").insert({ person_id: person.id, category_id: cat.id });
    }

    await admin.from("consents").insert({
      person_id: person.id,
      channel: "contact",
      scope: "contacto_inicial",
      granted: true,
      policy_version: "v1",
      source: "web_connect_form",
      metadata: { ip_hint: "redacted" },
    });

    return { ok: true, message: "¡Gracias! Recibimos tus datos. Nos vamos a contactar con vos." };
  } catch (err) {
    console.error("[connect] unexpected", err);
    return { ok: false, message: "No pudimos guardar tus datos en este momento. Intentá nuevamente." };
  }
}
