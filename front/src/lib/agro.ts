// Tipos, formatos y reglas del campo que comparten todos los módulos del dashboard.

export const API_CAMPO = "http://moriahmkt.com/iotapp/updated/";
export const API_LOCAL = "http://localhost:4000";

export type Variable = "temperatura" | "humedad" | "lluvia" | "sol";

export interface Lectura {
  temperatura: number;
  humedad: number;
  lluvia: number;
  sol: number;
}

export interface Parcela {
  id: number;
  nombre: string;
  ubicacion: string;
  responsable: string;
  tipo_cultivo: string;
  ultimo_riego: string;
  latitud: number;
  longitud: number;
  sensor?: Lectura;
  updatedAt?: string;
}

export interface Medicion extends Lectura {
  fecha: string;
}

export const VARIABLES: { key: Variable; nombre: string; unidad: string; max: number; decimales: number }[] = [
  { key: "temperatura", nombre: "Temperatura", unidad: "°C", max: 45, decimales: 1 },
  { key: "humedad", nombre: "Humedad", unidad: "%", max: 100, decimales: 0 },
  { key: "lluvia", nombre: "Lluvia", unidad: "mm", max: 50, decimales: 1 },
  { key: "sol", nombre: "Radiación solar", unidad: "W/m²", max: 1200, decimales: 0 },
];

export const variable = (key: Variable) => VARIABLES.find((v) => v.key === key)!;

/* ---------- Formatos ---------- */

const num = (n: unknown) => {
  const v = Number(n);
  return Number.isFinite(v) ? v : null;
};

export const formatoValor = (valor: unknown, key: Variable, conUnidad = true) => {
  const v = num(valor);
  if (v === null) return "—";
  const def = variable(key);
  const texto = v.toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: def.decimales,
  });
  if (!conUnidad) return texto;
  return key === "humedad" ? `${texto}%` : `${texto} ${def.unidad}`;
};

export const formatoFecha = (fecha: string | Date) =>
  new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(fecha));

export const formatoHora = (fecha: string | Date) =>
  new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(fecha));

const relativo = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });

export const haceCuanto = (fecha: string | Date, ahora = new Date()) => {
  const seg = Math.round((new Date(fecha).getTime() - ahora.getTime()) / 1000);
  const abs = Math.abs(seg);
  if (abs < 60) return "hace un momento";
  if (abs < 3600) return relativo.format(Math.round(seg / 60), "minute");
  if (abs < 86400) return relativo.format(Math.round(seg / 3600), "hour");
  return relativo.format(Math.round(seg / 86400), "day");
};

export const diasDesde = (fecha: string | Date, ahora = new Date()) =>
  Math.max(0, (ahora.getTime() - new Date(fecha).getTime()) / 86_400_000);

/* ---------- Umbrales (se guardan en el navegador desde Ajustes) ---------- */

export interface Umbrales {
  tempMax: number;
  humedadMin: number;
  lluviaMax: number;
  diasRiegoAviso: number;
  diasRiegoAtraso: number;
}

export const UMBRALES_BASE: Umbrales = {
  tempMax: 35,
  humedadMin: 40,
  lluviaMax: 20,
  diasRiegoAviso: 2,
  diasRiegoAtraso: 4,
};

const CLAVE_UMBRALES = "agrosense.umbrales";

export const leerUmbrales = (): Umbrales => {
  try {
    const guardado = localStorage.getItem(CLAVE_UMBRALES);
    return guardado ? { ...UMBRALES_BASE, ...JSON.parse(guardado) } : UMBRALES_BASE;
  } catch {
    return UMBRALES_BASE;
  }
};

export const guardarUmbrales = (u: Umbrales) => {
  try {
    localStorage.setItem(CLAVE_UMBRALES, JSON.stringify(u));
  } catch {
    /* sin almacenamiento: se usan los valores en memoria */
  }
};

/* ---------- Riego ---------- */

export type EstadoRiego = "al-dia" | "pronto" | "atrasado";

export const estadoRiego = (p: Parcela, u: Umbrales, ahora = new Date()): EstadoRiego => {
  const dias = diasDesde(p.ultimo_riego, ahora);
  if (dias >= u.diasRiegoAtraso) return "atrasado";
  if (dias >= u.diasRiegoAviso) return "pronto";
  return "al-dia";
};

export const ETIQUETA_RIEGO: Record<EstadoRiego, string> = {
  "al-dia": "Al día",
  pronto: "Regar pronto",
  atrasado: "Riego atrasado",
};

/* ---------- Alertas ---------- */

export type Severidad = "alta" | "media";

export interface Alerta {
  id: string;
  severidad: Severidad;
  tipo: "calor" | "humedad" | "lluvia" | "riego";
  titulo: string;
  detalle: string;
  parcela?: Parcela;
}

export const generarAlertas = (parcelas: Parcela[], u: Umbrales, ahora = new Date()): Alerta[] => {
  const alertas: Alerta[] = [];

  for (const p of parcelas) {
    const s = p.sensor;
    if (s && Number(s.temperatura) > u.tempMax) {
      alertas.push({
        id: `calor-${p.id}`,
        severidad: "alta",
        tipo: "calor",
        titulo: "Temperatura alta",
        detalle: `${formatoValor(s.temperatura, "temperatura")}, el límite es ${u.tempMax} °C.`,
        parcela: p,
      });
    }
    if (s && Number(s.humedad) < u.humedadMin) {
      alertas.push({
        id: `humedad-${p.id}`,
        severidad: "media",
        tipo: "humedad",
        titulo: "Humedad baja",
        detalle: `${formatoValor(s.humedad, "humedad")}, el mínimo es ${u.humedadMin}%.`,
        parcela: p,
      });
    }
    if (s && Number(s.lluvia) > u.lluviaMax) {
      alertas.push({
        id: `lluvia-${p.id}`,
        severidad: "media",
        tipo: "lluvia",
        titulo: "Lluvia intensa",
        detalle: `${formatoValor(s.lluvia, "lluvia")} acumulados, revisa el drenaje.`,
        parcela: p,
      });
    }
    const riego = estadoRiego(p, u, ahora);
    if (riego !== "al-dia") {
      alertas.push({
        id: `riego-${p.id}`,
        severidad: riego === "atrasado" ? "alta" : "media",
        tipo: "riego",
        titulo: ETIQUETA_RIEGO[riego],
        detalle: `Último riego ${haceCuanto(p.ultimo_riego, ahora)}.`,
        parcela: p,
      });
    }
  }

  return alertas.sort((a, b) => (a.severidad === b.severidad ? 0 : a.severidad === "alta" ? -1 : 1));
};

/* ---------- Estadística ---------- */

export const resumen = (datos: Medicion[], key: Variable) => {
  const valores = datos.map((d) => Number(d[key])).filter(Number.isFinite);
  if (!valores.length) return null;
  const suma = valores.reduce((a, b) => a + b, 0);
  return {
    min: Math.min(...valores),
    max: Math.max(...valores),
    promedio: suma / valores.length,
  };
};

/* ---------- Exportar a CSV ---------- */

export const descargarCSV = (nombreArchivo: string, filas: Record<string, unknown>[]) => {
  if (!filas.length) return;
  const columnas = Object.keys(filas[0]);
  const escapar = (v: unknown) => {
    const t = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const contenido = [columnas.join(","), ...filas.map((f) => columnas.map((c) => escapar(f[c])).join(","))].join("\n");
  // El BOM hace que Excel abra bien los acentos
  const blob = new Blob(["﻿" + contenido], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
};

/* ---------- Lectura en palabras: qué significa el número ---------- */

export type Tono = "ok" | "aviso" | "alerta" | "neutro";

export const estadoVariable = (key: Variable, valor: unknown, u: Umbrales): { texto: string; tono: Tono } | null => {
  const v = Number(valor);
  if (valor === null || valor === undefined || !Number.isFinite(v)) return null;
  switch (key) {
    case "temperatura":
      if (v > u.tempMax) return { texto: "Calor alto", tono: "alerta" };
      if (v > u.tempMax - 3) return { texto: "Caluroso", tono: "aviso" };
      if (v < 10) return { texto: "Frío", tono: "aviso" };
      return { texto: "Normal", tono: "ok" };
    case "humedad":
      if (v < u.humedadMin) return { texto: "Seco", tono: "alerta" };
      if (v > 90) return { texto: "Muy húmedo", tono: "aviso" };
      return { texto: "Normal", tono: "ok" };
    case "lluvia":
      if (v <= 0) return { texto: "Sin lluvia", tono: "neutro" };
      if (v > u.lluviaMax) return { texto: "Lluvia intensa", tono: "alerta" };
      if (v < 2.5) return { texto: "Llovizna", tono: "ok" };
      return { texto: "Lloviendo", tono: "aviso" };
    case "sol":
      if (v < 50) return { texto: "Sin sol", tono: "neutro" };
      if (v < 300) return { texto: "Nublado", tono: "neutro" };
      if (v < 700) return { texto: "Sol parcial", tono: "ok" };
      return { texto: "Sol fuerte", tono: "aviso" };
  }
};
