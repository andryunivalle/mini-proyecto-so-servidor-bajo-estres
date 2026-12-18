import { NextResponse } from "next/server";
import pool from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const connections = Math.max(1, Math.min(10, Number(body.connections) || 2));
    const duration = Math.max(1, Math.min(30, Number(body.duration) || 5));
    const batch = Math.max(1, Math.min(1000, Number(body.batch) || 100));
    const end = Date.now() + duration * 1000;

    let successful = 0;
    let failed = 0;

    const worker = async () => {
      while (Date.now() < end) {
        try {
          const result = await pool.query(`
            INSERT INTO registros_prueba (categoria, valor, descripcion)
            SELECT 'Insert Flood',
                   (random() * 1000)::NUMERIC(12,2),
                   'Registro generado por prueba de estrés'
            FROM generate_series(1, $1)
          `, [batch]);

          successful += result.rowCount || 0;
        } catch {
          failed++;
        }
      }
    };

    await Promise.all(Array.from({ length: connections }, () => worker()));

    return NextResponse.json({
      success: true,
      inserted: successful,
      failed,
      duration,
      connections,
      batch,
    });
  } catch {
    return NextResponse.json({ error: "Error en Insert Flood" }, { status: 400 });
  }
}
