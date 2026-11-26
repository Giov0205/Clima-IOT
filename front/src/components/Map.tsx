import React, { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { PiMapPin } from "react-icons/pi";
import { formatoFecha, formatoValor, type Parcela } from "../lib/agro";

// El token de Mapbox vive en front/.env (VITE_MAPBOX_TOKEN), no en el código
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? "";

const CENTRO: [number, number] = [-86.85, 21.07];

// Los textos vienen de la API: se escapan antes de meterlos al HTML de la ficha
const esc = (t: unknown) =>
  String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const fichaHTML = (p: Parcela) => `
  <div class="parcel-pop">
    <div class="parcel-pop__name">${esc(p.nombre)}</div>
    <div class="parcel-pop__crop">${esc(p.tipo_cultivo)}</div>
    <dl class="parcel-pop__info">
      <dt>Responsable</dt><dd>${esc(p.responsable)}</dd>
      <dt>Zona</dt><dd>${esc(p.ubicacion)}</dd>
      <dt>Último riego</dt><dd>${esc(formatoFecha(p.ultimo_riego))}</dd>
    </dl>
    <div class="parcel-pop__readings">
      <span class="r-temp"><b>${esc(formatoValor(p.sensor?.temperatura, "temperatura"))}</b>Temp.</span>
      <span class="r-hum"><b>${esc(formatoValor(p.sensor?.humedad, "humedad"))}</b>Humedad</span>
      <span class="r-rain"><b>${esc(formatoValor(p.sensor?.lluvia, "lluvia"))}</b>Lluvia</span>
      <span class="r-sun"><b>${esc(formatoValor(p.sensor?.sol, "sol", false))}</b>Sol W/m²</span>
    </div>
  </div>`;

interface MapProps {
  parcelas: Parcela[];
  seleccion?: number | null;
  onSeleccion?: (id: number) => void;
  alto?: number | string;
  mostrarConteo?: boolean;
}

const Map: React.FC<MapProps> = ({ parcelas, seleccion = null, onSeleccion, alto = 520, mostrarConteo = true }) => {
  const contenedor = useRef<HTMLDivElement | null>(null);
  const mapa = useRef<mapboxgl.Map | null>(null);
  const marcadores = useRef(new globalThis.Map<number, mapboxgl.Marker>());
  const listo = useRef(false);
  const pendiente = useRef<(() => void) | null>(null);
  const alSeleccionar = useRef(onSeleccion);
  alSeleccionar.current = onSeleccion;

  // Crea el mapa una sola vez
  useEffect(() => {
    if (!contenedor.current || mapa.current) return;
    const m = new mapboxgl.Map({
      container: contenedor.current,
      style: "mapbox://styles/mapbox/satellite-streets-v12",
      center: CENTRO,
      zoom: 12,
      attributionControl: true,
    });
    m.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => {
      listo.current = true;
      m.resize();
      pendiente.current?.();
      pendiente.current = null;
    });
    mapa.current = m;

    // El contenedor cambia de tamaño con el menú y el modo responsive
    const observador = new ResizeObserver(() => m.resize());
    observador.observe(contenedor.current);

    return () => {
      observador.disconnect();
      m.remove();
      mapa.current = null;
      listo.current = false;
    };
  }, []);

  // Pinta los marcadores cada vez que cambian las parcelas
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;

    const pintar = () => {
      marcadores.current.forEach((mk) => mk.remove());
      marcadores.current.clear();
      const limites = new mapboxgl.LngLatBounds();

      parcelas.forEach((p) => {
        if (!Number.isFinite(p.longitud) || !Number.isFinite(p.latitud)) return;
        const coords: [number, number] = [p.longitud, p.latitud];
        const el = document.createElement("button");
        el.type = "button";
        el.className = "pin-parcela";
        el.setAttribute("aria-label", `Parcela ${p.nombre}`);
        el.addEventListener("click", () => alSeleccionar.current?.(p.id));

        const mk = new mapboxgl.Marker({ element: el, anchor: "bottom" })
          .setLngLat(coords)
          .setPopup(new mapboxgl.Popup({ offset: 28, maxWidth: "290px" }).setHTML(fichaHTML(p)))
          .addTo(m);
        marcadores.current.set(p.id, mk);
        limites.extend(coords);
      });

      if (!limites.isEmpty()) m.fitBounds(limites, { padding: 70, duration: 900, maxZoom: 15 });
    };

    if (listo.current) pintar();
    else pendiente.current = pintar;
  }, [parcelas]);

  // Vuela a la parcela elegida desde la lista
  useEffect(() => {
    const m = mapa.current;
    if (!m || seleccion === null) return;
    const mk = marcadores.current.get(seleccion);
    if (!mk) return;
    marcadores.current.forEach((otro, id) => {
      otro.getElement().classList.toggle("activo", id === seleccion);
      if (id !== seleccion && otro.getPopup()?.isOpen()) otro.togglePopup();
    });
    m.flyTo({ center: mk.getLngLat(), zoom: Math.max(m.getZoom(), 15), duration: 900 });
    if (!mk.getPopup()?.isOpen()) mk.togglePopup();
  }, [seleccion, parcelas]);

  return (
    <div className="map-frame">
      <div ref={contenedor} className="map-container" style={{ height: alto }} />
      {mostrarConteo && (
        <div className="map-badge">
          <PiMapPin aria-hidden="true" />
          {parcelas.length} {parcelas.length === 1 ? "parcela" : "parcelas"}
        </div>
      )}
    </div>
  );
};

export default Map;
