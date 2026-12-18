import { NextResponse } from "next/server";
import os from "os";
import pool from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE state = 'active') AS active,
        COUNT(*) AS total
      FROM pg_stat_activity
      WHERE datname = current_database()
    `);

    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();

    return NextResponse.json({
      cpuLoad: os.loadavg()[0],
      memoryUsed: totalMemory - freeMemory,
      memoryTotal: totalMemory,
      memoryPercent: Number(
        (((totalMemory - freeMemory) / totalMemory) * 100).toFixed(1)
      ),
      activeConnections: Number(result.rows[0].active),
      totalConnections: Number(result.rows[0].total),
      processMemory: process.memoryUsage().rss,
    });
  } catch {
    return NextResponse.json({ error: "No se pudieron obtener las métricas" }, { status: 500 });
  }
}
