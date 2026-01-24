import React, { useState, useEffect } from 'react';
import { 
  FaUsers, 
  FaFilm, 
  FaTheaterMasks, 
  FaTicketAlt,
  FaRupeeSign,
  FaChartLine,
  FaPlus,
  FaEdit,
  FaTrash,
  FaCalendarAlt,
  FaClock,
  FaChair,
  FaDownload,
  FaEye,
  FaCheck,
  FaTimes,
  FaSearch,
  FaFilter,
  FaUserEdit
} from 'react-icons/fa';
import { adminAPI, movieAPI, theaterAPI, showAPI, bookingAPI } from '../services/api';
import { useAuth } from '../components/context/AuthContext';
import toast from 'react-hot-toast';

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalMovies: 0,
    totalTheaters: 0,
    totalUsers: 0,
    totalRevenue: 0,
    revenueChart: [],
    todayBookings: 0,
    activeShows: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  
  // Data states
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [shows, setShows] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reports, setReports] = useState([]);
  
  // Form states
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [showTheaterForm, setShowTheaterForm] = useState(false);
  const [showShowForm, setShowShowForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  
  // Edit states
  const [editingMovie, setEditingMovie] = useState(null);
  const [editingTheater, setEditingTheater] = useState(null);
  const [editingShow, setEditingShow] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  
  // Filter states
  const [movieFilter, setMovieFilter] = useState('');
  const [theaterFilter, setTheaterFilter] = useState('');
  const [showFilter, setShowFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [bookingFilter, setBookingFilter] = useState('');
  
  // Form data
  const [movieForm, setMovieForm] = useState({
    title: '',
    description: '',
    cast: '',
    director: '',
    duration: '',
    language: '',
    genre: '',
    releaseDate: '',
    posterUrl: '',
    trailerUrl: '',
    bannerUrl: '',
    certification: 'UA'
  });
  
  const [theaterForm, setTheaterForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    email: '',
    totalScreens: 1,
    facilities: ''
  });
  
  const [showForm, setShowForm] = useState({
    movieId: '',
    theaterId: '',
    screenNumber: 1,
    showDate: '',
    showTime: '',
    priceClassic: '',
    pricePremium: ''
  });
  
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'USER'
  });

  // Date for reports
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      fetchDashboardData();
    }
  }, [user]);

  useEffect(() => {
    switch (activeSection) {
      case 'movies':
        fetchMovies();
        break;
      case 'theaters':
        fetchTheaters();
        break;
      case 'shows':
        fetchMovies();
        fetchTheaters();
        fetchShows();
        break;
      case 'users':
        fetchUsers();
        break;
      case 'bookings':
        fetchBookings();
        break;
      case 'reports':
        fetchReports();
        break;
    }
  }, [activeSection]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboardStats();
      setStats(response);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchMovies = async () => {
    try {
      const response = await movieAPI.getAll();
      setMovies(response);
    } catch (error) {
      console.error('Error fetching movies:', error);
      toast.error('Failed to load movies');
    }
  };

  const fetchTheaters = async () => {
    try {
      const response = await theaterAPI.getAll();
      setTheaters(response);
    } catch (error) {
      console.error('Error fetching theaters:', error);
      toast.error('Failed to load theaters');
    }
  };

  const fetchShows = async () => {
    try {
      const response = await showAPI.getAll();
      setShows(response);
    } catch (error) {
      console.error('Error fetching shows:', error);
      toast.error('Failed to load shows');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers();
      setUsers(response);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.getAll();
      setBookings(response);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    }
  };

  const fetchReports = async () => {
    try {
      const params = {};
      if (reportStartDate) params.startDate = reportStartDate;
      if (reportEndDate) params.endDate = reportEndDate;
      
      const response = await adminAPI.getReports(params);
      setReports(response);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    }
  };

  // CREATE operations
  const handleCreateMovie = async () => {
    try {
      if (editingMovie) {
        await movieAPI.update(editingMovie.id, movieForm);
        toast.success('Movie updated successfully');
      } else {
        await movieAPI.create(movieForm);
        toast.success('Movie created successfully');
      }
      setShowMovieForm(false);
      setEditingMovie(null);
      resetMovieForm();
      fetchMovies();
    } catch (error) {
      console.error('Error saving movie:', error);
      toast.error(`Failed to ${editingMovie ? 'update' : 'create'} movie`);
    }
  };

  const handleCreateTheater = async () => {
    try {
      if (editingTheater) {
        await theaterAPI.update(editingTheater.id, theaterForm);
        toast.success('Theater updated successfully');
      } else {
        await theaterAPI.create(theaterForm);
        toast.success('Theater created successfully');
      }
      setShowTheaterForm(false);
      setEditingTheater(null);
      resetTheaterForm();
      fetchTheaters();
    } catch (error) {
      console.error('Error saving theater:', error);
      toast.error(`Failed to ${editingTheater ? 'update' : 'create'} theater`);
    }
  };

  const handleCreateShow = async () => {
    try {
      if (editingShow) {
        await showAPI.update(editingShow.id, showForm);
        toast.success('Show updated successfully');
      } else {
        await showAPI.create(showForm);
        toast.success('Show created successfully');
      }
      setShowShowForm(false);
      setEditingShow(null);
      resetShowForm();
      fetchShows();
    } catch (error) {
      console.error('Error saving show:', error);
      toast.error(`Failed to ${editingShow ? 'update' : 'create'} show`);
    }
  };

  // EDIT operations
  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    setMovieForm({
      title: movie.title || '',
      description: movie.description || '',
      cast: movie.cast || '',
      director: movie.director || '',
      duration: movie.duration || '',
      language: movie.language || '',
      genre: movie.genre || '',
      releaseDate: movie.releaseDate || '',
      posterUrl: movie.posterUrl || '',
      trailerUrl: movie.trailerUrl || '',
      bannerUrl: movie.bannerUrl || '',
      certification: movie.certification || 'UA'
    });
    setShowMovieForm(true);
  };

  const handleEditTheater = (theater) => {
    setEditingTheater(theater);
    setTheaterForm({
      name: theater.name || '',
      address: theater.address || '',
      city: theater.city || '',
      state: theater.state || '',
      pincode: theater.pincode || '',
      phone: theater.phone || '',
      email: theater.email || '',
      totalScreens: theater.totalScreens || 1,
      facilities: theater.facilities || ''
    });
    setShowTheaterForm(true);
  };

  const handleEditShow = (show) => {
    setEditingShow(show);
    setShowForm({
      movieId: show.movie?.id || '',
      theaterId: show.theater?.id || '',
      screenNumber: show.screen?.screenNumber || 1,
      showDate: show.showDate || '',
      showTime: show.showTime || '',
      priceClassic: show.priceClassic || '',
      pricePremium: show.pricePremium || ''
    });
    setShowShowForm(true);
  };

  const handleToggleShowActive = async (showId) => {
    try {
      await showAPI.toggleActive(showId);
      toast.success('Show status updated');
      fetchShows();
    } catch (error) {
      console.error('Error toggling show:', error);
      toast.error('Failed to update show status');
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'USER'
    });
    setShowUserForm(true);
  };

  // DELETE operations
  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Are you sure you want to delete this movie?')) return;
    try {
      await movieAPI.delete(id);
      toast.success('Movie deleted successfully');
      fetchMovies();
    } catch (error) {
      console.error('Error deleting movie:', error);
      toast.error('Failed to delete movie');
    }
  };

  const handleDeleteTheater = async (id) => {
    if (!window.confirm('Are you sure you want to delete this theater?')) return;
    try {
      await theaterAPI.delete(id);
      toast.success('Theater deleted successfully');
      fetchTheaters();
    } catch (error) {
      console.error('Error deleting theater:', error);
      toast.error('Failed to delete theater');
    }
  };

  const handleDeleteShow = async (id) => {
    if (!window.confirm('Are you sure you want to delete this show?')) return;
    try {
      await showAPI.delete(id); // This was missing
      toast.success('Show deleted successfully');
      fetchShows();
    } catch (error) {
      console.error('Error deleting show:', error);
      toast.error('Failed to delete show');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await adminAPI.deleteUser(id);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

const handleUpdateUserRole = async (userId, newRole) => {
  try {
    await adminAPI.updateUserRole(userId, { role: newRole });
    toast.success('User role updated successfully');
    fetchUsers();
  } catch (error) {
    console.error('Error updating user role:', error);
    toast.error('Failed to update user role');
  }
};

  // Booking operations
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingAPI.cancel(bookingId, { reason: 'Admin cancelled' });
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  const handleRefundBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to refund this booking?')) return;
    try {
      await adminAPI.refundBooking(bookingId);
      toast.success('Booking refunded successfully');
      fetchBookings();
    } catch (error) {
      console.error('Error refunding booking:', error);
      toast.error('Failed to refund booking');
    }
  };

  // Report operations
  const handleGenerateReport = async () => {
    try {
      const response = await adminAPI.generateReport({
        startDate: reportStartDate,
        endDate: reportEndDate,
        type: 'detailed'
      });
      toast.success('Report generated successfully');
      // In real app, you might download the report
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    }
  };

  const handleDownloadReport = async (reportId) => {
    try {
      const response = await adminAPI.downloadReport(reportId);
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${reportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully');
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report');
    }
  };

  // Reset forms
  const resetMovieForm = () => {
    setMovieForm({
      title: '',
      description: '',
      cast: '',
      director: '',
      duration: '',
      language: '',
      genre: '',
      releaseDate: '',
      posterUrl: '',
      trailerUrl: '',
      bannerUrl: '',
      certification: 'UA'
    });
  };

  const resetTheaterForm = () => {
    setTheaterForm({
      name: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      phone: '',
      email: '',
      totalScreens: 1,
      facilities: ''
    });
  };

  const resetShowForm = () => {
    setShowForm({
      movieId: '',
      theaterId: '',
      screenNumber: 1,
      showDate: '',
      showTime: '',
      priceClassic: '',
      pricePremium: ''
    });
  };

  // Filter functions
  const filteredMovies = movies.filter(movie =>
    movie.title.toLowerCase().includes(movieFilter.toLowerCase()) ||
    movie.genre.toLowerCase().includes(movieFilter.toLowerCase()) ||
    movie.language.toLowerCase().includes(movieFilter.toLowerCase())
  );

  const filteredTheaters = theaters.filter(theater =>
    theater.name.toLowerCase().includes(theaterFilter.toLowerCase()) ||
    theater.city.toLowerCase().includes(theaterFilter.toLowerCase()) ||
    theater.address.toLowerCase().includes(theaterFilter.toLowerCase())
  );

  const filteredShows = shows.filter(show => {
    const movieTitle = show.movie?.title?.toLowerCase() || '';
    const theaterName = show.theater?.name?.toLowerCase() || '';
    return (
      movieTitle.includes(showFilter.toLowerCase()) ||
      theaterName.includes(showFilter.toLowerCase())
    );
  });

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(userFilter.toLowerCase()) ||
    user.email.toLowerCase().includes(userFilter.toLowerCase()) ||
    user.role.toLowerCase().includes(userFilter.toLowerCase())
  );

  const filteredBookings = bookings.filter(booking => {
    const movieTitle = booking.show?.movie?.title?.toLowerCase() || '';
    const userEmail = booking.user?.email?.toLowerCase() || '';
    const bookingRef = booking.bookingReference?.toLowerCase() || '';
    return (
      movieTitle.includes(bookingFilter.toLowerCase()) ||
      userEmail.includes(bookingFilter.toLowerCase()) ||
      bookingRef.includes(bookingFilter.toLowerCase())
    );
  });

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-gray-400">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <div className="flex">
        <div className="w-64 bg-gray-800 min-h-screen p-6">
          <h2 className="text-2xl font-bold mb-8">Admin Panel</h2>
          <nav className="space-y-2">
            {['dashboard', 'movies', 'theaters', 'shows', 'users', 'bookings', 'reports'].map(section => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors capitalize ${
                  activeSection === section
                    ? 'bg-red-600'
                    : 'hover:bg-gray-700'
                }`}
              >
                {section}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <div>
              <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>
              
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gray-800 p-6 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold">{stats.totalBookings}</div>
                      <div className="text-gray-400">Total Bookings</div>
                    </div>
                    <FaTicketAlt className="text-3xl text-red-500" />
                  </div>
                  <div className="text-sm text-green-400">
                    Today: {stats.todayBookings || 0}
                  </div>
                </div>
                
                <div className="bg-gray-800 p-6 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold">{stats.totalMovies}</div>
                      <div className="text-gray-400">Total Movies</div>
                    </div>
                    <FaFilm className="text-3xl text-blue-500" />
                  </div>
                  <div className="text-sm text-green-400">
                    Active: {stats.totalMovies}
                  </div>
                </div>
                
                <div className="bg-gray-800 p-6 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold">{stats.totalTheaters}</div>
                      <div className="text-gray-400">Total Theaters</div>
                    </div>
                    <FaTheaterMasks className="text-3xl text-yellow-500" />
                  </div>
                  <div className="text-sm text-green-400">
                    Active: {stats.totalTheaters}
                  </div>
                </div>
                
                <div className="bg-gray-800 p-6 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-bold">
                        ₹{stats.totalRevenue?.toLocaleString('en-IN') || '0'}
                      </div>
                      <div className="text-gray-400">Total Revenue</div>
                    </div>
                    <FaRupeeSign className="text-3xl text-green-500" />
                  </div>
                  <div className="text-sm text-green-400">
                    +18% from last month
                  </div>
                </div>
              </div>

              {/* Revenue Chart */}
              <div className="bg-gray-800 p-6 rounded-lg mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold">Revenue Overview</h3>
                  <FaChartLine className="text-2xl text-green-500" />
                </div>
                <div className="h-64 flex items-end space-x-2">
                  {(stats.revenueChart || []).map((item, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-red-500 rounded-t-lg"
                        style={{ height: `${(item.revenue / 10000) * 100}%` }}
                      />
                      <div className="text-sm text-gray-400 mt-2">{item.month}</div>
                      <div className="text-xs">₹{item.revenue}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-gray-800 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-6">Recent Activity</h3>
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((_, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                      <div>
                        <div className="font-semibold">New booking received</div>
                        <div className="text-sm text-gray-400">Booking #BKG{Date.now() + index}</div>
                      </div>
                      <div className="text-sm text-gray-400">2 hours ago</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Movies Section */}
          {activeSection === 'movies' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Movie Management</h1>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search movies..."
                      value={movieFilter}
                      onChange={(e) => setMovieFilter(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                    />
                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                  </div>
                  <button
                    onClick={() => {
                      setEditingMovie(null);
                      resetMovieForm();
                      setShowMovieForm(true);
                    }}
                    className="flex items-center px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                  >
                    <FaPlus className="mr-2" />
                    Add New Movie
                  </button>
                </div>
              </div>

              {/* Movies List */}
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="p-4 text-left">Movie</th>
                        <th className="p-4 text-left">Language</th>
                        <th className="p-4 text-left">Genre</th>
                        <th className="p-4 text-left">Release Date</th>
                        <th className="p-4 text-left">Rating</th>
                        <th className="p-4 text-left">Status</th>
                        <th className="p-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMovies.map(movie => (
                        <tr key={movie.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                          <td className="p-4">
                            <div className="flex items-center space-x-3">
                              <img
                                src={movie.posterUrl}
                                alt={movie.title}
                                className="w-12 h-16 object-cover rounded"
                              />
                              <div>
                                <div className="font-semibold">{movie.title}</div>
                                <div className="text-sm text-gray-400">{movie.duration} mins</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{movie.language}</td>
                          <td className="p-4">{movie.genre}</td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <FaCalendarAlt className="mr-2 text-gray-400" />
                              {new Date(movie.releaseDate).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <div className="px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded text-sm">
                                {movie.rating}/10
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              movie.isActive 
                                ? 'bg-green-900/30 text-green-400'
                                : 'bg-red-900/30 text-red-400'
                            }`}>
                              {movie.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEditMovie(movie)}
                                className="p-2 bg-blue-600 hover:bg-blue-700 rounded"
                                title="Edit"
                              >
                                <FaEdit />
                              </button>
                              <button
                                onClick={() => handleDeleteMovie(movie.id)}
                                className="p-2 bg-red-600 hover:bg-red-700 rounded"
                                title="Delete"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Theaters Section */}
          {activeSection === 'theaters' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Theater Management</h1>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search theaters..."
                      value={theaterFilter}
                      onChange={(e) => setTheaterFilter(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                    />
                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                  </div>
                  <button
                    onClick={() => {
                      setEditingTheater(null);
                      resetTheaterForm();
                      setShowTheaterForm(true);
                    }}
                    className="flex items-center px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                  >
                    <FaPlus className="mr-2" />
                    Add New Theater
                  </button>
                </div>
              </div>

              {/* Theaters List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTheaters.map(theater => (
                  <div key={theater.id} className="bg-gray-800 rounded-lg p-6">
                    <h3 className="text-xl font-semibold mb-2">{theater.name}</h3>
                    <div className="text-gray-400 mb-4">{theater.address}, {theater.city}</div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Screens:</span>
                        <span>{theater.totalScreens}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Phone:</span>
                        <span>{theater.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Email:</span>
                        <span>{theater.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Status:</span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          theater.isActive 
                            ? 'bg-green-900/30 text-green-400'
                            : 'bg-red-900/30 text-red-400'
                        }`}>
                          {theater.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-6">
                      <button
                        onClick={() => handleEditTheater(theater)}
                        className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
                        title="Edit"
                      >
                        <FaEdit className="mx-auto" />
                      </button>
                      <button
                        onClick={() => handleDeleteTheater(theater.id)}
                        className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
                        title="Delete"
                      >
                        <FaTrash className="mx-auto" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shows Section */}
          {activeSection === 'shows' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Show Management</h1>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search shows..."
                      value={showFilter}
                      onChange={(e) => setShowFilter(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                    />
                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                  </div>
                  <button
                    onClick={() => {
                      setEditingShow(null);
                      resetShowForm();
                      setShowShowForm(true);
                    }}
                    className="flex items-center px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                  >
                    <FaPlus className="mr-2" />
                    Schedule New Show
                  </button>
                </div>
              </div>

              {/* Shows List */}
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="p-4 text-left">Movie</th>
                        <th className="p-4 text-left">Theater</th>
                        <th className="p-4 text-left">Date & Time</th>
                        <th className="p-4 text-left">Screen</th>
                        <th className="p-4 text-left">Prices</th>
                        <th className="p-4 text-left">Seats</th>
                        <th className="p-4 text-left">Status</th>
                        <th className="p-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredShows.map(show => (
                        <tr key={show.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                          <td className="p-4">
                            <div className="flex items-center space-x-3">
                              <img
                                src={show.movie?.posterUrl}
                                alt={show.movie?.title}
                                className="w-12 h-16 object-cover rounded"
                              />
                              <div>
                                <div className="font-semibold">{show.movie?.title}</div>
                                <div className="text-sm text-gray-400">{show.movie?.duration} mins</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="font-semibold">{show.theater?.name}</div>
                              <div className="text-sm text-gray-400">{show.theater?.city}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="flex items-center">
                                <FaCalendarAlt className="mr-2 text-gray-400" />
                                {new Date(show.showDate).toLocaleDateString()}
                              </div>
                              <div className="flex items-center text-sm text-gray-400">
                                <FaClock className="mr-2" />
                                {show.showTime}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <FaChair className="mr-2 text-gray-400" />
                              Screen {show.screenNumber}
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="text-sm">Classic: ₹{show.priceClassic}</div>
                              <div className="text-sm">Premium: ₹{show.pricePremium}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="text-sm">Available: {show.availableSeats}</div>
                              <div className="text-sm text-gray-400">Total: {show.totalSeats}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              show.isActive 
                                ? 'bg-green-900/30 text-green-400'
                                : 'bg-red-900/30 text-red-400'
                            }`}>
                              {show.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEditShow(show)}
                                className="p-2 bg-blue-600 hover:bg-blue-700 rounded"
                                title="Edit"
                              >
                                <FaEdit />
                              </button>
                              <button
                                onClick={() => handleDeleteShow(show.id)}
                                className="p-2 bg-red-600 hover:bg-red-700 rounded"
                                title="Delete"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Users Section */}
          {activeSection === 'users' && (
            <div>
              <h1 className="text-3xl font-bold mb-8">User Management</h1>
              
              {/* Users List */}
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={userFilter}
                        onChange={(e) => setUserFilter(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                      />
                      <FaSearch className="absolute left-3 top-3 text-gray-400" />
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="p-4 text-left">User</th>
                        <th className="p-4 text-left">Email</th>
                        <th className="p-4 text-left">Phone</th>
                        <th className="p-4 text-left">Role</th>
                        // CONTINUATION OF AdminDashboardPage.jsx (Users Section)

                        <th className="p-4 text-left">Verified</th>
                        <th className="p-4 text-left">Joined</th>
                        <th className="p-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(user => (
                        <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                          <td className="p-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                                <FaUsers />
                              </div>
                              <div>
                                <div className="font-semibold">{user.name}</div>
                                <div className="text-sm text-gray-400">ID: {user.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{user.email}</td>
                          <td className="p-4">{user.phone || 'N/A'}</td>
                          <td className="p-4">
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                              className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-sm"
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="THEATER_OWNER">THEATER_OWNER</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              user.emailVerified 
                                ? 'bg-green-900/30 text-green-400'
                                : 'bg-red-900/30 text-red-400'
                            }`}>
                              {user.emailVerified ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="p-4">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEditUser(user)}
                                className="p-2 bg-blue-600 hover:bg-blue-700 rounded"
                                title="Edit User"
                              >
                                <FaUserEdit />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="p-2 bg-red-600 hover:bg-red-700 rounded"
                                title="Delete User"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Bookings Section */}
          {activeSection === 'bookings' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Booking Management</h1>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search bookings..."
                    value={bookingFilter}
                    onChange={(e) => setBookingFilter(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  />
                  <FaSearch className="absolute left-3 top-3 text-gray-400" />
                </div>
              </div>

              {/* Bookings List */}
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="p-4 text-left">Booking ID</th>
                        <th className="p-4 text-left">User</th>
                        <th className="p-4 text-left">Movie</th>
                        <th className="p-4 text-left">Theater</th>
                        <th className="p-4 text-left">Show Time</th>
                        <th className="p-4 text-left">Seats</th>
                        <th className="p-4 text-left">Amount</th>
                        <th className="p-4 text-left">Status</th>
                        <th className="p-4 text-left">Payment</th>
                        <th className="p-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map(booking => (
                        <tr key={booking.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                          <td className="p-4">
                            <div className="font-mono text-sm">{booking.bookingReference}</div>
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="font-semibold">{booking.user?.name}</div>
                              <div className="text-sm text-gray-400">{booking.user?.email}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold">{booking.show?.movie?.title}</div>
                          </td>
                          <td className="p-4">{booking.show?.theater?.name}</td>
                          <td className="p-4">
                            <div>
                              <div>{new Date(booking.show?.showDate).toLocaleDateString()}</div>
                              <div className="text-sm text-gray-400">{booking.show?.showTime}</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {booking.seatNumbers?.slice(0, 3).map((seat, idx) => (
                                <span key={idx} className="px-2 py-1 bg-gray-700 rounded text-xs">
                                  {seat}
                                </span>
                              ))}
                              {booking.seatNumbers?.length > 3 && (
                                <span className="text-gray-400 text-xs">
                                  +{booking.seatNumbers.length - 3} more
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-semibold">₹{booking.totalAmount}</div>
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              booking.bookingStatus === 'CONFIRMED' 
                                ? 'bg-green-900/30 text-green-400'
                                : booking.bookingStatus === 'CANCELLED'
                                ? 'bg-red-900/30 text-red-400'
                                : 'bg-yellow-900/30 text-yellow-400'
                            }`}>
                              {booking.bookingStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              booking.paymentStatus === 'COMPLETED' 
                                ? 'bg-green-900/30 text-green-400'
                                : booking.paymentStatus === 'FAILED'
                                ? 'bg-red-900/30 text-red-400'
                                : 'bg-yellow-900/30 text-yellow-400'
                            }`}>
                              {booking.paymentStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => window.location.href = `/booking/${booking.id}`}
                                className="p-2 bg-blue-600 hover:bg-blue-700 rounded"
                                title="View Details"
                              >
                                <FaEye />
                              </button>
                              {booking.bookingStatus === 'CONFIRMED' && (
                                <button
                                  onClick={() => handleCancelBooking(booking.id)}
                                  className="p-2 bg-red-600 hover:bg-red-700 rounded"
                                  title="Cancel Booking"
                                >
                                  <FaTimes />
                                </button>
                              )}
                              {booking.paymentStatus === 'COMPLETED' && booking.bookingStatus === 'CANCELLED' && (
                                <button
                                  onClick={() => handleRefundBooking(booking.id)}
                                  className="p-2 bg-orange-600 hover:bg-orange-700 rounded"
                                  title="Refund"
                                >
                                  <FaRupeeSign />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Reports Section */}
          {activeSection === 'reports' && (
            <div>
              <h1 className="text-3xl font-bold mb-8">Reports & Analytics</h1>
              
              {/* Report Filters */}
              <div className="bg-gray-800 p-6 rounded-lg mb-8">
                <h3 className="text-xl font-semibold mb-4">Generate Report</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
                    <input
                      type="date"
                      value={reportStartDate}
                      onChange={(e) => setReportStartDate(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
                    <input
                      type="date"
                      value={reportEndDate}
                      onChange={(e) => setReportEndDate(e.target.value)}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleGenerateReport}
                      className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold"
                    >
                      Generate Report
                    </button>
                  </div>
                </div>
              </div>

              {/* Report Types */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-800 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold mb-4">Revenue Report</h4>
                  <p className="text-gray-400 mb-4">Total revenue and breakdown</p>
                  <button
                    onClick={() => handleDownloadReport('revenue')}
                    className="flex items-center justify-center w-full py-2 bg-green-600 hover:bg-green-700 rounded-lg"
                  >
                    <FaDownload className="mr-2" />
                    Download
                  </button>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold mb-4">Booking Report</h4>
                  <p className="text-gray-400 mb-4">All booking details</p>
                  <button
                    onClick={() => handleDownloadReport('bookings')}
                    className="flex items-center justify-center w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    <FaDownload className="mr-2" />
                    Download
                  </button>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold mb-4">User Report</h4>
                  <p className="text-gray-400 mb-4">User activity and statistics</p>
                  <button
                    onClick={() => handleDownloadReport('users')}
                    className="flex items-center justify-center w-full py-2 bg-purple-600 hover:bg-purple-700 rounded-lg"
                  >
                    <FaDownload className="mr-2" />
                    Download
                  </button>
                </div>
              </div>

              {/* Recent Reports */}
              <div className="bg-gray-800 rounded-lg">
                <div className="p-6 border-b border-gray-700">
                  <h3 className="text-xl font-semibold">Recent Reports</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="p-4 text-left">Report ID</th>
                        <th className="p-4 text-left">Type</th>
                        <th className="p-4 text-left">Date Range</th>
                        <th className="p-4 text-left">Generated On</th>
                        <th className="p-4 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(reports || []).map((report, index) => (
                        <tr key={index} className="border-b border-gray-700">
                          <td className="p-4 font-mono">REP{Date.now() + index}</td>
                          <td className="p-4">{report.type}</td>
                          <td className="p-4">
                            {new Date(report.startDate).toLocaleDateString()} - {new Date(report.endDate).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            {new Date().toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => handleDownloadReport(report.id)}
                              className="flex items-center px-3 py-1 bg-red-600 hover:bg-red-700 rounded"
                            >
                              <FaDownload className="mr-2" />
                              Download
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Movie Form Modal */}
      {showMovieForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-6">
              {editingMovie ? 'Edit Movie' : 'Add New Movie'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Title *</label>
                <input
                  type="text"
                  value={movieForm.title}
                  onChange={e => setMovieForm({...movieForm, title: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Director</label>
                <input
                  type="text"
                  value={movieForm.director}
                  onChange={e => setMovieForm({...movieForm, director: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Cast</label>
                <input
                  type="text"
                  value={movieForm.cast}
                  onChange={e => setMovieForm({...movieForm, cast: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  placeholder="Actor1, Actor2, Actor3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Duration (mins)</label>
                <input
                  type="number"
                  value={movieForm.duration}
                  onChange={e => setMovieForm({...movieForm, duration: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
                <input
                  type="text"
                  value={movieForm.language}
                  onChange={e => setMovieForm({...movieForm, language: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Genre</label>
                <input
                  type="text"
                  value={movieForm.genre}
                  onChange={e => setMovieForm({...movieForm, genre: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  placeholder="Action, Drama, Comedy"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Release Date</label>
                <input
                  type="date"
                  value={movieForm.releaseDate}
                  onChange={e => setMovieForm({...movieForm, releaseDate: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Certification</label>
                <select
                  value={movieForm.certification}
                  onChange={e => setMovieForm({...movieForm, certification: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                >
                  <option value="U">U</option>
                  <option value="UA">UA</option>
                  <option value="A">A</option>
                  <option value="S">S</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Poster URL</label>
                <input
                  type="text"
                  value={movieForm.posterUrl}
                  onChange={e => setMovieForm({...movieForm, posterUrl: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  placeholder="https://example.com/poster.jpg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Trailer URL</label>
                <input
                  type="text"
                  value={movieForm.trailerUrl}
                  onChange={e => setMovieForm({...movieForm, trailerUrl: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Banner URL</label>
                <input
                  type="text"
                  value={movieForm.bannerUrl}
                  onChange={e => setMovieForm({...movieForm, bannerUrl: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea
                  value={movieForm.description}
                  onChange={e => setMovieForm({...movieForm, description: e.target.value})}
                  rows="3"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={handleCreateMovie}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold"
              >
                {editingMovie ? 'Update Movie' : 'Create Movie'}
              </button>
              <button
                onClick={() => {
                  setShowMovieForm(false);
                  setEditingMovie(null);
                }}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Theater Form Modal */}
      {showTheaterForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-6">
              {editingTheater ? 'Edit Theater' : 'Add New Theater'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Name *</label>
                <input
                  type="text"
                  value={theaterForm.name}
                  onChange={e => setTheaterForm({...theaterForm, name: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">City *</label>
                <input
                  type="text"
                  value={theaterForm.city}
                  onChange={e => setTheaterForm({...theaterForm, city: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Address *</label>
                <textarea
                  value={theaterForm.address}
                  onChange={e => setTheaterForm({...theaterForm, address: e.target.value})}
                  rows="2"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">State</label>
                <input
                  type="text"
                  value={theaterForm.state}
                  onChange={e => setTheaterForm({...theaterForm, state: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Pincode</label>
                <input
                  type="text"
                  value={theaterForm.pincode}
                  onChange={e => setTheaterForm({...theaterForm, pincode: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
                <input
                  type="tel"
                  value={theaterForm.phone}
                  onChange={e => setTheaterForm({...theaterForm, phone: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={theaterForm.email}
                  onChange={e => setTheaterForm({...theaterForm, email: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Total Screens</label>
                <input
                  type="number"
                  value={theaterForm.totalScreens}
                  onChange={e => setTheaterForm({...theaterForm, totalScreens: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  min="1"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Facilities</label>
                <textarea
                  value={theaterForm.facilities}
                  onChange={e => setTheaterForm({...theaterForm, facilities: e.target.value})}
                  rows="2"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  placeholder="Dolby Atmos, 3D, Food Court, Parking"
                />
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={handleCreateTheater}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold"
              >
                {editingTheater ? 'Update Theater' : 'Create Theater'}
              </button>
              <button
                onClick={() => {
                  setShowTheaterForm(false);
                  setEditingTheater(null);
                }}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Show Form Modal */}
      {showShowForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-6">
              {editingShow ? 'Edit Show' : 'Schedule New Show'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Movie *</label>
                <select
                  value={showForm.movieId}
                  onChange={e => setShowForm({...showForm, movieId: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                >
                  <option value="">Select Movie</option>
                  {movies.map(movie => (
                    <option key={movie.id} value={movie.id}>{movie.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Theater *</label>
                <select
                  value={showForm.theaterId}
                  onChange={e => setShowForm({...showForm, theaterId: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                >
                  <option value="">Select Theater</option>
                  {theaters.map(theater => (
                    <option key={theater.id} value={theater.id}>{theater.name} - {theater.city}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Screen Number</label>
                <input
                  type="number"
                  value={showForm.screenNumber}
                  onChange={e => setShowForm({...showForm, screenNumber: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Show Date *</label>
                <input
                  type="date"
                  value={showForm.showDate}
                  onChange={e => setShowForm({...showForm, showDate: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Show Time *</label>
                <input
                  type="time"
                  value={showForm.showTime}
                  onChange={e => setShowForm({...showForm, showTime: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Classic Price (₹)</label>
                <input
                  type="number"
                  value={showForm.priceClassic}
                  onChange={e => setShowForm({...showForm, priceClassic: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  min="0"
                  step="10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Premium Price (₹)</label>
                <input
                  type="number"
                  value={showForm.pricePremium}
                  onChange={e => setShowForm({...showForm, pricePremium: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  min="0"
                  step="10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Total Seats</label>
                <input
                  type="number"
                  value="100"
                  readOnly
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
            </div>
            <div className="mt-4 p-4 bg-gray-700 rounded-lg">
              <h4 className="font-semibold mb-2">Show Information</h4>
              <div className="text-sm text-gray-300">
                <p>• Shows cannot overlap in the same screen</p>
                <p>• Minimum 30 minutes gap required between shows</p>
                <p>• Show times should be during theater operating hours</p>
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={handleCreateShow}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold"
              >
                {editingShow ? 'Update Show' : 'Schedule Show'}
              </button>
              <button
                onClick={() => {
                  setShowShowForm(false);
                  setEditingShow(null);
                }}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Form Modal */}
      {showUserForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-6">
              {editingUser ? 'Edit User' : 'Add New User'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Name *</label>
                <input
                  type="text"
                  value={userForm.name}
                  onChange={e => setUserForm({...userForm, name: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email *</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={e => setUserForm({...userForm, email: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
                <input
                  type="tel"
                  value={userForm.phone}
                  onChange={e => setUserForm({...userForm, phone: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Role</label>
                <select
                  value={userForm.role}
                  onChange={e => setUserForm({...userForm, role: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="THEATER_OWNER">THEATER_OWNER</option>
                </select>
              </div>
              {!editingUser && (
                <div className="text-sm text-gray-400">
                  <p>Note: A temporary password will be emailed to the user.</p>
                </div>
              )}
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => {
                  // Handle user save
                  setShowUserForm(false);
                  setEditingUser(null);
                }}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold"
              >
                {editingUser ? 'Update User' : 'Create User'}
              </button>
              <button
                onClick={() => {
                  setShowUserForm(false);
                  setEditingUser(null);
                }}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;