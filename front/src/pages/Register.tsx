import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  PiIdentificationCard,
  PiEnvelopeSimple,
  PiLockSimple,
  PiPawPrint,
  PiCheckCircleFill,
  PiWarningCircleFill,
} from "react-icons/pi";
import AuthShell from "../components/AuthShell";
import "../styles/auth.css";

const Register: React.FC = () => {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [respuestaSeguridad, setRespuestaSeguridad] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    try {
      await axios.post("http://localhost:4000/auth/crear-cuenta", {
        nombre,
        email,
        password,
        respuestaSeguridad,
      });

      setSuccess(true);
      setError("");


      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Error al registrarse");
    }
  };

  return (
    <AuthShell title="Crear cuenta" subtitle="Registra tu acceso al monitoreo de parcelas.">
      <form onSubmit={handleSubmit}>
        <label className="field">
          <span className="field-label">Nombre completo</span>
          <span className="field-control">
            <PiIdentificationCard aria-hidden="true" />
            <input
              type="text"
              placeholder="Nombre completo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </span>
        </label>

        <label className="field">
          <span className="field-label">Correo electrónico</span>
          <span className="field-control">
            <PiEnvelopeSimple aria-hidden="true" />
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </span>
        </label>

        <label className="field">
          <span className="field-label">Contraseña</span>
          <span className="field-control">
            <PiLockSimple aria-hidden="true" />
            <input
              type="password"
              placeholder="Contraseña (mín. 8 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </span>
        </label>

        <label className="field">
          <span className="field-label">Pregunta de seguridad: ¿cuál es tu animal favorito?</span>
          <span className="field-control">
            <PiPawPrint aria-hidden="true" />
            <input
              type="text"
              placeholder="¿Cuál es tu animal favorito?"
              value={respuestaSeguridad}
              onChange={(e) => setRespuestaSeguridad(e.target.value)}
              required
            />
          </span>
        </label>

        <button type="submit">Registrarse</button>
      </form>

      {error && (
        <p className="error-msg">
          <PiWarningCircleFill aria-hidden="true" /> {error}
        </p>
      )}

      {success && (
        <div className="success-msg">
          <PiCheckCircleFill aria-hidden="true" /> ¡Cuenta creada con éxito!
        </div>
      )}

      <p className="auth-link">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </AuthShell>
  );
};

export default Register;
