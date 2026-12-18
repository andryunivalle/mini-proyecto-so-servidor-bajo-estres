"use client";

import { useRef, useState } from "react";

export default function HttpFlood() {
  const [conexiones, setConexiones] = useState(5);
  const [duracion, setDuracion] = useState(10);
  const [ejecutando, setEjecutando] = useState(false);
  const [exitosas, setExitosas] = useState(0);
  const [fallidas, setFallidas] = useState(0);
  const [rps, setRps] = useState(0);

  const detener = useRef(false);
  const controladores = useRef<Set<AbortController>>(new Set());

  async function iniciarPrueba() {
    if (ejecutando) return;

    detener.current = false;
    controladores.current.clear();

    setExitosas(0);
    setFallidas(0);
    setRps(0);
    setEjecutando(true);

    const inicio = Date.now();
    const limite = inicio + duracion * 1000;

    let totalExitosas = 0;
    let totalFallidas = 0;

    async function trabajador() {
      while (!detener.current && Date.now() < limite) {
        const controlador = new AbortController();
        controladores.current.add(controlador);

        const tiempoRestante = limite - Date.now();
        const temporizador = setTimeout(
          () => controlador.abort(),
          Math.min(5000, tiempoRestante)
        );

        try {
          const respuesta = await fetch("/api/http-test", {
            method: "GET",
            cache: "no-store",
            signal: controlador.signal,
          });

          if (respuesta.ok) {
            totalExitosas++;
            setExitosas(totalExitosas);
          } else {
            totalFallidas++;
            setFallidas(totalFallidas);
          }
        } catch {
          if (!detener.current && Date.now() < limite) {
            totalFallidas++;
            setFallidas(totalFallidas);
          }
        } finally {
          clearTimeout(temporizador);
          controladores.current.delete(controlador);
        }
      }
    }

    try {
      const trabajadores = [];

      for (let i = 0; i < conexiones; i++) {
        trabajadores.push(trabajador());
      }

      await Promise.all(trabajadores);
    } finally {
      const fin = Date.now();
      const segundos = Math.max((fin - inicio) / 1000, 1);

      setRps(
        Number(((totalExitosas + totalFallidas) / segundos).toFixed(2))
      );

      controladores.current.clear();
      setEjecutando(false);
    }
  }

  function detenerPrueba() {
    detener.current = true;

    controladores.current.forEach((controlador) => {
      controlador.abort();
    });
  }

  return (
    <section
      style={{
        background: "#1e293b",
        border: "1px solid #334155",
        borderRadius: "12px",
        padding: "24px",
        marginTop: "25px",
      }}
    >
      <h2 style={{ fontSize: "22px", marginBottom: "12px" }}>
        HTTP Flood
      </h2>

      <p style={{ color: "#94a3b8", marginBottom: "20px" }}>
        Prueba controlada de solicitudes HTTP contra nuestro propio servidor.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "18px",
          marginBottom: "20px",
        }}
      >
        <label>
          Conexiones simultáneas
          <input
            type="number"
            min="1"
            max="10"
            value={conexiones}
            disabled={ejecutando}
            onChange={(e) =>
              setConexiones(
                Math.max(1, Math.min(10, Number(e.target.value) || 1))
              )
            }
            style={estiloInput}
          />
        </label>

        <label>
          Duración (segundos)
          <input
            type="number"
            min="1"
            max="30"
            value={duracion}
            disabled={ejecutando}
            onChange={(e) =>
              setDuracion(
                Math.max(1, Math.min(30, Number(e.target.value) || 1))
              )
            }
            style={estiloInput}
          />
        </label>
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <button
          onClick={iniciarPrueba}
          disabled={ejecutando}
          style={estiloBoton}
        >
          Iniciar prueba
        </button>

        <button
          onClick={detenerPrueba}
          disabled={!ejecutando}
          style={{
            ...estiloBoton,
            background: ejecutando ? "#dc2626" : "#475569",
          }}
        >
          Detener prueba
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: "12px",
          marginTop: "25px",
        }}
      >
        <div style={estiloResultado}>
          <p style={textoSecundario}>Exitosas</p>
          <h3 style={{ color: "#4ade80", fontSize: "25px" }}>
            {exitosas}
          </h3>
        </div>

        <div style={estiloResultado}>
          <p style={textoSecundario}>Fallidas</p>
          <h3 style={{ color: "#f87171", fontSize: "25px" }}>
            {fallidas}
          </h3>
        </div>

        <div style={estiloResultado}>
          <p style={textoSecundario}>Solicitudes/segundo</p>
          <h3 style={{ fontSize: "25px" }}>{rps}</h3>
        </div>
      </div>

      <p style={{ color: "#94a3b8", marginTop: "18px" }}>
        Estado: {ejecutando ? "Prueba en ejecución" : "En espera"}
      </p>
    </section>
  );
}

const estiloInput = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginTop: "8px",
  borderRadius: "8px",
  border: "1px solid #475569",
  background: "#0f172a",
  color: "white",
};

const estiloBoton = {
  padding: "11px 18px",
  border: "none",
  borderRadius: "8px",
  background: "#0284c7",
  color: "white",
  cursor: "pointer",
};

const estiloResultado = {
  background: "#0f172a",
  padding: "15px",
  borderRadius: "8px",
};

const textoSecundario = {
  color: "#94a3b8",
  fontSize: "13px",
  marginBottom: "8px",
};
