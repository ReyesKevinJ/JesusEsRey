import { AdminShell } from "@/components/admin/admin-shell";

export default function Page() {
  return (
    <AdminShell
      title="Páginas"
      description="Editar páginas, bloques y secciones del sitio público. (Fase 3)"
    >
      <div className="rounded-xl border border-dashed border-border bg-surface-alt p-8 text-sm text-muted">
        Módulo base preparado. La funcionalidad se implementará en la fase indicada.
      </div>
    </AdminShell>
  );
}