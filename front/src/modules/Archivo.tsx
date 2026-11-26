import React, { useState } from "react";
import { PiArrowsClockwise, PiArchive, PiUser, PiMapPin, PiDrop, PiTrash, PiWarningCircleFill } from "react-icons/pi";
import { useCampo } from "../context/DataContext";
import { formatoFecha } from "../lib/agro";
import { EmptyState, PageHeader } from "../components/ui/ui";

const Archivo: React.FC = () => {
  const { eliminadas, sincronizarParcelas } = useCampo();
  const [sincronizando, setSincronizando] = useState(false);
  const [error, setError] = useState("");

  const sincronizar = async () => {
    setSincronizando(true);
    setError("");
    try {
      await sincronizarParcelas();
    } catch {
      setError("No se pudo sincronizar. Revisa que el servidor de AgroSense esté encendido.");
    } finally {
      setSincronizando(false);
    }
  };

  return (
    <div className="modulo">
      <PageHeader
        titulo="Archivo"
        descripcion="Parcelas que ya no llegan desde el campo."
        acciones={
          <button className="btn btn-primario" onClick={sincronizar} disabled={sincronizando}>
            <PiArrowsClockwise aria-hidden="true" className={sincronizando ? "girando" : ""} />
            {sincronizando ? "Sincronizando…" : "Sincronizar"}
          </button>
        }
      />

      {error && (
        <p className="aviso aviso-error" role="alert">
          <PiWarningCircleFill aria-hidden="true" /> {error}
        </p>
      )}

      {eliminadas.length ? (
        <div className="grid-archivo">
          {eliminadas.map((p) => (
            <article key={p.id} className="tarjeta-archivo">
              <header>
                <h2>{p.nombre}</h2>
                <span className="chip chip-cultivo">{p.tipo_cultivo}</span>
              </header>
              <dl>
                <div>
                  <dt><PiUser aria-hidden="true" /> Responsable</dt>
                  <dd>{p.responsable}</dd>
                </div>
                <div>
                  <dt><PiMapPin aria-hidden="true" /> Zona</dt>
                  <dd>{p.ubicacion}</dd>
                </div>
                <div>
                  <dt><PiDrop aria-hidden="true" /> Último riego</dt>
                  <dd>{formatoFecha(p.ultimo_riego)}</dd>
                </div>
                {p.updatedAt && (
                  <div className="dato-baja">
                    <dt><PiTrash aria-hidden="true" /> Dada de baja</dt>
                    <dd>{formatoFecha(p.updatedAt)}</dd>
                  </div>
                )}
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            icono={<PiArchive />}
            titulo="El archivo está vacío"
            texto="Cuando una parcela deje de llegar desde el campo, aparecerá aquí después de sincronizar."
          />
        </div>
      )}
    </div>
  );
};

export default Archivo;
