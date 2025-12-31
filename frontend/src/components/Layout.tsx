import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-background">
            <nav className="bg-white shadow-sm p-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <Link to="/" className="text-2xl font-bold text-primary font-headline">CollabNote</Link>
                    <div className="flex items-center gap-4">
                        {user ? (
                            <>
                                <span className="text-gray-600">Welcome, {user.username}</span>
                                <button
                                    onClick={handleLogout}
                                    className="text-red-500 hover:text-red-700 font-medium"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <div className="flex gap-4">
                                <Link to="/login" className="text-primary hover:text-blue-700">Login</Link>
                                <Link to="/register" className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-600 transition">Register</Link>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto p-4">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
