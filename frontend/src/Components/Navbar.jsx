import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const authRoutes = ['/login', '/signup', '/forgot-password', '/reset-password', '/'];
  const isAuthPage = authRoutes.includes(location.pathname);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-[#0c142b] border-b border-white/10 px-6 py-3 flex items-center justify-between">
      <Link to="/" className="text-[#C9BEFF] font-bold text-lg tracking-wide">
        SwiftDrop
      </Link>

      {!isAuthPage && (
        <div className="flex items-center gap-4 text-sm text-slate-300">
          <Link to="/about" className="hover:text-white">About</Link>
          <Link to="/contact" className="hover:text-white">Contact</Link>
          <Link to="/career" className="hover:text-white">Career</Link>

          {user.token && (
            <button
              onClick={handleLogout}
              className="px-3 py-1 rounded-lg bg-[#6367FF] hover:bg-[#565bff] text-white font-semibold"
            >
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
}