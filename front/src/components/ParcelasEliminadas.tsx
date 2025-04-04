import React, { useEffect, useState } from "react";
import axios from "axios";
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
      await fetchEliminadas(); // Refrescar después de sincronizar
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
        <h2>Parcelas Eliminadas</h2>
        <button className="btn-sincronizar" onClick={sincronizarParcelas} disabled={cargando}>
          {cargando ? "Sincronizando..." : "🔄 Sincronizar"}
        </button>
      </div>
      <p className="eslogan">"No solo vemos lo que crece. También lo que se pierde."</p>

      <div className="lista-eliminadas">
        {parcelas.length === 0 ? (
          <p className="mensaje-vacio">No hay parcelas eliminadas actualmente.</p>
        ) : (
          parcelas.map((parcela) => (
            <div key={parcela.id} className="tarjeta-eliminada">
              <h3>🪴 {parcela.nombre}</h3>

              <div className="detalle-linea">
                <span>🌾 Cultivo:</span> {parcela.tipo_cultivo}
              </div>

              <div className="detalle-linea">
                <span>👨‍🌾 Responsable:</span> {parcela.responsable}
              </div>

              <div className="detalle-linea">
                <span>📍 Ubicación:</span> {parcela.ubicacion}
              </div>

              <div className="detalle-linea">
                <span>💧 Último riego:</span> {formatearFecha(parcela.ultimo_riego)}
              </div>

              {parcela.updatedAt && (
                <div className="detalle-linea">
                  <span>🗑️ Eliminada el:</span> {formatearFecha(parcela.updatedAt)}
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
