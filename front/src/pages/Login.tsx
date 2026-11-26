import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  PiEnvelopeSimple,
  PiLockSimple,
  PiEye,
  PiEyeSlash,
  PiCheckCircleFill,
  PiWarningCircleFill,
} from "react-icons/pi";
import AuthShell from "../components/AuthShell";
import "../styles/auth.css";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [intentoFallido, setIntentoFallido] = useState(0);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");

    try {
      const { data } = await axios.post("http://localhost:4000/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", data.token);
      setSuccess(true);

      setTimeout(() => {
        navigate("/pregunta-seguridad");
      }, 2000);
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          "No pudimos iniciar sesión. Revisa tu conexión e inténtalo de nuevo."
      );
      setIntentoFallido((n) => n + 1);
      setCargando(false);
    }
  };

  return (
    <AuthShell title="Iniciar sesión" subtitle="Entra para ver tus parcelas y sus lecturas.">
      {/* La key cambia con cada intento fallido para repetir la sacudida */}
      <form
        key={intentoFallido}
        onSubmit={handleSubmit}
        className={intentoFallido > 0 ? "shake" : undefined}
        aria-busy={cargando}
      >
        <label className="field">
          <span className="field-label">Correo electrónico</span>
          <span className="field-control">
            <PiEnvelopeSimple aria-hidden="true" />
            <input
              type="email"
              placeholder="tucorreo@ejemplo.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              required
            />
          </span>
        </label>

        <div className="field">
          <label className="field-label" htmlFor="login-password">
            Contraseña
          </label>
          <span className="field-control has-action">
            <PiLockSimple aria-hidden="true" />
            <input
              id="login-password"
              type={verPassword ? "text" : "password"}
              placeholder="Tu contraseña"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              required
            />
            <button
              type="button"
              className="field-action"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={verPassword}
            >
              {verPassword ? <PiEyeSlash aria-hidden="true" /> : <PiEye aria-hidden="true" />}
            </button>
          </span>
        </div>

        <button type="submit" disabled={cargando || success}>
          {cargando && <span className="spinner" aria-hidden="true" />}
          {cargando ? "Ingresando…" : "Ingresar"}
        </button>
      </form>

      <div aria-live="polite">
        {error && (
          <p className="error-msg">
            <PiWarningCircleFill aria-hidden="true" /> {error}
          </p>
        )}

        {success && (
          <p className="success-msg">
            <PiCheckCircleFill aria-hidden="true" /> Sesión iniciada. Ahora responde tu pregunta de seguridad.
          </p>
        )}
      </div>

      <p className="auth-link">
        ¿No tienes cuenta? <Link to="/register">Regístrate ahora</Link>
      </p>
    </AuthShell>
  );
};

export default Login;
