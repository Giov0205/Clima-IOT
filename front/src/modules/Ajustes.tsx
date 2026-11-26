import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PiSun, PiMoon, PiDesktop, PiCheckCircleFill, PiSignOut, PiArrowCounterClockwise } from "react-icons/pi";
import { useTema, type Preferencia } from "../context/ThemeContext";
import { useCampo } from "../context/DataContext";
import { UMBRALES_BASE, type Umbrales } from "../lib/agro";
import { PageHeader } from "../components/ui/ui";

const TEMAS: { id: Preferencia; nombre: string; icono: React.ReactNode }[] = [
  { id: "claro", nombre: "Claro", icono: <PiSun /> },
  { id: "oscuro", nombre: "Oscuro", icono: <PiMoon /> },
  { id: "sistema", nombre: "Como el sistema", icono: <PiDesktop /> },
];

const CAMPOS: { key: keyof Umbrales; etiqueta: string; ayuda: string; unidad: string; min: number; max: number; paso: number }[] = [
  { key: "tempMax", etiqueta: "Temperatura máxima", ayuda: "", unidad: "°C", min: 20, max: 50, paso: 0.5 },
  { key: "humedadMin", etiqueta: "Humedad mínima", ayuda: "", unidad: "%", min: 0, max: 100, paso: 1 },
  { key: "lluviaMax", etiqueta: "Lluvia máxima", ayuda: "", unidad: "mm", min: 0, max: 100, paso: 1 },
  { key: "diasRiegoAviso", etiqueta: "Aviso de riego", ayuda: "Marca “Regar pronto”.", unidad: "días", min: 1, max: 14, paso: 1 },
  { key: "diasRiegoAtraso", etiqueta: "Riego atrasado", ayuda: "Marca “Riego atrasado”.", unidad: "días", min: 1, max: 30, paso: 1 },
];

const Ajustes: React.FC = () => {
  const { preferencia, setPreferencia } = useTema();
  const { umbrales, setUmbrales } = useCampo();
  const [borrador, setBorrador] = useState<Umbrales>(umbrales);
  const [guardado, setGuardado] = useState(false);
  const navigate = useNavigate();

  useEffect(() => setBorrador(umbrales), [umbrales]);

  const error =
    borrador.diasRiegoAviso >= borrador.diasRiegoAtraso
      ? "El aviso de riego debe llegar antes que el atraso."
      : CAMPOS.some((c) => !Number.isFinite(borrador[c.key]))
      ? "Llena todos los límites con un número."
      : "";

  const cambios = JSON.stringify(borrador) !== JSON.stringify(umbrales);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (error) return;
    setUmbrales(borrador);
    setGuardado(true);
    window.setTimeout(() => setGuardado(false), 3000);
  };

  const salir = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="modulo modulo-angosto">
      <PageHeader titulo="Ajustes" />

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Apariencia</h2>
          </div>
        </div>
        <div className="opciones-tema" role="radiogroup" aria-label="Tema">
          {TEMAS.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={preferencia === t.id}
              className={`opcion-tema tema-${t.id} ${preferencia === t.id ? "activo" : ""}`}
              onClick={() => setPreferencia(t.id)}
            >
              <span className="opcion-muestra" aria-hidden="true" />
              <span className="opcion-nombre">
                {t.icono} {t.nombre}
              </span>
            </button>
          ))}
        </div>
      </section>

      <form className="panel" onSubmit={guardar} noValidate>
        <div className="panel-head">
          <div>
            <h2>Límites de alerta</h2>
          </div>
          <button
            type="button"
            className="btn btn-fantasma"
            onClick={() => setBorrador(UMBRALES_BASE)}
          >
            <PiArrowCounterClockwise aria-hidden="true" /> Valores sugeridos
          </button>
        </div>

        <div className="campos-umbral">
          {CAMPOS.map((c) => (
            <label key={c.key} className="campo">
              <span className="campo-etiqueta">{c.etiqueta}</span>
              <span className="campo-control">
                <input
                  type="number"
                  inputMode="decimal"
                  min={c.min}
                  max={c.max}
                  step={c.paso}
                  value={Number.isFinite(borrador[c.key]) ? borrador[c.key] : ""}
                  onChange={(e) => setBorrador({ ...borrador, [c.key]: e.target.value === "" ? NaN : Number(e.target.value) })}
                />
                <span className="campo-unidad">{c.unidad}</span>
              </span>
              {c.ayuda && <span className="campo-ayuda">{c.ayuda}</span>}
            </label>
          ))}
        </div>

        {error && <p className="aviso aviso-error" role="alert">{error}</p>}

        <div className="form-pie">
          {guardado && (
            <span className="guardado" role="status">
              <PiCheckCircleFill aria-hidden="true" /> Cambios guardados
            </span>
          )}
          <button type="submit" className="btn btn-primario" disabled={!cambios || Boolean(error)}>
            Guardar cambios
          </button>
        </div>
      </form>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Sesión</h2>
          </div>
          <button className="btn btn-peligro" onClick={salir}>
            <PiSignOut aria-hidden="true" /> Cerrar sesión
          </button>
        </div>
      </section>
    </div>
  );
};

export default Ajustes;
