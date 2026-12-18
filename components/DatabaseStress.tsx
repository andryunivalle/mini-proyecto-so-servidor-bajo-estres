"use client";

import { useState } from "react";

type Module = "query-flood" | "insert-flood" | "lock-contention";

type Result = {
  success?: boolean;
  successful?: number;
  inserted?: number;
  failed?: number;
  duration?: number;
  connections?: number;
  batch?: number;
  message?: string;
  error?: string;
};

export default function DatabaseStress() {
  const [connections, setConnections] = useState(2);
  const [duration, setDuration] = useState(5);
  const [batch, setBatch] = useState(10);
  const [loading, setLoading] = useState<Module | null>(null);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const runTest = async (module: Module) => {
    setLoading(module);
    setErrors((previous) => ({ ...previous, [module]: "" }));

    try {
      const response = await fetch(`/api/${module}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          connections,
          duration,
          ...(module === "insert-flood" ? { batch } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.message || "No se pudo ejecutar la prueba");
      }

      setResults((previous) => ({
        ...previous,
        [module]: data,
      }));
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        [module]: error instanceof Error ? error.message : "Error inesperado",
      }));
    } finally {
      setLoading(null);
    }
  };

  const modules: { id: Module; title: string; description: string }[] = [
    {
      id: "query-flood",
      title: "Query Flood",
      description: "Ejecuta consultas y operaciones de agregación en PostgreSQL.",
    },
    {
      id: "insert-flood",
      title: "Insert Flood",
      description: "Genera inserciones masivas de registros en la base de datos.",
    },
    {
      id: "lock-contention",
      title: "Lock Contention",
      description: "Simula transacciones que compiten por bloquear registros.",
    },
  ];

  return (
    <section className="mt-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Pruebas de estrés de PostgreSQL</h2>
        <p className="text-gray-500">
          Configura los parámetros y ejecuta cada prueba desde el dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border p-5 md:grid-cols-3">
        <label className="flex flex-col gap-2">
          Conexiones
          <input
            type="number"
            min="1"
            max="10"
            value={connections}
            onChange={(e) =>
              setConnections(Math.min(10, Math.max(1, Number(e.target.value))))
            }
            className="rounded-lg border p-2"
          />
        </label>

        <label className="flex flex-col gap-2">
          Duración (segundos)
          <input
            type="number"
            min="1"
            max="30"
            value={duration}
            onChange={(e) =>
              setDuration(Math.min(30, Math.max(1, Number(e.target.value))))
            }
            className="rounded-lg border p-2"
          />
        </label>

        <label className="flex flex-col gap-2">
          Lote de inserción
          <input
            type="number"
            min="1"
            max="100"
            value={batch}
            onChange={(e) =>
              setBatch(Math.min(100, Math.max(1, Number(e.target.value))))
            }
            className="rounded-lg border p-2"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {modules.map((module) => {
          const result = results[module.id];

          return (
            <div key={module.id} className="rounded-xl border p-5 shadow-sm">
              <h3 className="text-lg font-bold">{module.title}</h3>

              <p className="my-3 text-sm text-gray-500">
                {module.description}
              </p>

              <button
                onClick={() => runTest(module.id)}
                disabled={loading !== null}
                className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                {loading === module.id ? "Ejecutando..." : "Iniciar prueba"}
              </button>

              {errors[module.id] && (
                <p className="mt-3 text-sm text-red-600">
                  Error: {errors[module.id]}
                </p>
              )}

              {result && (
                <div className="mt-4 space-y-2 rounded-lg bg-gray-100 p-3 text-sm text-gray-800">
                  <p className="font-semibold text-green-700">
                    Prueba completada
                  </p>

                  {module.id === "insert-flood" ? (
                    <p>Registros insertados: {result.inserted ?? 0}</p>
                  ) : (
                    <p>Operaciones exitosas: {result.successful ?? 0}</p>
                  )}

                  <p>Fallidas: {result.failed ?? 0}</p>
                  <p>Duración: {result.duration ?? 0} segundos</p>
                  <p>Conexiones: {result.connections ?? 0}</p>

                  {module.id === "insert-flood" && (
                    <p>Lote: {result.batch ?? batch}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
