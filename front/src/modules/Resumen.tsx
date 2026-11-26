import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import {
  PiThermometerSimpleFill,
  PiDropFill,
  PiCloudRainFill,
  PiSunFill,
  PiArrowRight,
  PiCheckCircle,
  PiThermometerHotFill,
  PiDropHalfBottomFill,
} from "react-icons/pi";
import { useCampo } from "../context/DataContext";
import { useTema } from "../context/ThemeContext";
import {
  VARIABLES,
  ETIQUETA_RIEGO,
  estadoRiego,
  estadoVariable,
  formatoHora,
  formatoValor,
  haceCuanto,
  type EstadoRiego,
  type Variable,
} from "../lib/agro";
import { Delta, EmptyState, PageHeader, Skeleton } from "../components/ui/ui";

const ICONOS: Record<Variable, React.ReactNode> = {
  temperatura: <PiThermometerSimpleFill />,
  humedad: <PiDropFill />,
  lluvia: <PiCloudRainFill />,
  sol: <PiSunFill />,
};

// Ícono según el tipo de alerta; el color del cuadro (rojo o ámbar) dice qué tan urgente es
const ICONO_ALERTA: Record<string, React.ReactNode> = {
  calor: <PiThermometerHotFill />,
  humedad: <PiDropHalfBottomFill />,
  lluvia: <PiCloudRainFill />,
  riego: <PiDropFill />,
};

const saludo = () => {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
};

const Resumen: React.FC = () => {
  const { sensores, parcelas, historial, alertas, umbrales, cargando } = useCampo();
  const { colores } = useTema();

  const ultimos = historial.slice(-24);
  const ultima = historial.length ? historial[historial.length - 1] : undefined;

  // Reparto de parcelas por cultivo
  const cultivos = useMemo(() => {
    const conteo: Record<string, number> = {};
    parcelas.forEach((p) => (conteo[p.tipo_cultivo] = (conteo[p.tipo_cultivo] ?? 0) + 1));
    return Object.entries(conteo)
      .map(([nombre, total]) => ({ nombre, total }))
      .sort((a, b) => b.total - a.total);
  }, [parcelas]);

  const PALETA_CULTIVOS = [colores.primario, colores.temperatura, colores.sol, colores.lluvia, colores.humedad, colores.textoSuave];

  // Estado de riego de todas las parcelas
  const riego = useMemo(() => {
    const grupos: Record<EstadoRiego, number> = { "al-dia": 0, pronto: 0, atrasado: 0 };
    parcelas.forEach((p) => grupos[estadoRiego(p, umbrales)]++);
    return grupos;
  }, [parcelas, umbrales]);

  const porRegar = parcelas
    .filter((p) => estadoRiego(p, umbrales) !== "al-dia")
    .sort((a, b) => new Date(a.ultimo_riego).getTime() - new Date(b.ultimo_riego).getTime())
    .slice(0, 4);

  const datosClima = ultimos.map((m) => ({ hora: formatoHora(m.fecha), temperatura: m.temperatura, humedad: m.humedad }));

  return (
    <div className="modulo">
      <PageHeader
        mostrarTitulo
        titulo={`${saludo()}, este es tu campo hoy`}
        descripcion={
          parcelas.length
            ? `${parcelas.length} parcelas${alertas.length ? `, ${alertas.length} avisos por revisar` : ", todo en orden"}`
            : undefined
        }
      />

      {/* Lecturas actuales: una tarjeta pastel por sensor, como "Today's Sales" en la referencia */}
      <section className="panel panel-sensores" aria-labelledby="titulo-lecturas">
        <div className="panel-head">
          <div>
            <h2 id="titulo-lecturas">Ahora en el campo</h2>
            <p>Sensor general</p>
          </div>
        </div>
        <div className="sensor-strip">
          {VARIABLES.map((v) => {
            const valor = sensores?.[v.key];
            const estado = estadoVariable(v.key, valor, umbrales);
            return (
              <article className={`sensor sensor-${v.key}`} key={v.key}>
                <div className="sensor-top">
                  <span className="sensor-icono" aria-hidden="true">{ICONOS[v.key]}</span>
                  {estado && <span className={`estado tono-${estado.tono}`}>{estado.texto}</span>}
                </div>
                {cargando ? (
                  <Skeleton alto={32} ancho="60%" />
                ) : (
                  <p className="sensor-valor">{formatoValor(valor, v.key)}</p>
                )}
                <h3>{v.nombre}</h3>
                <Delta
                  actual={Number(valor)}
                  anterior={ultima?.[v.key]}
                  unidad={v.unidad}
                  decimales={v.decimales || 0}
                />
              </article>
            );
          })}
        </div>
      </section>

      <div className="grid-resumen">
        {/* Clima de las últimas lecturas */}
        <section className="panel panel-clima">
          <div className="panel-head">
            <div>
              <h2>Clima de las últimas horas</h2>
              <ul className="leyenda-linea" aria-label="Leyenda">
                <li><span style={{ background: colores.temperatura }} />Temperatura (°C)</li>
                <li><span style={{ background: colores.humedad }} />Humedad (%)</li>
              </ul>
            </div>
            <Link to="/dashboard/historial" className="link-accion">
              Ver historial <PiArrowRight aria-hidden="true" />
            </Link>
          </div>
          {datosClima.length > 1 ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={datosClima} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                <defs>
                  <linearGradient id="r-temp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colores.temperatura} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={colores.temperatura} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="r-hum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colores.humedad} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={colores.humedad} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={colores.rejilla} />
                <XAxis dataKey="hora" tick={{ fontSize: 12, fill: colores.textoSuave }} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis yAxisId="t" tick={{ fontSize: 12, fill: colores.textoSuave }} tickLine={false} axisLine={false} unit="°" domain={["dataMin - 1", "dataMax + 1"]} />
                <YAxis yAxisId="h" orientation="right" tick={{ fontSize: 12, fill: colores.textoSuave }} tickLine={false} axisLine={false} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: colores.superficie, border: `1px solid ${colores.borde}`, borderRadius: 10, color: colores.texto }}
                  formatter={(valor: any, nombre: any) => [nombre === "Temperatura" ? `${valor} °C` : `${valor}%`, nombre]}
                />
                <Area yAxisId="t" type="monotone" dataKey="temperatura" name="Temperatura" stroke={colores.temperatura} strokeWidth={2.5} fill="url(#r-temp)" />
                <Area yAxisId="h" type="monotone" dataKey="humedad" name="Humedad" stroke={colores.humedad} strokeWidth={2} fill="url(#r-hum)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              icono={<PiCloudRainFill />}
              titulo="Aún no hay historial"
              texto="Sincroniza el sensor desde Historial para empezar a guardar lecturas."
              accion={<Link to="/dashboard/historial" className="btn btn-secundario">Ir a Historial</Link>}
            />
          )}
        </section>

        {/* Alertas más importantes */}
        <section className="panel panel-alertas">
          <div className="panel-head">
            <div>
              <h2>Alertas{alertas.length > 0 && <span className="titulo-num">{alertas.length}</span>}</h2>
            </div>
            <Link to="/dashboard/alertas" className="link-accion">
              Todas <PiArrowRight aria-hidden="true" />
            </Link>
          </div>
          {alertas.length ? (
            <ul className="lista-alertas compacta">
              {alertas.slice(0, 6).map((a) => (
                <li key={a.id} className={`alerta alerta-${a.severidad}`}>
                  <span className="alerta-icono" aria-hidden="true">
                    {ICONO_ALERTA[a.tipo]}
                  </span>
                  <div>
                    <p className="alerta-titulo">{a.titulo}</p>
                    <p className="alerta-detalle">
                      {a.parcela && <b>{a.parcela.nombre}. </b>}
                      {a.detalle}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icono={<PiCheckCircle />} titulo="Todo en orden" texto="Sin alertas activas." />
          )}
        </section>

        {/* Cultivos */}
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Parcelas por cultivo</h2>
            </div>
          </div>
          {cultivos.length ? (
            <div className="dona">
              <div className="dona-grafica">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={cultivos} dataKey="total" nameKey="nombre" innerRadius={56} outerRadius={82} paddingAngle={2} stroke="none">
                      {cultivos.map((c, i) => (
                        <Cell key={c.nombre} fill={PALETA_CULTIVOS[i % PALETA_CULTIVOS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="dona-centro">
                  <strong>{parcelas.length}</strong>
                  <span>parcelas</span>
                </div>
              </div>
              <ul className="leyenda">
                {cultivos.map((c, i) => (
                  <li key={c.nombre}>
                    <span className="leyenda-color" style={{ background: PALETA_CULTIVOS[i % PALETA_CULTIVOS.length] }} />
                    {c.nombre}
                    <b>{c.total}</b>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Skeleton alto={180} />
          )}
        </section>

        {/* Riego */}
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Estado de riego</h2>
            </div>
            <Link to="/dashboard/parcelas" className="link-accion">
              Parcelas <PiArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="barra-riego" role="img" aria-label={`${riego["al-dia"]} al día, ${riego.pronto} por regar pronto, ${riego.atrasado} atrasadas`}>
            {(["al-dia", "pronto", "atrasado"] as EstadoRiego[]).map((e) =>
              riego[e] ? <span key={e} className={`riego-${e}`} style={{ flexGrow: riego[e] }} /> : null
            )}
          </div>
          <ul className="riego-conteo">
            {(["al-dia", "pronto", "atrasado"] as EstadoRiego[]).map((e) => (
              <li key={e}>
                <span className={`chip-punto riego-${e}`} aria-hidden="true" />
                {ETIQUETA_RIEGO[e]}
                <b>{riego[e]}</b>
              </li>
            ))}
          </ul>
          {porRegar.length > 0 && (
            <ul className="lista-simple">
              {porRegar.map((p) => (
                <li key={p.id}>
                  <span>{p.nombre}</span>
                  <span className="texto-suave">{haceCuanto(p.ultimo_riego)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default Resumen;
