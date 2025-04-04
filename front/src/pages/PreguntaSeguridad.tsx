import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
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
    <div className="auth-container">
      <div style={{ textAlign: "center", fontSize: "2rem" }}>🌱</div>
      <h2>Pregunta de Seguridad</h2>
      <form onSubmit={handleSubmit}>
        <p>¿Cuál es tu animal favorito?</p>
        <input
          type="text"
          placeholder="Tu respuesta"
          value={respuestaSeguridad}
          onChange={(e) => setRespuestaSeguridad(e.target.value)}
          required
        />
        <button type="submit">Verificar Respuesta</button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {success && (
        <div className="success-msg">
          ✅ ¡Bienvenido!
        </div>
      )}
    </div>
  );
};

export default PreguntaSeguridad;
