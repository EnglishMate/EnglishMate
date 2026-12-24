import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import "./App.css";
import "./styles/Home.css";

import Sidebar from "./components/Sidebar";
import Chat from "./components/chat/Chat";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { PracticeTrackerProvider } from "./components/PracticeTracker";

import LandingPage from "./pages/landing/LandingPage";
import SignupFlow from "./pages/auth/SignupFlow";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import PlacementTest from "./pages/placement/PlacementTest";
import Home from "./pages/Dashboard/Home";
import Progress from "./pages/Dashboard/Progress";
import Account from "./pages/account/Account";
import Offers from "./pages/offers/Offers";
import ChooseTutor from "./pages/ChooseTutor";
import CallMode from "./pages/call/CallMode";
import ScreenShare from "./pages/screen-share/ScreenShare";

// Pages protégées avec la sidebar
function DashboardLayout() {
    return (
        <ProtectedRoute>
            <div className="app-layout">
                <Sidebar />
                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </ProtectedRoute>
    );
}
function PlacementTestLayout() {
    return (
        <div className="app-layout">
            <Sidebar />

            <main className="main-content">
                <PlacementTest />
            </main>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <PracticeTrackerProvider>
                <Routes>
                    {/* Pages publiques */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/signup" element={<SignupFlow />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route
                        path="/placement-test"
                        element={<PlacementTestLayout />}
                    />
                    {/* Pages protégées avec sidebar */}
                    <Route element={<DashboardLayout />}>
                        <Route path="/dashboard" element={<Home />} />
                        <Route path="/dashboard/progress" element={<Progress />} />
                        <Route path="/chat" element={<Chat />} />
                        <Route path="/account" element={<Account />} />
                        <Route path="/offers" element={<Offers />} />
                    </Route>

                    {/* Pages protégées en plein écran */}
                    <Route path="/choose-tutor" element={<ProtectedRoute><ChooseTutor /></ProtectedRoute>} />
                    <Route path="/call" element={<ProtectedRoute><CallMode /></ProtectedRoute>} />
                    <Route path="/screen-share" element={<ProtectedRoute><ScreenShare /></ProtectedRoute>} />
                </Routes>
            </PracticeTrackerProvider>
        </BrowserRouter>
    );
}

export default App;