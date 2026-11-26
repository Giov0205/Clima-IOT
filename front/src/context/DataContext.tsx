import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  API_CAMPO,
  API_LOCAL,
  generarAlertas,
  guardarUmbrales,
  leerUmbrales,
  type Alerta,
  type Lectura,
  type Medicion,
  type Parcela,
  type Umbrales,
} from "../lib/agro";

interface DatosCampo {
  sensores: Lectura | null;
  parcelas: Parcela[];
  historial: Medicion[];
  eliminadas: Parcela[];
  alertas: Alerta[];
  umbrales: Umbrales;
  setUmbrales: (u: Umbrales) => void;
  cargando: boolean;
  errorCampo: string | null;
  errorLocal: string | null;
  actualizado: Date | null;
  recargar: () => Promise<void>;
  sincronizarSensor: () => Promise<string>;
  sincronizarParcelas: () => Promise<void>;
}

const Contexto = createContext<DatosCampo | null>(null);

// Las lecturas del campo se refrescan solas cada minuto
const INTERVALO_MS = 60_000;

const encabezados = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : undefined;
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sensores, setSensores] = useState<Lectura | null>(null);
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [historial, setHistorial] = useState<Medicion[]>([]);
  const [eliminadas, setEliminadas] = useState<Parcela[]>([]);
  const [umbrales, setUmbralesEstado] = useState<Umbrales>(leerUmbrales);
  const [cargando, setCargando] = useState(true);
  const [errorCampo, setErrorCampo] = useState<string | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [actualizado, setActualizado] = useState<Date | null>(null);

  const cargarCampo = useCallback(async () => {
    try {
      const { data } = await axios.get(API_CAMPO);
      setSensores(data?.sensores ?? null);
      setParcelas(Array.isArray(data?.parcelas) ? data.parcelas : []);
      setErrorCampo(null);
      setActualizado(new Date());
    } catch {
      setErrorCampo("No llegan lecturas del campo. Revisa tu conexión a internet.");
    }
  }, []);

  const cargarHistorial = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_LOCAL}/sensor-general`, { headers: encabezados() });
      const ordenado = (Array.isArray(data) ? data : [])
        .map((m: Medicion) => ({
          fecha: m.fecha,
          temperatura: Number(m.temperatura),
          humedad: Number(m.humedad),
          lluvia: Number(m.lluvia),
          sol: Number(m.sol),
        }))
        .sort((a: Medicion, b: Medicion) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
      setHistorial(ordenado);
      setErrorLocal(null);
    } catch (err) {
      // El servidor responde 404 cuando todavía no hay mediciones guardadas
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        setHistorial([]);
        setErrorLocal(null);
      } else {
        setErrorLocal("El servidor de AgroSense no responde. Inícialo con npm run dev en la carpeta back.");
      }
    }
  }, []);

  const cargarEliminadas = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_LOCAL}/parcel/eliminadas`);
      setEliminadas(Array.isArray(data) ? data : []);
    } catch {
      /* el aviso de servidor apagado ya lo muestra cargarHistorial */
    }
  }, []);

  const recargar = useCallback(async () => {
    await Promise.all([cargarCampo(), cargarHistorial(), cargarEliminadas()]);
    setCargando(false);
  }, [cargarCampo, cargarHistorial, cargarEliminadas]);

  useEffect(() => {
    recargar();
    const id = window.setInterval(cargarCampo, INTERVALO_MS);
    return () => window.clearInterval(id);
  }, [recargar, cargarCampo]);

  const sincronizarSensor = useCallback(async () => {
    const { data } = await axios.post(`${API_LOCAL}/sensor-general/sync`, null, { headers: encabezados() });
    await Promise.all([cargarHistorial(), cargarCampo()]);
    return (data?.mensaje as string) || "Lecturas sincronizadas.";
  }, [cargarHistorial, cargarCampo]);

  const sincronizarParcelas = useCallback(async () => {
    await axios.post(`${API_LOCAL}/parcel/sync`);
    await Promise.all([cargarEliminadas(), cargarCampo()]);
  }, [cargarEliminadas, cargarCampo]);

  const setUmbrales = useCallback((u: Umbrales) => {
    setUmbralesEstado(u);
    guardarUmbrales(u);
  }, []);

  const alertas = useMemo(() => generarAlertas(parcelas, umbrales), [parcelas, umbrales]);

  const valor: DatosCampo = {
    sensores,
    parcelas,
    historial,
    eliminadas,
    alertas,
    umbrales,
    setUmbrales,
    cargando,
    errorCampo,
    errorLocal,
    actualizado,
    recargar,
    sincronizarSensor,
    sincronizarParcelas,
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
};

export const useCampo = () => {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useCampo debe usarse dentro de DataProvider");
  return ctx;
};
