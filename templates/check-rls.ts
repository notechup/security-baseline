// Fails (exit 1) if any table in the public schema lacks row-level security or has no
// policy (docs/security.md sections 1 and 4). Prints table names only, never data.
// Usage: DATABASE_URL=... pnpm db:check-rls
import "dotenv/config";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const sql = postgres(url, { max: 1 });

try {
  const rows = await sql<{ table: string; rls: boolean; policies: number }[]>`
    select c.relname as table, c.relrowsecurity as rls, count(p.polname)::int as policies
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    left join pg_policy p on p.polrelid = c.oid
    where n.nspname = 'public' and c.relkind in ('r', 'p') and c.relname not like '\\_\\_drizzle%'
    group by c.relname, c.relrowsecurity
    order by c.relname`;
  const bad = rows.filter((r) => !r.rls || r.policies === 0);
  for (const r of bad) {
    console.error(`FAIL public.${r.table}: ${!r.rls ? "row-level security is off" : "no policy"}`);
  }
  if (bad.length > 0) process.exitCode = 1;
  else console.log(`OK: all ${rows.length} tables in public have row-level security and a policy`);
} finally {
  await sql.end();
}
