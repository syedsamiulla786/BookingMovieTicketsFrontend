import React, { useState, useEffect } from 'react';
import { FaCalendar, FaClock, FaTheaterMasks, FaMoneyBillWave, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { movieAPI, theaterAPI, showAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ShowManagement = () => {
    const [movies, setMovies] = useState([]);
    const [theaters, setTheaters] = useState([]);
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        movieId: '',
        theaterId: '',
        screenId: '',
        showDate: '',
        showTime: '',
        priceClassic: 200,
        pricePremium: 350
    });

    useEffect(() => {
        fetchMovies();
        fetchTheaters();
        fetchShows();
    }, []);

    const fetchMovies = async () => {
        try {
            const response = await movieAPI.getAll();
            setMovies(response);
        } catch (error) {
            toast.error('Failed to load movies');
        }
    };

    const fetchTheaters = async () => {
        try {
            const response = await theaterAPI.getAll();
            setTheaters(response);
        } catch (error) {
            toast.error('Failed to load theaters');
        }
    };

    const fetchShows = async () => {
        try {
            setLoading(true);
            const response = await showAPI.getAll(); // This requires getAll() in showAPI
            setShows(response);
        } catch (error) {
            toast.error('Failed to load shows');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCreateShow = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await showAPI.create(formData);
            toast.success('Show created successfully!');
            setShowForm(false);
            setFormData({
                movieId: '',
                theaterId: '',
                screenId: '',
                showDate: '',
                showTime: '',
                priceClassic: 200,
                pricePremium: 350
            });
            fetchShows();
        } catch (error) {
            toast.error('Failed to create show');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteShow = async (showId) => {
        if (!window.confirm('Are you sure you want to delete this show?')) return;
        
        try {
            await showAPI.delete(showId); // This requires delete() in showAPI
            toast.success('Show deleted successfully!');
            fetchShows();
        } catch (error) {
            toast.error('Failed to delete show');
        }
    };

    const formatTime = (timeString) => {
        if (!timeString) return '';
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(hours, minutes);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    // Get movie name by ID
    const getMovieName = (movieId) => {
        const movie = movies.find(m => m.id === movieId);
        return movie ? movie.title : 'Unknown Movie';
    };

    // Get theater name by ID
    const getTheaterName = (theaterId) => {
        const theater = theaters.find(t => t.id === theaterId);
        return theater ? theater.name : 'Unknown Theater';
    };

    return (
        <div className="bg-gray-900 text-white p-6 rounded-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Show Management</h2>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
                >
                    <FaPlus className="mr-2" />
                    Add New Show
                </button>
            </div>

            {/* Shows List */}
            {loading ? (
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500"></div>
                </div>
            ) : shows.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                    No shows available. Create your first show!
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-800">
                            <tr>
                                <th className="p-3 text-left">Movie</th>
                                <th className="p-3 text-left">Theater</th>
                                <th className="p-3 text-left">Date & Time</th>
                                <th className="p-3 text-left">Prices</th>
                                <th className="p-3 text-left">Available Seats</th>
                                <th className="p-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shows.map(show => (
                                <tr key={show.id} className="border-b border-gray-700 hover:bg-gray-800">
                                    <td className="p-3">
                                        <div className="flex items-center">
                                            <img
                                                src={show.movie?.posterUrl}
                                                alt={show.movie?.title}
                                                className="w-12 h-16 object-cover rounded mr-3"
                                            />
                                            <div>
                                                <div className="font-semibold">
                                                    {show.movie?.title || getMovieName(show.movieId)}
                                                </div>
                                                <div className="text-sm text-gray-400">
                                                    {show.movie?.duration || 'N/A'} mins
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className="font-semibold">
                                            {show.theater?.name || getTheaterName(show.theaterId)}
                                        </div>
                                        <div className="text-sm text-gray-400">
                                            {show.theater?.city || 'Unknown'} • Screen {show.screenNumber || 1}
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex items-center">
                                            <FaCalendar className="mr-2 text-gray-400" />
                                            <span>
                                                {show.showDate ? new Date(show.showDate).toLocaleDateString() : 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-400">
                                            <FaClock className="mr-2" />
                                            <span>{formatTime(show.showTime)}</span>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex items-center">
                                            <FaMoneyBillWave className="mr-2 text-green-400" />
                                            <div>
                                                <div>Classic: ₹{show.priceClassic || 0}</div>
                                                <div>Premium: ₹{show.pricePremium || 0}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className={`px-3 py-1 rounded-full text-sm ${
                                            (show.availableSeats || 0) > 50 ? 'bg-green-900/30 text-green-400' :
                                            (show.availableSeats || 0) > 20 ? 'bg-yellow-900/30 text-yellow-400' :
                                            'bg-red-900/30 text-red-400'
                                        }`}>
                                            {show.availableSeats || 0} seats
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex space-x-2">
                                            <button className="p-2 bg-blue-600 hover:bg-blue-700 rounded">
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteShow(show.id)}
                                                className="p-2 bg-red-600 hover:bg-red-700 rounded"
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
            )}

            {/* Add Show Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-xl font-bold mb-4">Add New Show</h3>
                        <form onSubmit={handleCreateShow} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Movie</label>
                                <select
                                    name="movieId"
                                    value={formData.movieId}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                                    required
                                >
                                    <option value="">Select Movie</option>
                                    {movies.map(movie => (
                                        <option key={movie.id} value={movie.id}>
                                            {movie.title} ({movie.language})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Theater</label>
                                <select
                                    name="theaterId"
                                    value={formData.theaterId}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                                    required
                                >
                                    <option value="">Select Theater</option>
                                    {theaters.map(theater => (
                                        <option key={theater.id} value={theater.id}>
                                            {theater.name}, {theater.city}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Show Date</label>
                                    <input
                                        type="date"
                                        name="showDate"
                                        value={formData.showDate}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Show Time</label>
                                    <input
                                        type="time"
                                        name="showTime"
                                        value={formData.showTime}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Classic Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        name="priceClassic"
                                        value={formData.priceClassic}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                                        required
                                        min="100"
                                        step="10"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Premium Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        name="pricePremium"
                                        value={formData.pricePremium}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                                        required
                                        min="150"
                                        step="10"
                                    />
                                </div>
                            </div>

                            <div className="flex space-x-4 mt-6">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50"
                                >
                                    {loading ? 'Creating...' : 'Create Show'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShowManagement;