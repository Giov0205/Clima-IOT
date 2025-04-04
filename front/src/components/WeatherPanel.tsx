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
      .catch((error) => console.error("❌ Error al obtener datos:", error));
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
          />
          <WeatherCard
            title="Humedad"
            value={`${weatherData.humedad}%`}
            type="humedad"
            icon={<WiHumidity size={40} />}
          />
          <WeatherCard
            title="Lluvia"
            value={`${weatherData.lluvia} mm`}
            type="lluvia"
            icon={<WiRain size={40} />}
          />
          <WeatherCard
            title="Sol"
            value={isDay ? `${weatherData.sol} W/m²` : "🌙 Noche"}
            type="sol"
            icon={isDay ? <WiDaySunny size={40} /> : <WiNightClear size={40} />}
          />
        </>
      ) : (
        <p>Cargando datos...</p>
      )}
    </div>
  );
};

export default WeatherPanel;
