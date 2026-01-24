import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaCalendar, FaFilm, FaTheaterMasks } from 'react-icons/fa';
import { showAPI } from '../services/api';
import toast from 'react-hot-toast';

const AdminShowsPage = () => {
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        fetchShows();
    }, []);

    const fetchShows = async () => {
        try {
            setLoading(true);
            const response = await showAPI.getAll();
            setShows(response);
        } catch (error) {
            console.error('Error fetching shows:', error);
            toast.error('Failed to load shows');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteShow = async (id) => {
        if (!window.confirm('Are you sure you want to delete this show?')) return;
        
        try {
            await showAPI.delete(id);
            toast.success('Show deleted successfully');
            fetchShows();
        } catch (error) {
            console.error('Error deleting show:', error);
            toast.error('Failed to delete show');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">Show Management</h1>
                        <p className="text-gray-400">Manage movie show timings</p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                    >
                        <FaPlus className="mr-2" />
                        Schedule New Show
                    </button>
                </div>

                {/* Shows List */}
                <div className="bg-gray-800 rounded-lg overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="p-4 text-left">Movie</th>
                                <th className="p-4 text-left">Theater</th>
                                <th className="p-4 text-left">Date & Time</th>
                                <th className="p-4 text-left">Screen</th>
                                <th className="p-4 text-left">Seats</th>
                                <th className="p-4 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shows.map(show => (
                                <tr key={show.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="p-4">
                                        <div className="flex items-center space-x-3">
                                            <FaFilm className="text-red-400" />
                                            <div>
                                                <div className="font-semibold">{show.movie?.title}</div>
                                                <div className="text-sm text-gray-400">{show.movie?.language}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center">
                                            <FaTheaterMasks className="mr-2 text-blue-400" />
                                            <div>
                                                <div className="font-semibold">{show.theater?.name}</div>
                                                <div className="text-sm text-gray-400">{show.theater?.city}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center">
                                            <FaCalendar className="mr-2 text-green-400" />
                                            <div>
                                                <div className="font-semibold">
                                                    {new Date(show.showDate).toLocaleDateString()}
                                                </div>
                                                <div className="text-sm text-gray-400">{show.showTime}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="px-3 py-1 bg-gray-700 rounded-full text-sm">
                                            Screen {show.screen?.screenNumber}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-semibold">{show.availableSeats} available</div>
                                        <div className="text-sm text-gray-400">Total: {show.screen?.totalSeats}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex space-x-2">
                                            <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm">
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteShow(show.id)}
                                                className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
                                            >
                                                Delete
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
    );
};

export default AdminShowsPage;