import { AdminShell } from "@/components/admin/admin-shell";

const cards = [
  { label: "Páginas y contenido", value: "Pendiente", note: "CMS en Fase 3" },
  { label: "Próximos eventos", value: "2", note: "Horarios base precargados" },
  { label: "Devocionales", value: "0", note: "Flujo editorial en Fase 5" },
  { label: "Peticiones de oración", value: "Privado", note: "Acceso con permiso (Fase 4)" },
];

export default function AdminDashboardPage() {
  return (
    <AdminShell
      title="Resumen"
      description="Vista general del sitio. Este panel estará protegido por autenticación y permisos granulares en la Fase 2."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-surface-alt p-5">
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-foreground">{card.value}</p>
            <p className="mt-2 text-xs text-muted">{card.note}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-xl border border-dashed border-border p-6 text-sm text-muted">
        Las acciones sensibles (roles, ofrendas, peticiones, notificaciones) requerirán sesión autenticada, permisos de servidor y políticas RLS.
      </div>
    </AdminShell>
  );
}