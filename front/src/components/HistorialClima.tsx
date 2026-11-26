import React, { useEffect, useState } from "react";
import axios from "axios";
import { PiArrowsClockwise, PiCheckCircleFill, PiWarningCircleFill } from "react-icons/pi";
import "../styles/historial.css";
import {
  LineChart, Line,
  AreaChart, Area,
  ComposedChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";

// Colores de cada variable (los mismos que las tarjetas de lecturas)
const COLOR: Record<string, string> = {
  temperatura: "#c2410c",
  humedad: "#0e7490",
  lluvia: "#2563eb",
  sol: "#ca8a04",
};

const VARIABLES = [
  { key: "temperatura", nombre: "Temperatura", unidad: "°C" },
  { key: "humedad", nombre: "Humedad", unidad: "%" },
  { key: "lluvia", nombre: "Lluvia", unidad: "mm" },
  { key: "sol", nombre: "Sol", unidad: "W/m²" },
];

const EJE = { fontSize: 12, fill: "#475569" };

const HistorialClima: React.FC = () => {
  const [datosSensorGeneral, setDatosSensorGeneral] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState<string>("");

  const token = localStorage.getItem("token");

  const formatearHora = (fechaISO: string) => {
    const date = new Date(fechaISO);
    let horas = date.getHours();
    const minutos = date.getMinutes();
    const ampm = horas >= 12 ? "PM" : "AM";
    horas = horas % 12 || 12;
    const strHora = horas.toString().padStart(2, "0");
    const strMin = minutos.toString().padStart(2, "0");
    return `${strHora}:${strMin} ${ampm}`;
  };

  const fetchSensorGeneral = async () => {
    try {
      const { data } = await axios.get("http://localhost:4000/sensor-general", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formateado = data.map((medicion: any) => ({
        fecha: formatearHora(medicion.fecha),
        temperatura: medicion.temperatura,
        humedad: medicion.humedad,
        lluvia: medicion.lluvia,
        sol: medicion.sol,
      }));

      setDatosSensorGeneral(formateado);
    } catch (err) {
      console.error("Error al obtener sensor general:", err);
    }
  };

  const sincronizar = async () => {
    try {
      const res = await axios.post("http://localhost:4000/sensor-general/sync", null, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMensaje(res.data.mensaje || "Sensor actualizado.");
      await fetchSensorGeneral();
    } catch (err) {
      console.error("Error al sincronizar sensor general:", err);
      setMensaje("Error al sincronizar sensor.");
    }

    setTimeout(() => setMensaje(""), 4000);
  };

  useEffect(() => {
    fetchSensorGeneral();
  }, []);

  const datosBarraLluviaSol = datosSensorGeneral.slice(0, 10).map((medicion) => ({
    name: medicion.fecha,
    lluvia: medicion.lluvia,
    sol: medicion.sol,
  }));

  const primeros10 = datosSensorGeneral.slice(0, 10);

  return (
    <div className="historial-panel">
      <div className="panel-head">
        <div>
          <h2>Historial de clima</h2>
          <p className="panel-sub">Lecturas del sensor general, registradas por minuto.</p>
        </div>
        <div className="historial-header">
          <button onClick={sincronizar}>
            <PiArrowsClockwise aria-hidden="true" /> Sincronizar
          </button>
        </div>
      </div>

      {mensaje && (
        <p className={`mensaje ${mensaje.startsWith("Error") ? "mensaje-error" : ""}`}>
          {mensaje.startsWith("Error")
            ? <PiWarningCircleFill aria-hidden="true" />
            : <PiCheckCircleFill aria-hidden="true" />}{" "}
          {mensaje}
        </p>
      )}

      <div className="grafica-general">
        {/* Una gráfica pequeña por variable: cada una con su propia escala */}
        <section className="chart-block chart-wide">
          <h3>Resumen por variable</h3>
          <p className="chart-sub">Cada variable con su propia escala para comparar tendencias.</p>
          <div className="mini-grid">
            {VARIABLES.map((v) => {
              const ultimo = primeros10.length ? primeros10[primeros10.length - 1][v.key] : undefined;
              return (
                <div className={`mini-chart mini-${v.key}`} key={v.key}>
                  <div className="mini-head">
                    <span className="mini-name">{v.nombre}</span>
                    <span className="mini-value">
                      {ultimo !== undefined ? `${ultimo} ${v.unidad}` : "—"}
                    </span>
                  </div>
                  <ResponsiveContainer width="100%" height={110}>
                    <AreaChart data={primeros10} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
                      <defs>
                        <linearGradient id={`g-${v.key}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COLOR[v.key]} stopOpacity={0.28} />
                          <stop offset="100%" stopColor={COLOR[v.key]} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="fecha" hide />
                      <YAxis hide domain={["dataMin", "dataMax"]} />
                      <Tooltip formatter={(value: any) => [`${value} ${v.unidad}`, v.nombre]} />
                      <Area
                        type="monotone"
                        dataKey={v.key}
                        name={v.nombre}
                        stroke={COLOR[v.key]}
                        strokeWidth={2}
                        fill={`url(#g-${v.key})`}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              );
            })}
          </div>
        </section>

        <section className="chart-block">
          <h3>Temperatura</h3>
          <p className="chart-sub">Evolución en °C</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={primeros10}>
              <CartesianGrid vertical={false} stroke="#e3efe6" />
              <XAxis dataKey="fecha" tick={EJE} tickLine={false} axisLine={{ stroke: "#c9dccf" }} />
              <YAxis unit="°C" tick={EJE} tickLine={false} axisLine={false} domain={["dataMin - 1", "dataMax + 1"]} />
              <Tooltip formatter={(value: any) => `${value} °C`} />
              <Legend iconType="circle" iconSize={9} />
              <Line
                type="monotone"
                dataKey="temperatura"
                stroke={COLOR.temperatura}
                strokeWidth={2.5}
                name="Temperatura"
                dot={{ r: 3, strokeWidth: 0, fill: COLOR.temperatura }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="chart-block">
          <h3>Lluvia y sol</h3>
          <p className="chart-sub">Lluvia en barras (mm, eje izquierdo) y sol en línea punteada (W/m², eje derecho)</p>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={datosBarraLluviaSol}>
              <CartesianGrid vertical={false} stroke="#e3efe6" />
              <XAxis dataKey="name" tick={EJE} tickLine={false} axisLine={{ stroke: "#c9dccf" }} />
              <YAxis yAxisId="mm" tick={EJE} tickLine={false} axisLine={false} unit=" mm" />
              <YAxis yAxisId="sol" orientation="right" tick={EJE} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: "rgba(20,83,45,0.05)" }} formatter={(value: any, name: string) => {
                if (name.includes("Lluvia")) return [`${value} mm`, name];
                if (name.includes("Sol")) return [`${value} W/m²`, name];
                return value;
              }} />
              <Legend iconType="circle" iconSize={9} />
              <Bar yAxisId="mm" dataKey="lluvia" fill={COLOR.lluvia} name="Lluvia" radius={[4, 4, 0, 0]} barSize={18} />
              <Line
                yAxisId="sol"
                type="monotone"
                dataKey="sol"
                stroke={COLOR.sol}
                strokeWidth={2.5}
                strokeDasharray="6 4"
                name="Sol"
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </section>
      </div>
    </div>
  );
};

export default HistorialClima;
