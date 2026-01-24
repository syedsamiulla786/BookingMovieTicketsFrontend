import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaUser, FaTicketAlt, FaSignOutAlt, FaBars, FaTimes, FaCaretDown } from 'react-icons/fa'
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showAdminDropdown, setShowAdminDropdown] = useState(false) // NEW STATE

  const handleLogout = async () => {
    await logout()
    setIsMenuOpen(false)
  }

  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'Movies', path: '/movies' },
    { name: 'Theaters', path: '/theaters' },
  ]

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <FaTicketAlt className="text-2xl text-red-500" />
            <span className="text-2xl font-bold">ShowTime</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className="hover:text-red-400 transition-colors"
              >
                {item.name}
              </Link>
            ))}
            
            {/* ✅ ADD ADMIN DROPDOWN HERE (Desktop) */}
            {isAdmin() && (
              <div 
                className="relative"
                onMouseEnter={() => setShowAdminDropdown(true)}
                onMouseLeave={() => setShowAdminDropdown(false)}
              >
                <button className="flex items-center space-x-1 hover:text-red-400 transition-colors">
                  <span>Admin</span>
                  <FaCaretDown className="text-sm" />
                </button>
                
                {showAdminDropdown && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-xl z-50 border border-gray-700">
                    <Link 
                      to="/admin/dashboard" 
                      className="block px-4 py-3 hover:bg-gray-700 rounded-t-lg"
                      onClick={() => setShowAdminDropdown(false)}
                    >
                      Dashboard
                    </Link>
                    <Link 
                      to="/admin/users" 
                      className="block px-4 py-3 hover:bg-gray-700"
                      onClick={() => setShowAdminDropdown(false)}
                    >
                      Users
                    </Link>
                    <Link 
                      to="/admin/bookings" 
                      className="block px-4 py-3 hover:bg-gray-700"
                      onClick={() => setShowAdminDropdown(false)}
                    >
                      Bookings
                    </Link>
                    <Link 
                      to="/admin/reports" 
                      className="block px-4 py-3 hover:bg-gray-700 rounded-b-lg"
                      onClick={() => setShowAdminDropdown(false)}
                    >
                      Reports
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Actions - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  to="/my-tickets"
                  className="flex items-center space-x-2 hover:text-red-400"
                >
                  <FaTicketAlt />
                  <span>My Tickets</span>
                </Link>
                
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 hover:text-red-400"
                >
                  <FaUser />
                  <span>{user.name}</span>
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hover:text-red-400 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-2xl"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-700">
            <div className="flex flex-col space-y-4">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className="hover:text-red-400 transition-colors py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              
              {/* ✅ ADD ADMIN LINKS HERE (Mobile) */}
              {isAdmin() && (
                <>
                  <div className="text-gray-400 text-sm font-semibold px-2 py-1">Admin</div>
                  <Link
                    to="/admin/dashboard"
                    className="pl-4 hover:text-red-400 transition-colors py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/admin/users"
                    className="pl-4 hover:text-red-400 transition-colors py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Users
                  </Link>
                  <Link
                    to="/admin/bookings"
                    className="pl-4 hover:text-red-400 transition-colors py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Bookings
                  </Link>
                  <Link
                    to="/admin/reports"
                    className="pl-4 hover:text-red-400 transition-colors py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Reports
                  </Link>
                </>
              )}
              
              {user ? (
                <>
                  <Link
                    to="/my-tickets"
                    className="flex items-center space-x-2 hover:text-red-400 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FaTicketAlt />
                    <span>My Tickets</span>
                  </Link>
                  
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 hover:text-red-400 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FaUser />
                    <span>{user.name}</span>
                  </Link>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors text-left"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hover:text-red-400 transition-colors py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors text-center py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar