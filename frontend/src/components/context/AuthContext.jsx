import React, { createContext, useState, useEffect, useContext } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const AuthContext = createContext({})

// Add this hook - it was missing
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const API_URL = 'http://localhost:8080/api'

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      setUser(JSON.parse(userData))
      // Set default axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    
    setLoading(false)
  }, [])

  // const login = async (email, password) => {
  //   try {
  //     const response = await axios.post(`${API_URL}/auth/login`, {
  //       email,
  //       password
  //     });
  //     // ...
  //   } catch (error) {
  //     if (!error.response) {
  //       // Network / server down error
  //       toast.error('Backend server is not reachable. Please try again.');
  //       console.error('Server unreachable:', error.message);
  //       return {
  //         success: false,
  //         message: 'Server not reachable'
  //       };
  //     }
      
  //     console.error('Login error details:', {
  //       status: error.response?.status,
  //       data: error.response?.data,
  //       headers: error.response?.headers,
  //       url: `${API_URL}/auth/login`
  //     });
      
  //     const message = error.response?.data?.message 
  //       || error.response?.data 
  //       || error.message 
  //       || 'Login failed';
      
  //     toast.error(`Login failed: ${message}`);
  //     return { success: false, message };
  //   }
  // };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });
  
      const data = response.data;
  
      // Save auth data
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
  
      // Set axios default header
      axios.defaults.headers.common['Authorization'] =
        `Bearer ${data.token}`;
  
      // Update state
      setUser(data);
  
      toast.success('Login successful');
  
      return data; // ✅ THIS IS THE KEY LINE
    } catch (error) {
      if (!error.response) {
        toast.error('Backend server is not reachable. Please try again.');
        return null;
      }
  
      const message =
        error.response?.data?.message ||
        error.response?.data ||
        error.message ||
        'Login failed';
  
      toast.error(message);
      return null;
    }
  };
  

  const signup = async (userData) => {
    try {
      console.log("Registtrration : "+userData)
      const response = await axios.post(`${API_URL}/auth/register`, userData)
      
      toast.success('Registration successful! Please login.')
      
      return { success: true }
    } catch (error) {
      console.error('Signup error:', error)
      const message = error.response?.data?.message || 'Registration failed'
      toast.error(message)
      return { success: false, message }
    }
  }

  const logout = async () => {
    try {
      // Call logout API
      await axios.post(`${API_URL}/auth/logout`)
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      // Clear local storage
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      
      // Remove axios header
      delete axios.defaults.headers.common['Authorization']
      
      // Clear user state
      setUser(null)
      
      toast.success('Logged out successfully!')
    }
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put(`${API_URL}/users/profile`, profileData)
      
      // Update local storage
      const updatedUser = { ...user, ...profileData }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      setUser(updatedUser)
      
      toast.success('Profile updated successfully!')
      return { success: true }
    } catch (error) {
      console.error('Update profile error:', error)
      toast.error('Failed to update profile')
      return { success: false }
    }
  }

  const isAdmin = () => {
    return user?.role === 'ADMIN'
  }

  const value = {
    user,
    login,
    signup,
    logout,
    updateProfile,
    isAdmin,
    loading
  }
  // { user, login, logout, isAdmin }
  return (
    <AuthContext.Provider value={value}>  
      {!loading && children}
    </AuthContext.Provider>
  )
}

export default AuthContext