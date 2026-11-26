import React from "react";
import { PiUser } from "react-icons/pi";
import "../styles/header.css";

const hoy = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header-title">
        <span className="header-name">Monitoreo de parcelas</span>
        <span className="header-date">{hoy}</span>
      </div>
      <div className="spacer" />
      <div className="user-icon" aria-label="Usuario">
        <PiUser aria-hidden="true" />
      </div>
    </header>
  );
};

export default Header;
