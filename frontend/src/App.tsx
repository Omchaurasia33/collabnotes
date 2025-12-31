import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import PublicNote from './pages/PublicNote';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
    const { isAuthenticated } = useAuth();
    // Simple check, real app might wait for loading
    const token = localStorage.getItem('token');
    if (!isAuthenticated && !token) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/public/:id" element={<PublicNote />} />
                    <Route path="/" element={<ProtectedLayout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="notes/new" element={<Editor />} />
                        <Route path="notes/:id" element={<Editor />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

const ProtectedLayout = () => {
    return (
        <ProtectedRoute>
            <Layout />
        </ProtectedRoute>
    );
};

export default App;

