import React from "react";
import "../styles/header.css";

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="spacer" />
      <div className="user-icon">👤</div>
    </header>
  );
};

export default Header;
