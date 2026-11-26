import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Preferencia = "claro" | "oscuro" | "sistema";
type Tema = "claro" | "oscuro";

// Colores ya resueltos para lo que no lee variables CSS (gráficas y mapa).
export interface ColoresTema {
  temperatura: string;
  humedad: string;
  lluvia: string;
  sol: string;
  primario: string;
  texto: string;
  textoSuave: string;
  rejilla: string;
  superficie: string;
  borde: string;
}

interface TemaContexto {
  preferencia: Preferencia;
  tema: Tema;
  setPreferencia: (p: Preferencia) => void;
  alternar: () => void;
  colores: ColoresTema;
}

const CLAVE = "agrosense.tema";

const leerPreferencia = (): Preferencia => {
  try {
    const v = localStorage.getItem(CLAVE);
    return v === "claro" || v === "oscuro" || v === "sistema" ? v : "sistema";
  } catch {
    return "sistema";
  }
};

const consultaOscuro = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

const leerColores = (): ColoresTema => {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string) => css.getPropertyValue(n).trim();
  return {
    temperatura: v("--temp"),
    humedad: v("--hum"),
    lluvia: v("--rain"),
    sol: v("--sun"),
    primario: v("--primary"),
    texto: v("--text"),
    textoSuave: v("--text-muted"),
    rejilla: v("--chart-grid"),
    superficie: v("--surface"),
    borde: v("--border"),
  };
};

const Contexto = createContext<TemaContexto | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferencia, setPreferenciaEstado] = useState<Preferencia>(leerPreferencia);
  const [sistemaOscuro, setSistemaOscuro] = useState(consultaOscuro);
  const [colores, setColores] = useState<ColoresTema>(leerColores);

  // Sigue al sistema operativo cuando la preferencia es "sistema"
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const cambio = (e: MediaQueryListEvent) => setSistemaOscuro(e.matches);
    mq.addEventListener("change", cambio);
    return () => mq.removeEventListener("change", cambio);
  }, []);

  const tema: Tema = preferencia === "sistema" ? (sistemaOscuro ? "oscuro" : "claro") : preferencia;

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.dataset.theme = tema === "oscuro" ? "dark" : "light";
    setColores(leerColores());
  }, [tema]);

  const setPreferencia = (p: Preferencia) => {
    setPreferenciaEstado(p);
    try {
      localStorage.setItem(CLAVE, p);
    } catch {
      /* sin almacenamiento: solo dura esta sesión */
    }
  };

  const valor = useMemo<TemaContexto>(
    () => ({
      preferencia,
      tema,
      setPreferencia,
      alternar: () => setPreferencia(tema === "oscuro" ? "claro" : "oscuro"),
      colores,
    }),
    [preferencia, tema, colores]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
};

export const useTema = () => {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useTema debe usarse dentro de ThemeProvider");
  return ctx;
};
