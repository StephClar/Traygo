import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <Link to="/menu" className="text-lg font-semibold text-green-700">Traygo</Link>
      {user ? (
        <div className="flex items-center gap-6 text-sm">
          <Link to="/menu" className="text-gray-600 hover:text-green-700">Menu</Link>
          <Link to="/orders" className="text-gray-600 hover:text-green-700">My Orders</Link>
          {(user.role === 'staff' || user.role === 'admin') && (
            <Link to="/admin" className="text-gray-600 hover:text-green-700">Dashboard</Link>
          )}
          <span className="text-gray-400">|</span>
          <span className="text-gray-500">{user.name}
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full ml-1">{user.role}</span>
          </span>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-600">Logout</button>
        </div>
      ) : (
        <div className="flex gap-4 text-sm">
          <Link to="/login" className="text-gray-600 hover:text-green-700">Login</Link>
          <Link to="/register" className="bg-green-600 text-white px-4 py-1.5 rounded-lg hover:bg-green-700">Register</Link>
        </div>
      )}
    </nav>
  )
}