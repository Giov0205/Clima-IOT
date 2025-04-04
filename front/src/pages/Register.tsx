import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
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

      // Redirigir al login después de mostrar mensaje de éxito
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Error al registrarse");
    }
  };

  return (
    <div className="auth-container">
      <h1 className="logo-agrosense">🌱AgroSense</h1>
      <p className="login-slogan">Cultiva con datos, decide con certeza.</p>
      <h2>Crear Cuenta</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Contraseña (mín. 8 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
        />

        <input
          type="text"
          placeholder="¿Cuál es tu animal favorito?"
          value={respuestaSeguridad}
          onChange={(e) => setRespuestaSeguridad(e.target.value)}
          required
        />

        <button type="submit">Registrarse</button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {success && (
        <div className="success-msg">
          ✅ ¡Cuenta creada con éxito!
        </div>
      )}

      <p className="auth-link">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </div>
  );
};

export default Register;
