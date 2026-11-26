import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PiPlant,
  PiGrains,
  PiUser,
  PiMapPin,
  PiDrop,
  PiTrash,
  PiArrowsClockwise,
  PiArchive,
} from "react-icons/pi";
import "../styles/parcelasEliminadas.css";

interface Parcela {
  id: number;
  nombre: string;
  tipo_cultivo: string;
  responsable: string;
  ubicacion: string;
  ultimo_riego: string;
  updatedAt?: string;
}

const ParcelasEliminadas: React.FC = () => {
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [cargando, setCargando] = useState(false);

  const fetchEliminadas = async () => {
    try {
      const res = await axios.get("http://localhost:4000/parcel/eliminadas");
      setParcelas(res.data);
    } catch (error) {
      console.error("Error al obtener parcelas eliminadas", error);
    }
  };

  useEffect(() => {
    fetchEliminadas();
  }, []);

  const sincronizarParcelas = async () => {
    setCargando(true);
    try {
      await axios.post("http://localhost:4000/parcel/sync");
      await fetchEliminadas();
    } catch (error) {
      console.error("Error al sincronizar parcelas", error);
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(fecha));
  };

  return (
    <div className="panel-eliminadas">
      <div className="cabecera-panel">
        <div>
          <h2>Parcelas eliminadas</h2>
          <p className="eslogan">No solo vemos lo que crece. También lo que se pierde.</p>
        </div>
        <button className="btn-sincronizar" onClick={sincronizarParcelas} disabled={cargando}>
          <PiArrowsClockwise aria-hidden="true" className={cargando ? "girando" : ""} />
          {cargando ? "Sincronizando..." : "Sincronizar"}
        </button>
      </div>

      <div className="lista-eliminadas">
        {parcelas.length === 0 ? (
          <div className="mensaje-vacio">
            <PiArchive aria-hidden="true" />
            <p>No hay parcelas eliminadas actualmente.</p>
          </div>
        ) : (
          parcelas.map((parcela) => (
            <div key={parcela.id} className="tarjeta-eliminada">
              <h3>
                <PiPlant aria-hidden="true" /> {parcela.nombre}
              </h3>

              <div className="detalle-linea">
                <span><PiGrains aria-hidden="true" /> Cultivo</span> {parcela.tipo_cultivo}
              </div>

              <div className="detalle-linea">
                <span><PiUser aria-hidden="true" /> Responsable</span> {parcela.responsable}
              </div>

              <div className="detalle-linea">
                <span><PiMapPin aria-hidden="true" /> Ubicación</span> {parcela.ubicacion}
              </div>

              <div className="detalle-linea">
                <span><PiDrop aria-hidden="true" /> Último riego</span> {formatearFecha(parcela.ultimo_riego)}
              </div>

              {parcela.updatedAt && (
                <div className="detalle-linea detalle-eliminada">
                  <span><PiTrash aria-hidden="true" /> Eliminada el</span> {formatearFecha(parcela.updatedAt)}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ParcelasEliminadas;
