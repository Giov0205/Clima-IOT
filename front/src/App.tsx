import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import PreguntaSeguridad from "./pages/PreguntaSeguridad";

// RUTA PROTEGIDA - Solo verifica el token
const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem("token");
  const location = useLocation();

  return token ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};

// DEFINICIÓN DE RUTAS
const AppRoutes: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");

    // Seguridad adicional: redirige si no hay token y se intenta acceder manualmente
    if (!token && location.pathname.startsWith("/dashboard")) {
      navigate("/login", { replace: true });
    }

    if (!token && location.pathname.startsWith("/pregunta-seguridad")) {
      navigate("/login", { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      
      {/* Los módulos viven dentro del dashboard: /dashboard, /dashboard/mapa, /dashboard/parcelas... */}
      <Route
        path="/dashboard/*"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />


      {/* Pregunta de seguridad: flujo normal sin key */}
      <Route
        path="/pregunta-seguridad"
        element={
          <PrivateRoute>
            <PreguntaSeguridad />
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

// APP PRINCIPAL
const App: React.FC = () => {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
};

export default App;
