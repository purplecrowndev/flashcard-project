import { getDatabaseStatus } from "@/lib/db";

export async function GET() {
  const status = await getDatabaseStatus();

  return Response.json({
    ok: status.ok === 1,
    database: status.database,
  });
}
