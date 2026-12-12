
import { createAdminClient } from "@/lib/supabase/admin";

type AuditInput = {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  severity?: "info" | "warning" | "critical";
  metadata?: Record<string, unknown>;
};

export async function logAudit(input: AuditInput) {
  try {
    const admin = createAdminClient();
    await admin.from("audit_logs").insert({
      actor_user_id: input.actorUserId ?? null,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      severity: input.severity ?? "info",
      metadata: input.metadata ?? {},
    });
  } catch {
    // No bloquear la operaciÃ³n principal por falla de auditorÃ­a; queda logueado en servidor.
    console.error("[audit] failed", input.action, input.entityType);
  }
}
