import { AdminShell } from "@/components/admin/admin-shell";

export default function Page() {
  return (
    <AdminShell
      title="Devocionales"
      description="Borradores, revisión pastoral y publicación de devocionales. (Fase 5)"
    >
      <div className="rounded-xl border border-dashed border-border bg-surface-alt p-8 text-sm text-muted">
        Módulo base preparado. La funcionalidad se implementará en la fase indicada.
      </div>
    </AdminShell>
  );
}