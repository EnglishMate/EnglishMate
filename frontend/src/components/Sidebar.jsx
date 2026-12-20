
import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>EnglishMate AI</h2>
      </div>

      <nav className="sidebar-menu">
        <NavLink to="/dashboard">Accueil</NavLink>
        <NavLink to="/offers">Offers</NavLink>
        <NavLink to="/dashboard/progress">Progress</NavLink>
        <NavLink to="/dashboard/test">Test</NavLink>
        <NavLink to="/dashboard/account">Compte</NavLink>
      </nav>

      <div className="sidebar-footer">
        <p>Learn English with AI</p>
      </div>
    </aside>
  );
}

export default Sidebar;
