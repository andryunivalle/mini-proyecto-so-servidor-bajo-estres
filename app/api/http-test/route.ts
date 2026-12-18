import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Servidor HTTP funcionando",
    timestamp: new Date().toISOString(),
  });
}
