import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import axios from "axios";
import "../styles/map.css";

mapboxgl.accessToken =
  "pk.eyJ1IjoiZ2lvdi0yNCIsImEiOiJjbThlamE0dWswMjUxMmpxNmppa2Nhcjh6In0.KbvTFW3PIMGhlBXTjJvqjg";

const Map: React.FC = () => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const [parcelas, setParcelas] = useState<any[]>([]);

  const formatearFecha = (fecha: string) => {
    const d = new Date(fecha);
    const dia = d.getDate().toString().padStart(2, "0");
    const mes = (d.getMonth() + 1).toString().padStart(2, "0");
    const anio = d.getFullYear();
    let horas = d.getHours();
    const minutos = d.getMinutes().toString().padStart(2, "0");
    const ampm = horas >= 12 ? "PM" : "AM";
    horas = horas % 12 || 12;
    const horaFormateada = `${horas.toString().padStart(2, "0")}:${minutos} ${ampm}`;
    return `${dia}/${mes}/${anio} ${horaFormateada}`;
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    axios
      .get("http://moriahmkt.com/iotapp/updated/")
      .then((res) => {
        setParcelas(res.data?.parcelas || []);
      })
      .catch((err) => {
        console.error("❌ Error al obtener parcelas:", err);
      });
  }, []);

  useEffect(() => {
    if (!mapContainer.current) return;

    if (!map.current) {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [-86.85, 21.07], // Centro por defecto
        zoom: 12,
      });

      map.current.on("load", () => {
        map.current?.resize();
        addMarkers();
      });
    } else {
      markers.current.forEach((m) => m.remove());
      markers.current = [];
      addMarkers();
    }

    function addMarkers() {
      const currentMap = map.current!;
      const bounds = new mapboxgl.LngLatBounds();

      if (parcelas.length === 0) {
        return;
      }

      // Ordenar las parcelas por nombre de cultivo (puedes ajustar el criterio de ordenación)
      const parcelasOrdenadas = [...parcelas].sort((a, b) => {
        if (a.tipo_cultivo < b.tipo_cultivo) return -1;
        if (a.tipo_cultivo > b.tipo_cultivo) return 1;
        return 0;
      });

      parcelasOrdenadas.forEach((parcela) => {
        const { longitud, latitud } = parcela;

        if (
          typeof longitud !== "number" ||
          typeof latitud !== "number" ||
          isNaN(longitud) ||
          isNaN(latitud)
        ) {
          console.warn("⚠️ Coordenadas inválidas:", parcela);
          return;
        }

        const coords: [number, number] = [longitud, latitud];

        const marker = new mapboxgl.Marker()
          .setLngLat(coords)
          .setPopup(
            new mapboxgl.Popup().setHTML(`
              <div style="text-align: center;">
                <strong>${parcela.nombre}</strong><br/>
                <em>Cultivo: ${parcela.tipo_cultivo}</em><br/>
                Responsable: ${parcela.responsable}<br/>
                Zona: ${parcela.ubicacion}<br/>
                <small>Último Riego: ${formatearFecha(parcela.ultimo_riego)}</small><br/>
                <strong>Sensor:</strong><br/>
                🌡️ ${parcela.sensor?.temperatura}°C, 
                💧 ${parcela.sensor?.humedad}%, 
                🌧️ ${parcela.sensor?.lluvia}mm,
                ☀️ ${parcela.sensor?.sol}<br/>
              </div>
            `)
          )
          .addTo(currentMap);

        markers.current.push(marker);
        bounds.extend(coords);
      });

      if (!bounds.isEmpty()) {
        currentMap.fitBounds(bounds, { padding: 80, duration: 1000 });
      } else {
        currentMap.setCenter([-86.85, 21.07]);
        currentMap.setZoom(12);
      }
    }

    return () => {
      markers.current.forEach((m) => m.remove());
      markers.current = [];
    };
  }, [parcelas]);

  return <div ref={mapContainer} className="map-container" />;
};

export default Map;
