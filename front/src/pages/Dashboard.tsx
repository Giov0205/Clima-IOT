import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Map from "../components/Map";
import WeatherPanel from "../components/WeatherPanel";
import HistorialClima from "../components/HistorialClima";
import ParcelasEliminadas from "../components/ParcelasEliminadas";
import "../styles/styles.css";

const Dashboard: React.FC = () => {
  const [validando, setValidando] = useState(true);
  const [vistaActiva, setVistaActiva] = useState<"mapa" | "historial" | "eliminadas">("mapa");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
    } else {
      setValidando(false);
    }
  }, [navigate]);

  if (validando) return null;

  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="content">
        <Header />

        <section className="main-content">
          {/* Selector de pestañas con estilo de tarjetas */}
          <div className="card-tabs">
            <button
              className={`card-tab ${vistaActiva === "mapa" ? "active" : ""}`}
              onClick={() => setVistaActiva("mapa")}
            >
              🗺️ Mapa
            </button>
            <button
              className={`card-tab ${vistaActiva === "historial" ? "active" : ""}`}
              onClick={() => setVistaActiva("historial")}
            >
              📊 Historial
            </button>
            <button
              className={`card-tab ${vistaActiva === "eliminadas" ? "active" : ""}`}
              onClick={() => setVistaActiva("eliminadas")}
            >
              🗂️ Eliminadas
            </button>
          </div>

          {/* Contenido según la pestaña activa */}
          {vistaActiva === "mapa" && (
            <div className="dashboard-layout">
              <div className="map-section">
                <Map />
              </div>
              <div className="weather-section">
                <WeatherPanel />
              </div>
            </div>
          )}

          {vistaActiva === "historial" && (
            <div className="historial-wrapper">
              <HistorialClima />
            </div>
          )}

          {vistaActiva === "eliminadas" && (
            <div className="historial-wrapper">
              <ParcelasEliminadas />
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
