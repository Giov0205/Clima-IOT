import React from "react";
import "../styles/weatherCard.css";

type WeatherType = "temperatura" | "humedad" | "lluvia" | "sol";

interface WeatherCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  type: WeatherType;
  /** Posición de la lectura dentro de su escala, de 0 a 1 (solo visual). */
  level?: number;
  /** Texto de la escala, p. ej. "0–45 °C". */
  scale?: string;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ title, value, icon, type, level, scale }) => (
  <div className={`weather-card card-${type}`}>
    <h3>{title}</h3>
    {icon && <div className="icon">{icon}</div>}
    <p>{value}</p>
    {typeof level === "number" && (
      <div className="gauge" aria-hidden="true">
        <div className="gauge-track">
          <div className="gauge-fill" style={{ width: `${Math.round(level * 100)}%` }} />
        </div>
        {scale && <span className="gauge-scale">{scale}</span>}
      </div>
    )}
  </div>
);

export default WeatherCard;
