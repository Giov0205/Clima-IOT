import React from "react";
import { PiArrowUpRight, PiArrowDownRight, PiMinus } from "react-icons/pi";

/* Encabezado de cada módulo: título, explicación corta y acciones a la derecha */
/* El nombre de la sección ya se ve grande en la barra superior; por eso el h1 de cada
   módulo queda solo para lectores de pantalla, salvo que se pida mostrarlo (saludo del Resumen). */
export const PageHeader: React.FC<{
  titulo: string;
  descripcion?: string;
  acciones?: React.ReactNode;
  mostrarTitulo?: boolean;
}> = ({ titulo, descripcion, acciones, mostrarTitulo = false }) => (
  <div className={`page-header ${!descripcion && !mostrarTitulo ? "solo-acciones" : ""}`}>
    <div>
      <h1 className={mostrarTitulo ? undefined : "sr-only"}>{titulo}</h1>
      {descripcion && <p>{descripcion}</p>}
    </div>
    {acciones && <div className="page-actions">{acciones}</div>}
  </div>
);

/* Pantalla vacía que dice qué hacer, no solo que no hay nada */
export const EmptyState: React.FC<{
  icono: React.ReactNode;
  titulo: string;
  texto?: string;
  accion?: React.ReactNode;
}> = ({ icono, titulo, texto, accion }) => (
  <div className="empty-state">
    <div className="empty-icon" aria-hidden="true">{icono}</div>
    <h3>{titulo}</h3>
    {texto && <p>{texto}</p>}
    {accion}
  </div>
);

/* Mini gráfica de tendencia con contexto: qué periodo muestra, entre qué valores se movió
   y, al pasar el dedo o el mouse, el valor exacto de cada lectura. */
export interface PuntoTendencia {
  valor: number;
  etiqueta: string;
}

export const Tendencia: React.FC<{
  nombre: string;
  puntos: PuntoTendencia[];
  color: string;
  formato: (n: number) => string;
  alto?: number;
}> = ({ nombre, puntos, color, formato, alto = 44 }) => {
  const id = "tn" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [activo, setActivo] = React.useState<number | null>(null);
  const datos = puntos.filter((p) => Number.isFinite(p.valor));

  if (datos.length < 2) {
    return (
      <div className="tendencia">
        <div className="tendencia-vacia" style={{ height: alto }} />
      </div>
    );
  }

  const ancho = 200;
  const valores = datos.map((p) => p.valor);
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const rango = max - min || 1;
  const xy = datos.map((p, i) => {
    const x = (i / (datos.length - 1)) * ancho;
    const y = alto - 4 - ((p.valor - min) / rango) * (alto - 8);
    return [x, y] as const;
  });
  const linea = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${linea} L${ancho},${alto} L0,${alto} Z`;
  const indice = activo ?? datos.length - 1;
  const [px, py] = xy[indice];

  const mover = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setActivo(Math.round(t * (datos.length - 1)));
  };

  const primera = datos[0];
  const ultima = datos[datos.length - 1];

  return (
    <figure className="tendencia">
      <figcaption className="tendencia-info" aria-live="polite">
        {activo !== null && (
          <>
            <b>{formato(datos[activo].valor)}</b> a las {datos[activo].etiqueta}
          </>
        )}
      </figcaption>
      <div className="tendencia-lienzo">
      <svg
        className="tendencia-grafica"
        viewBox={`0 0 ${ancho} ${alto}`}
        preserveAspectRatio="none"
        style={{ height: alto }}
        role="img"
        aria-label={`${nombre}: pasó de ${formato(primera.valor)} a las ${primera.etiqueta} a ${formato(ultima.valor)} a las ${ultima.etiqueta}`}
        onPointerMove={mover}
        onPointerDown={mover}
        onPointerLeave={() => setActivo(null)}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${id})`} />
        <path d={linea} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {activo !== null && (
          <line x1={px} x2={px} y1="0" y2={alto} stroke={color} strokeOpacity="0.5" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {/* El punto va fuera del SVG para que no se deforme con el ancho */}
      <span
        className="tendencia-punto"
        style={{ left: `${(px / ancho) * 100}%`, top: py, background: color }}
        aria-hidden="true"
      />
      </div>
      <div className="tendencia-eje" aria-hidden="true">
        <span>{primera.etiqueta}</span>
        <span>{ultima.etiqueta}</span>
      </div>
    </figure>
  );
};

/* Cambio contra la última lectura guardada, dicho en palabras: "Subió 0.4 °C desde las 10:05 a. m." */
export const Delta: React.FC<{
  actual?: number;
  anterior?: number;
  unidad: string;
  decimales?: number;
  desde?: string;
}> = ({ actual, anterior, unidad, decimales = 1, desde }) => {
  if (actual === undefined || anterior === undefined || !Number.isFinite(actual) || !Number.isFinite(anterior)) {
    return null;
  }
  const cuando = desde ? ` desde las ${desde}` : "";
  const dif = actual - anterior;
  const texto = Math.abs(dif).toLocaleString("es-MX", { maximumFractionDigits: decimales });
  if (Math.abs(dif) < 10 ** -decimales / 2) {
    return (
      <span className="delta delta-neutro">
        <PiMinus aria-hidden="true" /> Sin cambio{cuando}
      </span>
    );
  }
  const sube = dif > 0;
  return (
    <span className={`delta ${sube ? "delta-sube" : "delta-baja"}`}>
      {sube ? <PiArrowUpRight aria-hidden="true" /> : <PiArrowDownRight aria-hidden="true" />}
      {sube ? "Subió" : "Bajó"} {texto}
      {unidad === "%" ? "%" : ` ${unidad}`}
      {cuando}
    </span>
  );
};

/* Punto que late: los datos están llegando en vivo */
export const EnVivo: React.FC<{ texto: string; apagado?: boolean }> = ({ texto, apagado }) => (
  <span className={`en-vivo ${apagado ? "apagado" : ""}`}>
    <span className="en-vivo-punto" aria-hidden="true" />
    {texto}
  </span>
);

/* Esqueleto mientras cargan los datos */
export const Skeleton: React.FC<{ alto?: number | string; ancho?: number | string; className?: string }> = ({
  alto = 16,
  ancho = "100%",
  className = "",
}) => <span className={`skeleton ${className}`} style={{ height: alto, width: ancho }} aria-hidden="true" />;
