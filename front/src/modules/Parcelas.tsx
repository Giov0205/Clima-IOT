import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  PiMagnifyingGlass,
  PiDownloadSimple,
  PiX,
  PiMapPin,
  PiCaretUp,
  PiCaretDown,
  PiPlant,
  PiUser,
  PiDrop,
} from "react-icons/pi";
import { useCampo } from "../context/DataContext";
import {
  ETIQUETA_RIEGO,
  VARIABLES,
  descargarCSV,
  estadoRiego,
  formatoFecha,
  formatoValor,
  haceCuanto,
  type Parcela,
} from "../lib/agro";
import { EmptyState, PageHeader, Skeleton } from "../components/ui/ui";

type Orden = "nombre" | "riego" | "temperatura" | "humedad";

// Encabezado de columna que ordena la tabla al presionarlo
const Encabezado: React.FC<{
  campo: Orden;
  orden: { campo: Orden; asc: boolean };
  onOrdenar: (campo: Orden) => void;
  children: React.ReactNode;
  className?: string;
}> = ({ campo, orden, onOrdenar, children, className }) => (
  <th className={className} aria-sort={orden.campo === campo ? (orden.asc ? "ascending" : "descending") : "none"}>
    <button className="th-orden" onClick={() => onOrdenar(campo)}>
      {children}
      {orden.campo === campo && (orden.asc ? <PiCaretUp aria-hidden="true" /> : <PiCaretDown aria-hidden="true" />)}
    </button>
  </th>
);

const Parcelas: React.FC = () => {
  const { parcelas, umbrales, cargando } = useCampo();
  const [busqueda, setBusqueda] = useState("");
  const [cultivo, setCultivo] = useState("todos");
  const [orden, setOrden] = useState<{ campo: Orden; asc: boolean }>({ campo: "nombre", asc: true });
  const [detalle, setDetalle] = useState<Parcela | null>(null);

  const cultivos = useMemo(() => [...new Set(parcelas.map((p) => p.tipo_cultivo))].sort(), [parcelas]);

  const lista = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const valor = (p: Parcela): number | string => {
      switch (orden.campo) {
        case "riego":
          return new Date(p.ultimo_riego).getTime();
        case "temperatura":
          return Number(p.sensor?.temperatura ?? -Infinity);
        case "humedad":
          return Number(p.sensor?.humedad ?? -Infinity);
        default:
          return p.nombre.toLowerCase();
      }
    };
    return parcelas
      .filter((p) => cultivo === "todos" || p.tipo_cultivo === cultivo)
      .filter((p) => !q || [p.nombre, p.responsable, p.ubicacion].some((t) => t?.toLowerCase().includes(q)))
      .sort((a, b) => {
        const va = valor(a);
        const vb = valor(b);
        const r = va < vb ? -1 : va > vb ? 1 : 0;
        return orden.asc ? r : -r;
      });
  }, [parcelas, busqueda, cultivo, orden]);

  // Cierra el detalle con Escape
  useEffect(() => {
    if (!detalle) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setDetalle(null);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [detalle]);

  const ordenarPor = (campo: Orden) =>
    setOrden((o) => (o.campo === campo ? { campo, asc: !o.asc } : { campo, asc: true }));

  const exportar = () =>
    descargarCSV(
      `parcelas-agrosense-${new Date().toISOString().slice(0, 10)}.csv`,
      lista.map((p) => ({
        Parcela: p.nombre,
        Cultivo: p.tipo_cultivo,
        Responsable: p.responsable,
        Zona: p.ubicacion,
        "Último riego": formatoFecha(p.ultimo_riego),
        "Estado de riego": ETIQUETA_RIEGO[estadoRiego(p, umbrales)],
        "Temperatura (°C)": p.sensor?.temperatura ?? "",
        "Humedad (%)": p.sensor?.humedad ?? "",
        "Lluvia (mm)": p.sensor?.lluvia ?? "",
        "Radiación solar (W/m²)": p.sensor?.sol ?? "",
      }))
    );

  return (
    <div className="modulo">
      <PageHeader
        titulo="Parcelas"
        acciones={
          <button className="btn btn-secundario" onClick={exportar} disabled={!lista.length}>
            <PiDownloadSimple aria-hidden="true" /> Exportar CSV
          </button>
        }
      />

      <div className="panel panel-tabla">
        <div className="toolbar">
          <label className="buscador">
            <PiMagnifyingGlass aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar por nombre, responsable o zona"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar parcela"
            />
          </label>
          <label className="select">
            <span className="sr-only">Filtrar por cultivo</span>
            <select value={cultivo} onChange={(e) => setCultivo(e.target.value)}>
              <option value="todos">Todos los cultivos</option>
              {cultivos.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <span className="toolbar-conteo texto-suave">
            {lista.length} de {parcelas.length}
          </span>
        </div>

        {cargando ? (
          <div className="tabla-carga">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} alto={44} />
            ))}
          </div>
        ) : lista.length ? (
          <div className="tabla-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <Encabezado orden={orden} onOrdenar={ordenarPor} campo="nombre">Parcela</Encabezado>
                  <th>Cultivo</th>
                  <th className="col-ocultable">Responsable</th>
                  <Encabezado orden={orden} onOrdenar={ordenarPor} campo="riego">Último riego</Encabezado>
                  <Encabezado orden={orden} onOrdenar={ordenarPor} campo="temperatura" className="num">Temp.</Encabezado>
                  <Encabezado orden={orden} onOrdenar={ordenarPor} campo="humedad" className="num">Humedad</Encabezado>
                  <th className="num col-ocultable">Lluvia</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((p) => {
                  const riego = estadoRiego(p, umbrales);
                  return (
                    <tr key={p.id} onClick={() => setDetalle(p)} className={detalle?.id === p.id ? "seleccionada" : ""}>
                      <td>
                        <button className="celda-principal" onClick={() => setDetalle(p)}>
                          <strong>{p.nombre}</strong>
                          <span className="texto-suave">{p.ubicacion}</span>
                        </button>
                      </td>
                      <td>
                        <span className="chip chip-cultivo">{p.tipo_cultivo}</span>
                      </td>
                      <td className="col-ocultable">{p.responsable}</td>
                      <td>
                        <span className={`chip chip-${riego}`}>{ETIQUETA_RIEGO[riego]}</span>
                        <span className="texto-suave celda-sub">{haceCuanto(p.ultimo_riego)}</span>
                      </td>
                      <td className="num">{formatoValor(p.sensor?.temperatura, "temperatura")}</td>
                      <td className="num">{formatoValor(p.sensor?.humedad, "humedad")}</td>
                      <td className="num col-ocultable">{formatoValor(p.sensor?.lluvia, "lluvia")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icono={<PiPlant />}
            titulo={parcelas.length ? "Ninguna parcela coincide" : "No hay parcelas activas"}
            texto={
              parcelas.length
                ? "Cambia la búsqueda o el filtro de cultivo."
                : "Cuando el campo envíe parcelas aparecerán aquí."
            }
          />
        )}
      </div>

      {/* Ficha lateral de la parcela: va directo al body para que ninguna animación la encierre */}
      {createPortal(
        <>
      <div className={`drawer-velo ${detalle ? "visible" : ""}`} onClick={() => setDetalle(null)} aria-hidden="true" />
      <aside
        className={`drawer ${detalle ? "abierto" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-titulo"
        aria-hidden={!detalle}
      >
        {detalle && (
          <>
            <div className="drawer-head">
              <div>
                <span className="chip chip-cultivo">{detalle.tipo_cultivo}</span>
                <h2 id="drawer-titulo">{detalle.nombre}</h2>
              </div>
              <button className="icon-btn" onClick={() => setDetalle(null)} aria-label="Cerrar ficha" autoFocus>
                <PiX aria-hidden="true" />
              </button>
            </div>

            <div className="drawer-lecturas">
              {VARIABLES.map((v) => (
                <div key={v.key} className={`lectura lectura-${v.key}`}>
                  <span>{v.nombre}</span>
                  <strong>{formatoValor(detalle.sensor?.[v.key], v.key)}</strong>
                </div>
              ))}
            </div>

            <dl className="drawer-datos">
              <div>
                <dt><PiUser aria-hidden="true" /> Responsable</dt>
                <dd>{detalle.responsable}</dd>
              </div>
              <div>
                <dt><PiMapPin aria-hidden="true" /> Zona</dt>
                <dd>{detalle.ubicacion}</dd>
              </div>
              <div>
                <dt><PiDrop aria-hidden="true" /> Último riego</dt>
                <dd>
                  {formatoFecha(detalle.ultimo_riego)}
                  <span className={`chip chip-${estadoRiego(detalle, umbrales)}`}>
                    {ETIQUETA_RIEGO[estadoRiego(detalle, umbrales)]}
                  </span>
                </dd>
              </div>
              <div>
                <dt><PiMapPin aria-hidden="true" /> Coordenadas</dt>
                <dd className="mono-num">
                  {Number(detalle.latitud).toFixed(5)}, {Number(detalle.longitud).toFixed(5)}
                </dd>
              </div>
            </dl>

            <Link to={`/dashboard/mapa?parcela=${detalle.id}`} className="btn btn-primario btn-bloque">
              <PiMapPin aria-hidden="true" /> Ver en el mapa
            </Link>
          </>
        )}
      </aside>
        </>,
        document.body
      )}
    </div>
  );
};

export default Parcelas;
