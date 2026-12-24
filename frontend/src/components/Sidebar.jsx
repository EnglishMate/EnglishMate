import { Link, NavLink, useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";

const MAIN_LINKS = [
    { to: "/dashboard", icon: "⌂", label: "Accueil", end: true },
    { to: "/offers", icon: "✧", label: "Offers" },
    { to: "/dashboard/progress", icon: "▥", label: "Progress" },
    { to: "/placement-test", icon: "✓", label: "Test" },
];

const ACCOUNT_LINKS = [
    { to: "/account", icon: "◉", label: "Mon compte" },
];

function SidebarLinks({ links }) {
    return links.map(({ to, icon, label, end }) => (
        <NavLink key={to} to={to} end={end}>
            <span className="menu-icon">{icon}</span>
            <span>{label}</span>
        </NavLink>
    ));
}

function Sidebar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("englishmate_user");
        navigate("/login", { replace: true });
    };

    return (
        <aside className="sidebar">
            {/* Logo */}
            <Link to="/" className="sidebar-logo">
                <img src="/logo.png" alt="" className="logo-icon" />
                <div>
                    <h2>EnglishMate</h2>
                    <span>AI Learning Platform</span>
                </div>
            </Link>

            {/* Navigation */}
            <nav className="sidebar-menu">
                <p className="menu-label">MENU PRINCIPAL</p>
                <SidebarLinks links={MAIN_LINKS} />

                <p className="menu-label account-label">PERSONNEL</p>
                <SidebarLinks links={ACCOUNT_LINKS} />
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                <div className="sidebar-footer-message">
                    <span className="footer-star">✦</span>
                    <p>Keep learning, keep growing!</p>
                    <small>Your English journey starts here.</small>
                </div>

                <button type="button" className="logout-button" onClick={handleLogout}>
                    <span className="logout-icon">↪</span>
                    <span>Logout</span>
                </button>

                <p className="sidebar-copyright">© 2026 EnglishMate AI</p>
            </div>
        </aside>
    );
}

export default Sidebar;