import "server-only";

import { parseEnv } from "@neon/env";
import { Pool, type QueryResultRow } from "pg";

import config from "../../neon";

const globalForPg = globalThis as typeof globalThis & {
  __neonPool?: Pool;
};

function connectionStringForPg(databaseUrl: string) {
  // node-postgres currently treats sslmode=require as verify-full and warns
  // that the alias will change. Keep today's stricter check explicit.
  return databaseUrl.replace("sslmode=require", "sslmode=verify-full");
}

function getPool() {
  if (!globalForPg.__neonPool) {
    const { postgres } = parseEnv(config, ["DATABASE_URL"]);
    const pool = new Pool({
      connectionString: connectionStringForPg(postgres.databaseUrl),
      max: 10,
    });
    pool.on("error", (error) => {
      console.error("Unexpected Postgres pool error", error);
    });
    globalForPg.__neonPool = pool;
  }

  return globalForPg.__neonPool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  values?: unknown[],
) {
  return getPool().query<T>(text, values);
}

export async function getDatabaseStatus() {
  const result = await query<{ ok: number; database: string }>(
    "select 1 as ok, current_database() as database",
  );
  const row = result.rows[0];

  if (!row) {
    throw new Error("Postgres returned no status row");
  }

  return row;
}
