import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem('englishmate_user') || '{}'
    );

    const handleLogout = () => {
        localStorage.removeItem('englishmate_user');
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-navbar">
                <h2 className="dashboard-logo">EnglishMate</h2>
                <button className="logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </nav>

            <main className="dashboard-content">
                <div className="welcome-card">
                    <div className="welcome-icon">🎓</div>

                    <h1>
                        Welcome to EnglishMate
                        {user.fullName ? `, ${user.fullName}` : ''}!
                    </h1>

                    <p>
                        Your English learning journey starts here.
                    </p>

                    {user.email && (
                        <div className="user-info">
                            <p><strong>Email:</strong> {user.email}</p>
                        </div>
                    )}

                    <div className="dashboard-status">
                        <span className="status-dot"></span>
                        You are successfully logged in.
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;