import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from "./components/context/ThemeContext";
import { AuthProvider } from "./components/context/AuthContext";
import { BookingProvider } from "./components/context/BookingContext";
// Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import HomePage from './pages/HomePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import BookingPage from './pages/BookingPage';
import ProfilePage from './pages/ProfilePage';
import MyTicketsPage from './pages/MyTicketsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ReportsPage from './pages/ReportsPage';
import BookingManagementPage from './pages/BookingManagementPage';
import BookingFlowPage from './pages/BookingFlowPage';
import UserManagementPage from './pages/UserManagementPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminShowsPage from './pages/AdminShowsPage';

// Protected Route
import ProtectedRoute from './components/auth/ProtectedRoute';
import MoviesPage from './pages/MoviesPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BookingProvider> {/* Add BookingProvider here */}
          <Router>
            <div className="min-h-screen flex flex-col bg-gray-900">
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/movie/:id" element={<MovieDetailsPage />} />

                  {/* Protected Routes */}
                  <Route path="/booking/:showId" element={
                    <ProtectedRoute>
                      <BookingPage />
                    </ProtectedRoute>
                  } />

                  <Route path="/booking-confirmation/:bookingId" element={
                    <ProtectedRoute>
                      <BookingConfirmationPage />
                    </ProtectedRoute>
                  } />

                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  } />

                  <Route path="/my-tickets" element={
                    <ProtectedRoute>
                      <MyTicketsPage />
                    </ProtectedRoute>
                  } />

                  <Route path="/movies" element={<MoviesPage />} />

                  {/* <Route path="/admin/*" element={
                    <ProtectedRoute adminOnly={true}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  } /> */}

// Add these routes
                  <Route path="/admin/dashboard" element={
                    <ProtectedRoute adminOnly={true}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/users" element={
                    <ProtectedRoute adminOnly={true}>
                      <UserManagementPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/bookings" element={
                    <ProtectedRoute adminOnly={true}>
                      <BookingManagementPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/reports" element={
                    <ProtectedRoute adminOnly={true}>
                      <ReportsPage />
                    </ProtectedRoute>
                  } />

// Add these routes to your existing App.jsx
                  <Route path="/admin/shows" element={
                    <ProtectedRoute adminOnly={true}>
                      <AdminShowsPage />
                    </ProtectedRoute>
                  } />

                  <Route path="/booking/:movieId" element={
                    <ProtectedRoute>
                      <BookingFlowPage />
                    </ProtectedRoute>
                  } />

                  <Route path="/tickets/:bookingId" element={
                    <ProtectedRoute>
                      <MyTicketsPage />
                    </ProtectedRoute>
                  } />


                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: '#1f2937',
                    color: '#fff',
                    border: '1px solid #374151',
                  },
                  success: {
                    style: {
                      background: '#059669',
                      color: '#fff',
                    },
                  },
                  error: {
                    style: {
                      background: '#dc2626',
                      color: '#fff',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </BookingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;