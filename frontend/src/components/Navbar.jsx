import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-indigo-600 text-white px-6 py-4 flex items-center justify-between shadow">
      <Link to="/dashboard" className="text-xl font-bold">📋 TaskManager</Link>
      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="hover:underline">Dashboard</Link>
        <Link to="/tasks/new" className="hover:underline">New Task</Link>
        {user?.role === 'ADMIN' && <Link to="/admin/users" className="hover:underline">Users</Link>}
        <span className="text-indigo-200 text-sm">{user?.name}</span>
        <button onClick={handleLogout} className="bg-white text-indigo-600 px-3 py-1 rounded font-medium hover:bg-indigo-50">
          Logout
        </button>
      </div>
    </nav>
  );
}