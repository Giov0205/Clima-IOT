import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Sidebar, { MODULOS } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { ThemeProvider } from "../context/ThemeContext";
import { DataProvider, useCampo } from "../context/DataContext";
import Resumen from "../modules/Resumen";
import Mapa from "../modules/Mapa";
import Parcelas from "../modules/Parcelas";
import Historial from "../modules/Historial";
import Alertas from "../modules/Alertas";
import Archivo from "../modules/Archivo";
import Ajustes from "../modules/Ajustes";
import { PiWarningCircleFill } from "react-icons/pi";
import "../styles/dashboard.css";

const Avisos: React.FC = () => {
  const { errorCampo, errorLocal } = useCampo();
  if (!errorCampo && !errorLocal) return null;
  return (
    <div className="avisos-globales">
      {[errorCampo, errorLocal].filter(Boolean).map((e) => (
        <p key={e} className="aviso aviso-error" role="alert">
          <PiWarningCircleFill aria-hidden="true" /> {e}
        </p>
      ))}
    </div>
  );
};

const Marco: React.FC = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { pathname } = useLocation();

  const actual =
    [...MODULOS].sort((a, b) => b.ruta.length - a.ruta.length).find((m) => pathname.startsWith(m.ruta)) ?? MODULOS[0];

  // Título de la pestaña del navegador según el módulo
  useEffect(() => {
    document.title = `${actual.nombre} · AgroSense`;
  }, [actual.nombre]);

  return (
    <div className="app">
      <Sidebar abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} />
      <div className="app-main">
        <Topbar titulo={actual.nombre} onMenu={() => setMenuAbierto(true)} />
        <main className="app-contenido" id="contenido">
          <Avisos />
          {/* La key reinicia la animación de entrada al cambiar de módulo */}
          <div className="vista" key={actual.ruta}>
            <Routes>
              <Route index element={<Resumen />} />
              <Route path="mapa" element={<Mapa />} />
              <Route path="parcelas" element={<Parcelas />} />
              <Route path="historial" element={<Historial />} />
              <Route path="alertas" element={<Alertas />} />
              <Route path="archivo" element={<Archivo />} />
              <Route path="ajustes" element={<Ajustes />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const [validando, setValidando] = useState(true);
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
    <ThemeProvider>
      <DataProvider>
        <Marco />
      </DataProvider>
    </ThemeProvider>
  );
};

export default Dashboard;
