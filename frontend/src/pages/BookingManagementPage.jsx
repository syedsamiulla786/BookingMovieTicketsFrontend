import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';

const BookingManagementPage = () => {
    const [bookings, setBookings] = useState([]);
    const [page, setPage] = useState(0);
    
    useEffect(() => {
        fetchBookings();
    }, [page]);
    
    const fetchBookings = async () => {
        const data = await adminAPI.getAllBookings(page, 10);
        setBookings(data);
    };
    
    const handleStatusUpdate = async (bookingId, newStatus) => {
        await adminAPI.updateBookingStatus(bookingId, newStatus);
        fetchBookings(); // Refresh
    };
    
    return (
        <div>
            <h1>Booking Management</h1>
            <table>
                <thead>
                    <tr>
                        <th>Booking ID</th>
                        <th>User</th>
                        <th>Movie</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {bookings.map(booking => (
                        <tr key={booking.id}>
                            <td>{booking.bookingReference}</td>
                            <td>{booking.user?.name}</td>
                            <td>{booking.show?.movie?.title}</td>
                            <td>₹{booking.totalAmount}</td>
                            <td>
                                <select 
                                    value={booking.bookingStatus}
                                    onChange={(e) => handleStatusUpdate(booking.id, e.target.value)}
                                >
                                    <option value="CONFIRMED">Confirmed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </td>
                            <td>
                                <button>View Details</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <button onClick={() => setPage(page - 1)} disabled={page === 0}>
                Previous
            </button>
            <button onClick={() => setPage(page + 1)}>
                Next
            </button>
        </div>
    );
};
export default BookingManagementPage;