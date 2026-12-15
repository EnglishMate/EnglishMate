
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, requirePlacement = false }) {
    const user = JSON.parse(
        localStorage.getItem('englishmate_user') || 'null'
    );

    // Utilisateur non connecté
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Utilisateur connecté, mais test non terminé
    if (requirePlacement && user.placementTestCompleted !== true) {
        return <Navigate to="/placement-test" replace />;
    }

    // Test obligatoire non terminé : interdire le Dashboard
    if (!requirePlacement && user.placementTestCompleted !== true) {
        return <Navigate to="/placement-test" replace />;
    }

    return children;
}

export default ProtectedRoute;
