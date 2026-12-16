
import "../styles/Sidebar.css";

function Sidebar() {
    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <h2>EnglishMate AI</h2>
            </div>

            <nav className="sidebar-menu">
                <a href="/dashboard" className="active">Accueil</a>
                <a href="/app/offers">Offers</a>
                <a href="/app/progress">Progress</a>
                <a href="/app/test">Test</a>
                <a href="/app/account">Compte</a>
            </nav>

            <div className="sidebar-footer">
                <p>Learn English with AI</p>
            </div>

        </aside>
    );
}

export default Sidebar;