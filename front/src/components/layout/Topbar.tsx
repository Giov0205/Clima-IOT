import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineBars3, HiOutlineMoon, HiOutlineSun, HiOutlineBell, HiOutlineArrowPath } from "react-icons/hi2";
import { useTema } from "../../context/ThemeContext";
import { useCampo } from "../../context/DataContext";
import { haceCuanto } from "../../lib/agro";
import { EnVivo } from "../ui/ui";

const hoy = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

const Topbar: React.FC<{ titulo: string; onMenu: () => void }> = ({ titulo, onMenu }) => {
  const { tema, alternar } = useTema();
  const { actualizado, errorCampo, alertas, recargar } = useCampo();
  const [, setTick] = useState(0);
  const [recargando, setRecargando] = useState(false);

  // Vuelve a pintar el "hace X min" cada 30 s
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const actualizar = async () => {
    setRecargando(true);
    await recargar();
    setRecargando(false);
  };

  return (
    <header className="topbar">
      <button className="icon-btn topbar-menu" onClick={onMenu} aria-label="Abrir menú">
        <HiOutlineBars3 aria-hidden="true" />
      </button>

      <div className="topbar-titulo">
        <span className="topbar-modulo">{titulo}</span>
        <span className="topbar-fecha">{hoy}</span>
      </div>

      <div className="topbar-acciones">
        <EnVivo
          apagado={Boolean(errorCampo)}
          texto={
            errorCampo
              ? "Sin conexión"
              : actualizado
              ? `Actualizado ${haceCuanto(actualizado)}`
              : "Conectando…"
          }
        />
        <button
          className="icon-btn"
          onClick={actualizar}
          disabled={recargando}
          aria-label="Actualizar lecturas"
          title="Actualizar lecturas"
        >
          <HiOutlineArrowPath aria-hidden="true" className={recargando ? "girando" : ""} />
        </button>
        <Link to="/dashboard/alertas" className="icon-btn con-badge" aria-label={`Alertas: ${alertas.length}`} title="Alertas">
          <HiOutlineBell aria-hidden="true" />
          {alertas.length > 0 && <span className="punto-badge" aria-hidden="true" />}
        </Link>
        <button
          className="icon-btn"
          onClick={alternar}
          aria-label={tema === "oscuro" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          title={tema === "oscuro" ? "Modo claro" : "Modo oscuro"}
        >
          {tema === "oscuro" ? <HiOutlineSun aria-hidden="true" /> : <HiOutlineMoon aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
};

export default Topbar;
