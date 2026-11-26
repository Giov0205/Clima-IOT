import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  PiShieldCheck,
  PiPawPrint,
  PiCheckCircleFill,
  PiWarningCircleFill,
} from "react-icons/pi";
import AuthShell from "../components/AuthShell";
import "../styles/auth.css";

const PreguntaSeguridad: React.FC = () => {
  const [respuestaSeguridad, setRespuestaSeguridad] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No estás autenticado");
        return;
      }

      const { data } = await axios.post(
        "http://localhost:4000/auth/verificar-seguridad",
        { respuestaSeguridad },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data.success) {
        setSuccess(true);
        setError("");

        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        setError("Respuesta incorrecta");
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || "Error al verificar respuesta");
    }
  };

  return (
    <AuthShell
      title="Pregunta de seguridad"
      subtitle="Confirma tu identidad para entrar al panel."
      icon={<PiShieldCheck aria-hidden="true" />}
    >
      <form onSubmit={handleSubmit}>
        <label className="field">
          <span className="field-label">¿Cuál es tu animal favorito?</span>
          <span className="field-control">
            <PiPawPrint aria-hidden="true" />
            <input
              type="text"
              placeholder="Tu respuesta"
              value={respuestaSeguridad}
              onChange={(e) => setRespuestaSeguridad(e.target.value)}
              required
            />
          </span>
        </label>
        <button type="submit">Verificar respuesta</button>
      </form>

      {error && (
        <p className="error-msg">
          <PiWarningCircleFill aria-hidden="true" /> {error}
        </p>
      )}

      {success && (
        <div className="success-msg">
          <PiCheckCircleFill aria-hidden="true" /> ¡Bienvenido!
        </div>
      )}
    </AuthShell>
  );
};

export default PreguntaSeguridad;
