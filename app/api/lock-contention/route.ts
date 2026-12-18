import { NextResponse } from "next/server";
import pool from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const connections = Math.max(1, Math.min(10, Number(body.connections) || 2));
    const duration = Math.max(1, Math.min(30, Number(body.duration) || 5));
    const end = Date.now() + duration * 1000;

    let successful = 0;
    let failed = 0;

    const worker = async () => {
      while (Date.now() < end) {
        const client = await pool.connect();

        try {
          await client.query("BEGIN");
          await client.query(
            "SELECT id FROM tabla_bloqueo WHERE id = 1 FOR UPDATE"
          );
          await client.query("SELECT pg_sleep(0.2)");
          await client.query(
            "UPDATE tabla_bloqueo SET valor = valor + 1 WHERE id = 1"
          );
          await client.query("COMMIT");
          successful++;
        } catch {
          await client.query("ROLLBACK").catch(() => {});
          failed++;
        } finally {
          client.release();
        }
      }
    };

    await Promise.all(Array.from({ length: connections }, () => worker()));

    return NextResponse.json({
      success: true,
      successful,
      failed,
      duration,
      connections,
    });
  } catch {
    return NextResponse.json({ error: "Error en Lock Contention" }, { status: 400 });
  }
}
