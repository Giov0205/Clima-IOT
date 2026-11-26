import React from "react";
import { PiPlantFill } from "react-icons/pi";
import { WiThermometer, WiHumidity, WiRain, WiDaySunny } from "react-icons/wi";
import "../styles/auth.css";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

// Parcelas del campo de fondo: cada una con su cultivo (color) y la dirección de sus surcos.
// "sensor" marca las parcelas que tienen una estación midiendo.
// Cultivos: maíz, chile, frijol, pasto y parcelas en barbecho (café).
const CULTIVOS = ["#14532d", "#3f6212", "#166534", "#1f4d2b", "#4d7c0f", "#5b4a16", "#15803d", "#365314", "#1a5c32"];
const SURCOS = [90, 0, 45, 0, 90, -30, 60, 0];
const CON_SENSOR = new Set([9, 20, 27, 38]);

const PARCELAS = Array.from({ length: 48 }, (_, i) => ({
  c: CULTIVOS[(i * 5 + Math.floor(i / 8)) % CULTIVOS.length],
  a: SURCOS[(i * 3) % SURCOS.length],
  sensor: CON_SENSOR.has(i),
}));

// Marco visual compartido por Login, Registro y Pregunta de seguridad:
// el campo visto desde arriba de fondo y el formulario en una tarjeta de vidrio.
// Solo presentación: el formulario y su lógica llegan como children.
const AuthShell: React.FC<AuthShellProps> = ({ title, subtitle, icon, children }) => (
  <div className="auth-scene">
    <div className="auth-field" aria-hidden="true">
      {PARCELAS.map((p, i) => (
        <span
          key={i}
          className={p.sensor ? "plot has-sensor" : "plot"}
          style={{ "--c": p.c, "--a": `${p.a}deg`, "--d": `${(i % 3) * 0.9}s` } as React.CSSProperties}
        />
      ))}
    </div>

    <header className="auth-brand">
      <h1 className="logo-agrosense">
        <PiPlantFill aria-hidden="true" />
        AgroSense
      </h1>
      <p className="login-slogan">Cultiva con datos, decide con certeza.</p>

      <ul className="auth-sensors" aria-label="Lo que mide cada estación">
        <li><WiThermometer aria-hidden="true" /> Temperatura</li>
        <li><WiHumidity aria-hidden="true" /> Humedad</li>
        <li><WiRain aria-hidden="true" /> Lluvia</li>
        <li><WiDaySunny aria-hidden="true" /> Radiación solar</li>
      </ul>
    </header>

    <main className="auth-container">
      {icon && <div className="auth-icon">{icon}</div>}
      <h2>{title}</h2>
      {subtitle && <p className="auth-sub">{subtitle}</p>}
      {children}
    </main>
  </div>
);

export default AuthShell;
