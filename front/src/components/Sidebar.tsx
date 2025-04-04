import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/sidebar.css";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="logo">🌱AgroSense</div>
      <nav>
        <ul>
          <li>Dashboard</li>
          <li style={{ cursor: "pointer" }} onClick={handleLogout}>
            Salir
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
