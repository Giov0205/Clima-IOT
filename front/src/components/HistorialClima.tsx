import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/historial.css";
import {
  LineChart, Line,
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell
} from "recharts";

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
      console.error("❌ Error al obtener sensor general:", err);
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
      console.error("❌ Error al sincronizar sensor general:", err);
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
      <h2>Historial de Clima (Por minuto.)</h2>
      <div className="historial-header">
        <button onClick={sincronizar}>🔄 Sincronizar</button>
      </div>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <div className="grafica-general">
        {/* 📊 SENSOR GENERAL COMPLETO */}
        <h3>📊 SENSOR GENERAL COMPLETO</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={primeros10}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="fecha" />
            <YAxis />
            <Tooltip formatter={(value: any, name: string) => {
              switch (name) {
                case "🌡️ Temperatura": return [`${value} °C`, name];
                case "💧 Humedad": return [`${value} %`, name];
                case "🌧️ Lluvia": return [`${value} mm`, name];
                case "☀️ Sol": return [`${value} W/m²`, name];
                default: return value;
              }
            }} />
            <Legend />
            <Bar dataKey="temperatura" fill="#f97316" name="🌡️ Temperatura" />
            <Bar dataKey="humedad" fill="#3b82f6" name="💧 Humedad" />
            <Bar dataKey="lluvia" fill="#06b6d4" name="🌧️ Lluvia" />
            <Bar dataKey="sol" fill="#facc15" name="☀️ Sol" />
          </BarChart>
        </ResponsiveContainer>

        {/* 🌡️ TEMPERATURA LINEAL */}
        <h3>🌡️ TEMPERATURA GENERAL (Línea)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={primeros10}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="fecha" />
            <YAxis unit="°C" />
            <Tooltip formatter={(value: any) => `${value} °C`} />
            <Legend />
            <Line
              type="monotone"
              dataKey="temperatura"
              stroke="#f97316"
              strokeWidth={3}
              name="🌡️ Temperatura"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>

        {/* 📊 LLUVIA VS SOL (Primeros 10 registros) */}
        <h3>📊 LLUVIA VS SOL</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={datosBarraLluviaSol}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value: any, name: string) => {
              if (name.includes("Lluvia")) return [`${value} mm`, name];
              if (name.includes("Sol")) return [`${value} W/m²`, name];
              return value;
            }} />
            <Legend />
            <Bar dataKey="lluvia" fill="#06b6d4" name="🌧️ Lluvia" />
            <Bar dataKey="sol" fill="#facc15" name="☀️ Sol" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HistorialClima;
