import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { PiPlantFill } from "react-icons/pi";
// Íconos de línea de Heroicons: la misma familia que usa el diseño de referencia en Figma
import {
  HiOutlineChartPie,
  HiOutlineMap,
  HiOutlineSquares2X2,
  HiOutlinePresentationChartLine,
  HiOutlineBell,
  HiOutlineArchiveBox,
  HiOutlineCog6Tooth,
  HiOutlineArrowRightStartOnRectangle,
  HiOutlineXMark,
} from "react-icons/hi2";
import { useCampo } from "../../context/DataContext";

export const MODULOS = [
  { ruta: "/dashboard", fin: true, nombre: "Resumen", icono: <HiOutlineChartPie />, grupo: "Monitoreo" },
  { ruta: "/dashboard/mapa", nombre: "Mapa", icono: <HiOutlineMap />, grupo: "Monitoreo" },
  { ruta: "/dashboard/parcelas", nombre: "Parcelas", icono: <HiOutlineSquares2X2 />, grupo: "Monitoreo" },
  { ruta: "/dashboard/historial", nombre: "Historial", icono: <HiOutlinePresentationChartLine />, grupo: "Monitoreo" },
  { ruta: "/dashboard/alertas", nombre: "Alertas", icono: <HiOutlineBell />, grupo: "Gestión" },
  { ruta: "/dashboard/archivo", nombre: "Archivo", icono: <HiOutlineArchiveBox />, grupo: "Gestión" },
  { ruta: "/dashboard/ajustes", nombre: "Ajustes", icono: <HiOutlineCog6Tooth />, grupo: "Gestión" },
];

const GRUPOS = ["Monitoreo", "Gestión"];

const Sidebar: React.FC<{ abierto: boolean; onCerrar: () => void }> = ({ abierto, onCerrar }) => {
  const navigate = useNavigate();
  const { alertas, parcelas } = useCampo();
  const altas = alertas.filter((a) => a.severidad === "alta").length;

  const salir = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
      <div className={`sidebar-velo ${abierto ? "visible" : ""}`} onClick={onCerrar} aria-hidden="true" />
      <aside className={`sidebar ${abierto ? "abierto" : ""}`} aria-label="Menú principal">
        <div className="sidebar-top">
          <div className="logo">
            <PiPlantFill aria-hidden="true" />
            AgroSense
          </div>
          <button className="icon-btn sidebar-cerrar" onClick={onCerrar} aria-label="Cerrar menú">
            <HiOutlineXMark aria-hidden="true" />
          </button>
        </div>

        <nav>
          {GRUPOS.map((grupo) => (
            <div className="nav-grupo" key={grupo}>
              <p className="nav-grupo-titulo">{grupo}</p>
              <ul>
                {MODULOS.filter((m) => m.grupo === grupo).map((m) => (
                  <li key={m.ruta}>
                    <NavLink to={m.ruta} end={m.fin} onClick={onCerrar} className="nav-item">
                      <span className="nav-icono" aria-hidden="true">{m.icono}</span>
                      {m.nombre}
                      {m.nombre === "Alertas" && alertas.length > 0 && (
                        <span className={`nav-badge ${altas ? "urgente" : ""}`} aria-label={`${alertas.length} alertas`}>
                          {alertas.length}
                        </span>
                      )}
                      {m.nombre === "Parcelas" && parcelas.length > 0 && (
                        <span className="nav-contador">{parcelas.length}</span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar-pie">
          <button className="nav-item nav-salir" onClick={salir}>
            <span className="nav-icono" aria-hidden="true"><HiOutlineArrowRightStartOnRectangle /></span>
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
