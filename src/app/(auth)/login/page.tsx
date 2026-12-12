import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/login-form";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Acceso",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; next?: string; error?: string }>;
}) {
  const { configured } = getSupabaseEnv();
  const params = await searchParams;
  const next = params.next && params.next.startsWith("/") ? params.next : "/admin";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">Jesús es Rey</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-foreground">Acceso al panel</h1>
        <p className="mt-3 text-sm text-muted">
          Ingreso para el equipo autorizado.
        </p>

        {!configured ? (
          <div className="mt-6 rounded-md border border-border bg-surface-alt p-4 text-sm text-muted">
            <p className="font-medium text-foreground">Supabase no está configurado.</p>
            <p className="mt-2">
              Cargá <code>NEXT_PUBLIC_SUPABASE_URL</code> y <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> en <code>.env.local</code> para habilitar el acceso.
            </p>
          </div>
        ) : (
          <LoginForm nextPath={next} />
        )}

        {params.error ? (
          <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {params.error === "invalid" ? "Credenciales inválidas o acceso no disponible." : "No se pudo iniciar sesión."}
          </p>
        ) : null}

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-muted underline decoration-border underline-offset-4 hover:text-foreground">Volver al sitio</Link>
        </p>
      </div>
    </main>
  );
}
