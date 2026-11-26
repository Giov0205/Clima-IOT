import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  PiWarningOctagon,
  PiWarning,
  PiCheckCircle,
  PiThermometerHot,
  PiDropHalfBottom,
  PiCloudRain,
  PiDrop,
  PiGearSix,
  PiMapPin,
} from "react-icons/pi";
import { useCampo } from "../context/DataContext";
import type { Alerta } from "../lib/agro";
import { EmptyState, PageHeader } from "../components/ui/ui";

const ICONO_TIPO: Record<Alerta["tipo"], React.ReactNode> = {
  calor: <PiThermometerHot />,
  humedad: <PiDropHalfBottom />,
  lluvia: <PiCloudRain />,
  riego: <PiDrop />,
};

type Filtro = "todas" | "alta" | "media";

const Alertas: React.FC = () => {
  const { alertas, umbrales } = useCampo();
  const [filtro, setFiltro] = useState<Filtro>("todas");

  const conteo = {
    todas: alertas.length,
    alta: alertas.filter((a) => a.severidad === "alta").length,
    media: alertas.filter((a) => a.severidad === "media").length,
  };
  const visibles = filtro === "todas" ? alertas : alertas.filter((a) => a.severidad === filtro);

  return (
    <div className="modulo">
      <PageHeader
        titulo="Alertas"
        acciones={
          <Link to="/dashboard/ajustes" className="btn btn-secundario">
            <PiGearSix aria-hidden="true" /> Cambiar límites
          </Link>
        }
      />

      <div className="limites" aria-label="Límites actuales">
        <span>Calor arriba de <b>{umbrales.tempMax} °C</b></span>
        <span>Humedad debajo de <b>{umbrales.humedadMin}%</b></span>
        <span>Lluvia arriba de <b>{umbrales.lluviaMax} mm</b></span>
        <span>Riego atrasado a los <b>{umbrales.diasRiegoAtraso} días</b></span>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="segmentado segmentado-chico" role="tablist" aria-label="Filtrar por prioridad">
            {(["todas", "alta", "media"] as Filtro[]).map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filtro === f}
                className={`segmento ${filtro === f ? "activo" : ""}`}
                onClick={() => setFiltro(f)}
              >
                {f === "todas" ? "Todas" : f === "alta" ? "Prioridad alta" : "Prioridad media"}
                <span className="segmento-num">{conteo[f]}</span>
              </button>
            ))}
          </div>
        </div>

        {visibles.length ? (
          <ul className="lista-alertas">
            {visibles.map((a) => (
              <li key={a.id} className={`alerta alerta-${a.severidad}`}>
                <span className="alerta-icono" aria-hidden="true">{ICONO_TIPO[a.tipo]}</span>
                <div className="alerta-cuerpo">
                  <p className="alerta-titulo">
                    {a.titulo}
                    <span className={`chip chip-${a.severidad}`}>
                      {a.severidad === "alta" ? <PiWarningOctagon aria-hidden="true" /> : <PiWarning aria-hidden="true" />}
                      {a.severidad === "alta" ? "Alta" : "Media"}
                    </span>
                  </p>
                  <p className="alerta-detalle">
                    {a.parcela && <b>{a.parcela.nombre}. </b>}
                    {a.detalle}
                  </p>
                  {a.parcela && <p className="texto-suave alerta-meta">Responsable: {a.parcela.responsable}</p>}
                </div>
                {a.parcela && (
                  <Link to={`/dashboard/mapa?parcela=${a.parcela.id}`} className="btn btn-fantasma">
                    <PiMapPin aria-hidden="true" /> Ver en mapa
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icono={<PiCheckCircle />}
            titulo="Todo en orden"
            texto="Ninguna parcela pasa los límites. Si quieres avisos más tempranos, ajusta los límites."
          />
        )}
      </div>
    </div>
  );
};

export default Alertas;
