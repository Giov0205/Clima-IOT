import React from "react";
import { useNavigate } from "react-router-dom";
import { PiPlantFill, PiSquaresFour, PiSignOut } from "react-icons/pi";
import "../styles/sidebar.css";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="logo">
        <PiPlantFill aria-hidden="true" />
        AgroSense
      </div>
      <nav>
        <ul>
          <li className="active">
            <PiSquaresFour aria-hidden="true" /> Dashboard
          </li>
          <li style={{ cursor: "pointer" }} onClick={handleLogout}>
            <PiSignOut aria-hidden="true" /> Salir
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
