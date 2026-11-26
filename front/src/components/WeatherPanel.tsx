import React, { useEffect, useState } from "react";
import axios from "axios";
import WeatherCard from "./WeatherCard";
import {
  WiThermometer,
  WiHumidity,
  WiRain,
  WiDaySunny,
  WiNightClear,
} from "react-icons/wi";
import "../styles/weatherPanel.css";

const API_URL = "http://moriahmkt.com/iotapp/updated/";

// Solo para la barra visual de cada tarjeta: ubica la lectura en su escala (0 a 1).
const nivel = (valor: any, max: number): number | undefined => {
  const n = Number(valor);
  if (valor === null || valor === undefined || isNaN(n)) return undefined;
  return Math.max(0, Math.min(1, n / max));
};

const WeatherPanel: React.FC = () => {
  const [weatherData, setWeatherData] = useState<any>(null);
  const [isDay, setIsDay] = useState<boolean>(true);

  useEffect(() => {
    axios
      .get(API_URL)
      .then((response) => {
        setWeatherData(response.data.sensores);
        const currentHour = new Date().getHours();
        setIsDay(currentHour >= 6 && currentHour < 18);
      })
      .catch((error) => console.error("Error al obtener datos:", error));
  }, []);

  return (
    <div className="weather-panel">
      {weatherData ? (
        <>
          <WeatherCard
            title="Temperatura"
            value={`${weatherData.temperatura} °C`}
            type="temperatura"
            icon={<WiThermometer size={40} />}
            level={nivel(weatherData.temperatura, 45)}
            scale="0–45 °C"
          />
          <WeatherCard
            title="Humedad"
            value={`${weatherData.humedad}%`}
            type="humedad"
            icon={<WiHumidity size={40} />}
            level={nivel(weatherData.humedad, 100)}
            scale="0–100 %"
          />
          <WeatherCard
            title="Lluvia"
            value={`${weatherData.lluvia} mm`}
            type="lluvia"
            icon={<WiRain size={40} />}
            level={nivel(weatherData.lluvia, 50)}
            scale="0–50 mm"
          />
          <WeatherCard
            title="Sol"
            value={isDay ? `${weatherData.sol} W/m²` : "Noche"}
            type="sol"
            icon={isDay ? <WiDaySunny size={40} /> : <WiNightClear size={40} />}
            level={isDay ? nivel(weatherData.sol, 1200) : undefined}
            scale="0–1200 W/m²"
          />
        </>
      ) : (
        <p>Cargando lecturas...</p>
      )}
    </div>
  );
};

export default WeatherPanel;
