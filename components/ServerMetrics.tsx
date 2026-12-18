"use client";

import { useEffect, useState } from "react";

type Metrics = {
  cpuLoad: number;
  memoryUsed: number;
  memoryTotal: number;
  memoryPercent: number;
  activeConnections: number;
  totalConnections: number;
  processMemory: number;
};

export default function ServerMetrics() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadMetrics = async () => {
      try {
        const response = await fetch("/api/metrics", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("No se pudieron obtener las métricas");
        }

        const data = await response.json();

        if (active) {
          setMetrics(data);
          setError("");
        }
      } catch {
        if (active) {
          setError("Error al conectar con el servidor");
        }
      }
    };

    loadMetrics();

    const interval = setInterval(loadMetrics, 3000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const toMB = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1);

  return (
    <section className="mt-8 space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Monitoreo del servidor</h2>
        <p className="text-gray-500">
          Actualización automática cada 3 segundos.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-100 p-3 text-red-700">{error}</p>
      )}

      {!metrics && !error && (
        <p className="text-gray-500">Cargando métricas...</p>
      )}

      {metrics && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border p-5">
            <p className="text-sm text-gray-500">
              Carga promedio del sistema (1 min)
            </p>
            <p className="mt-2 text-3xl font-bold">
              {metrics.cpuLoad.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500">
              Valor de carga, no porcentaje de CPU.
            </p>
          </div>

          <div className="rounded-xl border p-5">
            <p className="text-sm text-gray-500">Memoria utilizada</p>
            <p className="mt-2 text-3xl font-bold">
              {metrics.memoryPercent}%
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {toMB(metrics.memoryUsed)} MB de {toMB(metrics.memoryTotal)} MB
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{
                  width: `${Math.min(100, metrics.memoryPercent)}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border p-5">
            <p className="text-sm text-gray-500">Conexiones PostgreSQL</p>
            <p className="mt-2 text-3xl font-bold">
              {metrics.activeConnections}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Activas de {metrics.totalConnections} conexiones totales
            </p>
          </div>

          <div className="rounded-xl border p-5">
            <p className="text-sm text-gray-500">Memoria del proceso web</p>
            <p className="mt-2 text-3xl font-bold">
              {toMB(metrics.processMemory)} MB
            </p>
            <p className="text-xs text-gray-500">Memoria RAM del proceso Node.js.</p>
          </div>
        </div>
      )}
    </section>
  );
}
