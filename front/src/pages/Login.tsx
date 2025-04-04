import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/auth.css";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data } = await axios.post("http://localhost:4000/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", data.token);

      setSuccess(true);
      setError("");

      setTimeout(() => {
        navigate("/pregunta-seguridad");
      }, 2000);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Error al iniciar sesión");
    }
  };

  return (
    <div className="auth-container">
      <h1 className="logo-agrosense">🌱AgroSense</h1>
      <p className="login-slogan">Cultiva con datos, decide con certeza.</p>
      <h2>Iniciar Sesión</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Ingresar</button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {success && (
        <div className="success-msg">
          ✅ ¡Estamos a un paso!...
        </div>
      )}

      <p className="auth-link">
        ¿No tienes cuenta? <Link to="/register">Regístrate ahora</Link>
      </p>
    </div>
  );
};

export default Login;
