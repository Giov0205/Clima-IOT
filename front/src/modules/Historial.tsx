import React, { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PiArrowsClockwise, PiDownloadSimple, PiCheckCircleFill, PiWarningCircleFill, PiChartLineUp } from "react-icons/pi";
import { useCampo } from "../context/DataContext";
import { useTema } from "../context/ThemeContext";
import { VARIABLES, descargarCSV, formatoFecha, formatoHora, formatoValor, resumen, type Variable } from "../lib/agro";
import { EmptyState, PageHeader } from "../components/ui/ui";

const RANGOS = [
  { id: 12, nombre: "Últimas 12" },
  { id: 30, nombre: "Últimas 30" },
  { id: 0, nombre: "Todas" },
];

const Historial: React.FC = () => {
  const { historial, sincronizarSensor, errorLocal } = useCampo();
  const { colores } = useTema();
  const [rango, setRango] = useState(30);
  const [variableActiva, setVariableActiva] = useState<Variable>("temperatura");
  const [sincronizando, setSincronizando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const datos = useMemo(() => {
    const recorte = rango ? historial.slice(-rango) : historial;
    return recorte.map((m) => ({ ...m, hora: formatoHora(m.fecha) }));
  }, [historial, rango]);

  const def = VARIABLES.find((v) => v.key === variableActiva)!;
  const estad = resumen(datos, variableActiva);
  const color = colores[variableActiva];

  const sincronizar = async () => {
    setSincronizando(true);
    try {
      const mensaje = await sincronizarSensor();
      setAviso({ tipo: "ok", texto: mensaje });
    } catch {
      setAviso({ tipo: "error", texto: "No se pudo sincronizar. Revisa que el servidor de AgroSense esté encendido." });
    } finally {
      setSincronizando(false);
      window.setTimeout(() => setAviso(null), 5000);
    }
  };

  const exportar = () =>
    descargarCSV(
      `historial-clima-${new Date().toISOString().slice(0, 10)}.csv`,
      datos.map((m) => ({
        Fecha: formatoFecha(m.fecha),
        "Temperatura (°C)": m.temperatura,
        "Humedad (%)": m.humedad,
        "Lluvia (mm)": m.lluvia,
        "Radiación solar (W/m²)": m.sol,
      }))
    );

  const ejes = { fontSize: 12, fill: colores.textoSuave };
  const tooltip = {
    contentStyle: { background: colores.superficie, border: `1px solid ${colores.borde}`, borderRadius: 10, color: colores.texto },
    labelStyle: { color: colores.textoSuave },
  };

  return (
    <div className="modulo">
      <PageHeader
        titulo="Historial"
        acciones={
          <>
            <button className="btn btn-secundario" onClick={exportar} disabled={!datos.length}>
              <PiDownloadSimple aria-hidden="true" /> Exportar CSV
            </button>
            <button className="btn btn-primario" onClick={sincronizar} disabled={sincronizando}>
              <PiArrowsClockwise aria-hidden="true" className={sincronizando ? "girando" : ""} />
              {sincronizando ? "Sincronizando…" : "Sincronizar"}
            </button>
          </>
        }
      />

      {aviso && (
        <p className={`aviso aviso-${aviso.tipo}`} role="status">
          {aviso.tipo === "ok" ? <PiCheckCircleFill aria-hidden="true" /> : <PiWarningCircleFill aria-hidden="true" />}
          {aviso.texto}
        </p>
      )}

      {!historial.length ? (
        <div className="panel">
          <EmptyState
            icono={<PiChartLineUp />}
            titulo={errorLocal ? "No hay conexión con el servidor" : "Todavía no hay lecturas guardadas"}
            texto={errorLocal ?? "Presiona Sincronizar para guardar la primera lectura del sensor general."}
          />
        </div>
      ) : (
        <>
          <section className="panel">
            <div className="panel-head panel-head-wrap">
              <div className="segmentado" role="tablist" aria-label="Variable">
                {VARIABLES.map((v) => (
                  <button
                    key={v.key}
                    role="tab"
                    aria-selected={variableActiva === v.key}
                    className={`segmento seg-${v.key} ${variableActiva === v.key ? "activo" : ""}`}
                    onClick={() => setVariableActiva(v.key)}
                  >
                    {v.nombre}
                  </button>
                ))}
              </div>
              <div className="segmentado segmentado-chico" role="tablist" aria-label="Rango">
                {RANGOS.map((r) => (
                  <button
                    key={r.id}
                    role="tab"
                    aria-selected={rango === r.id}
                    className={`segmento ${rango === r.id ? "activo" : ""}`}
                    onClick={() => setRango(r.id)}
                  >
                    {r.nombre}
                  </button>
                ))}
              </div>
            </div>

            <div className="estadisticas">
              <div>
                <span>Última</span>
                <strong>{formatoValor(datos[datos.length - 1]?.[variableActiva], variableActiva)}</strong>
              </div>
              <div>
                <span>Promedio</span>
                <strong>{estad ? formatoValor(estad.promedio, variableActiva) : "—"}</strong>
              </div>
              <div>
                <span>Mínima</span>
                <strong>{estad ? formatoValor(estad.min, variableActiva) : "—"}</strong>
              </div>
              <div>
                <span>Máxima</span>
                <strong>{estad ? formatoValor(estad.max, variableActiva) : "—"}</strong>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={datos} margin={{ top: 10, right: 12, bottom: 0, left: -8 }}>
                <defs>
                  <linearGradient id="h-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={colores.rejilla} />
                <XAxis dataKey="hora" tick={ejes} tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis tick={ejes} tickLine={false} axisLine={false} domain={["auto", "auto"]} width={52} />
                <Tooltip {...tooltip} formatter={(v: any) => [formatoValor(v, variableActiva), def.nombre]} />
                <Area
                  type="monotone"
                  dataKey={variableActiva}
                  stroke={color}
                  strokeWidth={2.5}
                  fill="url(#h-area)"
                  activeDot={{ r: 5, strokeWidth: 0 }}
                  isAnimationActive
                  animationDuration={500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Lluvia y radiación solar</h2>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={datos} margin={{ top: 10, right: 0, bottom: 0, left: -8 }}>
                <CartesianGrid vertical={false} stroke={colores.rejilla} />
                <XAxis dataKey="hora" tick={ejes} tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis yAxisId="mm" tick={ejes} tickLine={false} axisLine={false} unit=" mm" width={56} />
                <YAxis yAxisId="sol" orientation="right" tick={ejes} tickLine={false} axisLine={false} width={48} />
                <Tooltip
                  {...tooltip}
                  formatter={(v: any, n: any) => [n === "Lluvia" ? formatoValor(v, "lluvia") : formatoValor(v, "sol"), n]}
                />
                <Bar yAxisId="mm" dataKey="lluvia" name="Lluvia" fill={colores.lluvia} radius={[4, 4, 0, 0]} maxBarSize={18} />
                <Line yAxisId="sol" type="monotone" dataKey="sol" name="Sol" stroke={colores.sol} strokeWidth={2.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </section>
        </>
      )}
    </div>
  );
};

export default Historial;
