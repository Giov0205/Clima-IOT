import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PiMagnifyingGlass, PiMapPin } from "react-icons/pi";
import Map from "../components/Map";
import { useCampo } from "../context/DataContext";
import { ETIQUETA_RIEGO, estadoRiego, formatoValor } from "../lib/agro";
import { EmptyState, PageHeader } from "../components/ui/ui";

const Mapa: React.FC = () => {
  const { parcelas, umbrales } = useCampo();
  const [params, setParams] = useSearchParams();
  const [busqueda, setBusqueda] = useState("");
  const seleccion = params.get("parcela") ? Number(params.get("parcela")) : null;

  const seleccionar = (id: number) => setParams({ parcela: String(id) }, { replace: true });

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return parcelas;
    return parcelas.filter((p) =>
      [p.nombre, p.tipo_cultivo, p.responsable, p.ubicacion].some((t) => t?.toLowerCase().includes(q))
    );
  }, [parcelas, busqueda]);

  return (
    <div className="modulo modulo-mapa">
      <PageHeader titulo="Mapa" />

      <div className="mapa-layout">
        <aside className="panel mapa-lista" aria-label="Lista de parcelas">
          <label className="buscador">
            <PiMagnifyingGlass aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar parcela, cultivo o responsable"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar parcela"
            />
          </label>

          {filtradas.length ? (
            <ul>
              {filtradas.map((p) => {
                const riego = estadoRiego(p, umbrales);
                return (
                  <li key={p.id}>
                    <button
                      className={`mapa-item ${seleccion === p.id ? "activo" : ""}`}
                      onClick={() => seleccionar(p.id)}
                      aria-pressed={seleccion === p.id}
                    >
                      <span className="mapa-item-top">
                        <strong>{p.nombre}</strong>
                        <span className={`chip chip-${riego}`}>{ETIQUETA_RIEGO[riego]}</span>
                      </span>
                      <span className="texto-suave">
                        {p.tipo_cultivo}, {p.ubicacion}
                      </span>
                      <span className="mapa-item-lecturas">
                        <span className="c-temp">{formatoValor(p.sensor?.temperatura, "temperatura")}</span>
                        <span className="c-hum">{formatoValor(p.sensor?.humedad, "humedad")}</span>
                        <span className="c-rain">{formatoValor(p.sensor?.lluvia, "lluvia")}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icono={<PiMapPin />}
              titulo={parcelas.length ? "Ninguna parcela coincide" : "Cargando parcelas"}
              texto={parcelas.length ? "Prueba con otro nombre, cultivo o responsable." : undefined}
            />
          )}
        </aside>

        <div className="mapa-principal">
          <Map parcelas={parcelas} seleccion={seleccion} onSeleccion={seleccionar} alto="100%" />
        </div>
      </div>
    </div>
  );
};

export default Mapa;
