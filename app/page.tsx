import HttpFlood from "@/components/HttpFlood";
import DatabaseStress from "@/components/DatabaseStress";
import ServerMetrics from "@/components/ServerMetrics";
const pruebas = [
  {
    nombre: "HTTP Flood",
    descripcion: "Generación de múltiples solicitudes HTTP al servidor.",
    estado: "Pendiente",
  },
  {
    nombre: "Query Flood",
    descripcion: "Ejecución intensiva de consultas a PostgreSQL.",
    estado: "Pendiente",
  },
  {
    nombre: "Insert Flood",
    descripcion: "Inserción masiva de registros en la base de datos.",
    estado: "Pendiente",
  },
  {
    nombre: "Lock Contention",
    descripcion: "Simulación de transacciones que compiten por bloqueos.",
    estado: "Pendiente",
  },
];

export default function Home() {
  return (
    <main style={{ padding: "40px", maxWidth: "1400px", margin: "auto" }}>
      <header style={{ marginBottom: "35px" }}>
        <p style={{ color: "#38bdf8", marginBottom: "10px" }}>
          SISTEMAS OPERATIVOS
        </p>

        <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>
          Servidor de Aplicaciones Bajo Estrés
        </h1>

        <p style={{ color: "#94a3b8" }}>
          Panel de control y monitoreo del rendimiento del servidor.
        </p>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
          marginBottom: "35px",
        }}
      >
        <div style={tarjeta}>
          <p style={textoSecundario}>PostgreSQL</p>
          <h2 style={{ color: "#facc15", marginTop: "12px" }}>
            Sin verificar
          </h2>
        </div>

        <div style={tarjeta}>
          <p style={textoSecundario}>CPU</p>
          <h2 style={{ marginTop: "12px" }}>-- %</h2>
          <p style={textoSecundario}>Esperando monitoreo</p>
        </div>

        <div style={tarjeta}>
          <p style={textoSecundario}>Memoria RAM</p>
          <h2 style={{ marginTop: "12px" }}>-- %</h2>
          <p style={textoSecundario}>Esperando monitoreo</p>
        </div>

        <div style={tarjeta}>
          <p style={textoSecundario}>Conexiones activas</p>
          <h2 style={{ marginTop: "12px" }}>--</h2>
          <p style={textoSecundario}>Esperando conexión</p>
        </div>
      </section>

      <section style={{ marginBottom: "35px" }}>
        <h2 style={{ fontSize: "22px", marginBottom: "18px" }}>
          Pruebas de estrés
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "20px",
          }}
        >
          {pruebas.map((prueba) => (
            <div key={prueba.nombre} style={tarjeta}>
              <h3 style={{ marginBottom: "12px" }}>{prueba.nombre}</h3>

              <p style={{ color: "#94a3b8", lineHeight: "1.5" }}>
                {prueba.descripcion}
              </p>

              <p style={{ color: "#facc15", marginTop: "18px" }}>
                Estado: {prueba.estado}
              </p>

              <button
                disabled
                style={{
                  marginTop: "18px",
                  padding: "10px 16px",
                  width: "100%",
                  border: "none",
                  borderRadius: "8px",
                  background: "#334155",
                  color: "#94a3b8",
                  cursor: "not-allowed",
                }}
              >
                Próximamente
              </button>
            </div>
          ))}
        </div>
      </section>

	<HttpFlood />
	<DatabaseStress />
	<ServerMetrics />
      <section style={tarjeta}>
        <h2 style={{ marginBottom: "12px" }}>Monitoreo del servidor</h2>

        <p style={{ color: "#94a3b8", lineHeight: "1.6" }}>
          En esta sección mostraremos el consumo de recursos, las conexiones
          de PostgreSQL y el comportamiento del servidor durante las pruebas
          de estrés.
        </p>

        <p style={{ color: "#38bdf8", marginTop: "18px" }}>
          Sistema preparado para iniciar el monitoreo.
        </p>
      </section>
    </main>
  );
}

const tarjeta = {
  background: "#1e293b",
  border: "1px solid #334155",
  borderRadius: "12px",
  padding: "22px",
};

const textoSecundario = {
  color: "#94a3b8",
  fontSize: "14px",
};
