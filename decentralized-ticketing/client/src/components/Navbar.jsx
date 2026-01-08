import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Ticket, User, Menu, X } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMenuOpen(false);
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition">
                        <Ticket className="w-6 h-6 sm:w-8 sm:h-8" />
                        <span className="text-xl sm:text-2xl font-bold">BlockTicket</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-4 lg:gap-6">
                        <Link to="/" className="text-gray-600 hover:text-blue-500 font-medium transition">
                            Events
                        </Link>
                        
                        {user ? (
                            <>
                                <Link to="/my-tickets" className="text-gray-600 hover:text-blue-500 font-medium transition">
                                    My Tickets
                                </Link>
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="text-gray-600 hover:text-blue-500 font-medium transition">
                                        Dashboard
                                    </Link>
                                )}
                                <div className="flex items-center gap-2 lg:gap-3">
                                    <span className="text-sm font-bold text-gray-700 hidden lg:inline">{user.name}</span>
                                    <button 
                                        onClick={handleLogout} 
                                        className="flex items-center gap-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition text-sm lg:text-base"
                                    >
                                        <LogOut size={18} /> 
                                        <span className="hidden lg:inline">Logout</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <Link to="/login" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                                <User size={18} /> 
                                <span>Login</span>
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button 
                        onClick={toggleMenu}
                        className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
                        aria-label="Toggle menu"
                    >
                        {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="md:hidden py-4 border-t border-gray-200">
                        <div className="flex flex-col space-y-3">
                            <Link 
                                to="/" 
                                className="text-gray-600 hover:text-blue-500 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 transition"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Events
                            </Link>
                            
                            {user ? (
                                <>
                                    <Link 
                                        to="/my-tickets" 
                                        className="text-gray-600 hover:text-blue-500 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 transition"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        My Tickets
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link 
                                            to="/admin" 
                                            className="text-gray-600 hover:text-blue-500 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 transition"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Dashboard
                                        </Link>
                                    )}
                                    <div className="px-4 py-2 text-sm font-bold text-gray-700">
                                        {user.name}
                                    </div>
                                    <button 
                                        onClick={handleLogout} 
                                        className="flex items-center justify-center gap-2 bg-red-500 text-white px-4 py-3 rounded-lg hover:bg-red-600 transition mx-4"
                                    >
                                        <LogOut size={18} /> Logout
                                    </button>
                                </>
                            ) : (
                                <Link 
                                    to="/login" 
                                    className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition mx-4"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <User size={18} /> Login
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;