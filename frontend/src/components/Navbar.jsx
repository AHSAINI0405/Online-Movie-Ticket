import React, { useContext } from 'react';
import { Clapperboard, LogOut, Ticket, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-gray-900/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-800 shadow-xl shadow-black/30">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Clapperboard className="text-red-500 w-7 h-7" />
          <span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">
            CineTick
          </span>
        </Link>

        {/* Nav Links & Auth */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden md:block text-gray-400 text-sm font-medium">
                Hi, <span className="text-white font-semibold">{user.name}</span>
              </span>

              {/* User links */}
              {user.role === 'user' && (
                <Link
                  to="/my-bookings"
                  id="nav-my-bookings"
                  className="flex items-center gap-1.5 text-sm font-semibold text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg transition border border-gray-700"
                >
                  <Ticket className="w-4 h-4 text-orange-400" />
                  My Bookings
                </Link>
              )}

              {/* Theatre Dashboard */}
              {user.role === 'theatre' && (
                <Link
                  to="/theatre-admin"
                  id="nav-theatre-dashboard"
                  className="flex items-center gap-1.5 text-sm font-semibold text-red-400 hover:text-red-300 bg-red-950/30 hover:bg-red-900/40 border border-red-800 px-3 py-1.5 rounded-lg transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Theatre Panel
                </Link>
              )}

              {/* Admin Dashboard */}
              {user.role === 'admin' && (
                <Link
                  to="/super-admin"
                  id="nav-admin-dashboard"
                  className="flex items-center gap-1.5 text-sm font-semibold text-orange-400 hover:text-orange-300 bg-orange-950/30 hover:bg-orange-900/40 border border-orange-800 px-3 py-1.5 rounded-lg transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Panel
                </Link>
              )}

              <button
                onClick={handleLogout}
                id="nav-logout-btn"
                className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 transition text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                id="nav-login-link"
                className="text-gray-300 hover:text-white transition font-semibold text-sm px-3 py-1.5"
              >
                Login
              </Link>
              <Link
                to="/signup"
                id="nav-signup-btn"
                className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-5 py-2 rounded-lg font-bold transition shadow-lg shadow-red-500/20 text-sm"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
