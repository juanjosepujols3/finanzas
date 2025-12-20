import { useEffect, useState } from "react";

const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function App() {
  const [status, setStatus] = useState("cargando");

  useEffect(() => {
    fetch(`${apiBase}/health`)
      .then((res) => res.json())
      .then((data) => setStatus(data.db === "up" ? "lista" : "sin db"))
      .catch(() => setStatus("sin backend"));
  }, []);

  return (
    <main className="app">
      <header>
        <h1>Finanzas personales</h1>
        <p>Panel inicial para ingresos, gastos, metas y presupuestos.</p>
      </header>

      <section className="status">
        <h2>Estado del sistema</h2>
        <p>Backend: {status}</p>
      </section>

      <section className="grid">
        <article>
          <h3>Ingresos</h3>
          <p>Registra salario, extras y recurrentes.</p>
        </article>
        <article>
          <h3>Gastos</h3>
          <p>Controla gastos fijos y variables.</p>
        </article>
        <article>
          <h3>Metas</h3>
          <p>Define objetivos y progreso mensual.</p>
        </article>
        <article>
          <h3>Presupuestos</h3>
          <p>Limites por categoria con alertas.</p>
        </article>
      </section>
    </main>
  );
}
