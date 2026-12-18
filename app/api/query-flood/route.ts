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
        try {
          await pool.query(`
            SELECT categoria, COUNT(*) AS cantidad,
                   AVG(valor) AS promedio, SUM(valor) AS total
            FROM registros_prueba
            GROUP BY categoria
            ORDER BY cantidad DESC
          `);
          successful++;
        } catch {
          failed++;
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
    return NextResponse.json({ error: "Error en Query Flood" }, { status: 400 });
  }
}
