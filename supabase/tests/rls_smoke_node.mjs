-- supabase/tests/rls_smoke_node.mjs
// Smoke test opcional via Supabase REST usando claves (no commitear).
// Uso: node supabase/tests/rls_smoke_node.mjs
// Requiere: NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en entorno.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anon) {
  console.log("SKIP: faltan NEXT_PUBLIC_SUPABASE_URL/NEXT_PUBLIC_SUPABASE_ANON_KEY");
  process.exit(0);
}

const anonClient = createClient(url, anon);

const { data, error } = await anonClient.from("prayer_requests").select("id").limit(1);
if (error) {
  console.log("OK (acceso denegado por RLS/privilegios):", error.message);
  process.exit(0);
}
if (!data || data.length === 0) {
  console.log("OK: anon no recibió filas de prayer_requests");
  process.exit(0);
}
console.error("FALLO: anon pudo leer prayer_requests", data);
process.exit(1);
