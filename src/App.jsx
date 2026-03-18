import './global.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/header'
import Navigation from './components/Navigation'
import AuthForm from './pages/login'
import ActivitiesPage from './pages/Actividades'
import DashboardPage from './pages/Dashborad'
import RankingMobile from './pages/Ranking'
import ProfileMobile from './pages/Profile'
import Home from './pages/Home'
import TipsPage from './pages/Tips'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { useEffect } from 'react'

// Componente para rutas protegidas
function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();
    
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    return children;
}


function HomeRedirect() {
    const { isAuthenticated } = useAuth();
    
    if (isAuthenticated) {
        return <Home />;
    } else {
        return <Navigate to="/login" replace />;
    }
}

function AppRoutes() {
    return (
        <>
            <Header />
            <Navigation />
            <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/login" element={<AuthForm />} />
                <Route path="/actividades" element={
                    <ProtectedRoute>
                        <ActivitiesPage />
                    </ProtectedRoute>
                } />
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <DashboardPage />
                    </ProtectedRoute>
                } />
                <Route path="/ranking" element={
                    <ProtectedRoute>
                        <RankingMobile />
                    </ProtectedRoute>
                } />
                <Route path="/profile" element={
                    <ProtectedRoute>
                        <ProfileMobile />
                    </ProtectedRoute>
                } />
                <Route path="/tips" element={
                    <ProtectedRoute>
                        <TipsPage />
                    </ProtectedRoute>
                } />
            </Routes>
        </>
    );
}

function App() {
    useEffect(() => {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out-quart',
            once: true,
            offset: 50,
            delay: 50,
            disable: 'mobile',
            startEvent: 'DOMContentLoaded',
            initClassName: 'aos-init',
            animatedClassName: 'aos-animate',
            useClassNames: true,
            throttleDelay: 99,
            mirror: false,
            anchorPlacement: 'top-bottom'
        });
        
        // Reinitialize AOS on route changes
        return () => AOS.refresh();
    }, []);

    return(
        <AuthProvider>
            <Router>
                <AppRoutes />
            </Router>
        </AuthProvider>
    )
}

export default App