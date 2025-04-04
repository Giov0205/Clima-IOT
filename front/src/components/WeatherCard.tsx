import React from "react";
import "../styles/weatherCard.css";

type WeatherType = "temperatura" | "humedad" | "lluvia" | "sol";

interface WeatherCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  type: WeatherType;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ title, value, icon, type }) => (
  <div className={`weather-card card-${type}`}>
    <h3>{title}</h3>
    {icon && <div className="icon">{icon}</div>}
    <p>{value}</p>
  </div>
);

export default WeatherCard;
