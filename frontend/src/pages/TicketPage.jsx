import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FaTicketAlt, FaDownload, FaPrint, FaShare, FaQrcode, FaCheckCircle } from 'react-icons/fa';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import QRCode from 'react-qr-code';

const TicketPage = () => {
    const { bookingId } = useParams();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookingDetails();
    }, [bookingId]);

    // const fetchBookingDetails = async () => {
    //     try {
    //         setLoading(true);
    //         const response = await bookingAPI.getById(bookingId);
    //         setBooking(response);
    //     } catch (error) {
    //         console.error('Error fetching booking:', error);
    //         toast.error('Failed to load ticket details');
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    const fetchBookingDetails = async () => {
        try {
            setLoading(true);
            // Get all user bookings and find specific one
            const allBookings = await bookingAPI.getUserBookings();
            const foundBooking = allBookings.find(b => b.id === parseInt(bookingId));
            
            if (!foundBooking) {
                toast.error('Ticket not found');
                return;
            }
            
            setBooking(foundBooking);
        } catch (error) {
            console.error('Error fetching booking:', error);
            toast.error('Failed to load ticket details');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadTicket = () => {
        // Generate and download PDF ticket
        toast.success('Ticket download started');
        // In production: Generate PDF and download
    };

    const handlePrintTicket = () => {
        window.print();
    };

    const handleShareTicket = () => {
        if (navigator.share) {
            navigator.share({
                title: `My Ticket - ${booking?.show.movie.title}`,
                text: `I booked tickets for ${booking?.show.movie.title} at ${booking?.show.theater.name}`,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            toast.success('Ticket link copied to clipboard!');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold mb-4">Ticket Not Found</h2>
                <p className="text-gray-400">The requested ticket could not be found.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white py-12">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Success Header */}
                    <div className="text-center mb-12">
                        <div className="inline-block p-4 bg-green-900/30 rounded-full mb-6">
                            <FaCheckCircle className="text-5xl text-green-400" />
                        </div>
                        <h1 className="text-4xl font-bold mb-4">Booking Confirmed!</h1>
                        <p className="text-xl text-gray-300">Your tickets are ready</p>
                        <div className="mt-4 text-gray-400">
                            Booking ID: <span className="font-mono font-bold">{booking.bookingReference}</span>
                        </div>
                    </div>

                    {/* Ticket Card */}
                    <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl overflow-hidden border-2 border-red-500/30 shadow-2xl">
                        {/* Ticket Header */}
                        <div className="bg-red-600 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <FaTicketAlt className="text-3xl mr-4" />
                                    <div>
                                        <h2 className="text-2xl font-bold">SHOWTIME TICKET</h2>
                                        <p className="text-red-100">Digital Cinema Ticket</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm">Ticket #</div>
                                    <div className="font-mono font-bold">{booking.bookingReference}</div>
                                </div>
                            </div>
                        </div>

                        {/* Ticket Body */}
                        <div className="p-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left Column - Movie Info */}
                                <div className="lg:col-span-2">
                                    <div className="flex items-start space-x-6 mb-8">
                                        <img
                                            src={booking.show.movie.posterUrl}
                                            alt={booking.show.movie.title}
                                            className="w-32 h-48 object-cover rounded-lg shadow-lg"
                                        />
                                        <div className="flex-1">
                                            <h3 className="text-3xl font-bold mb-2">{booking.show.movie.title}</h3>
                                            <div className="flex flex-wrap gap-3 text-gray-300 mb-4">
                                                <span>{booking.show.movie.language}</span>
                                                <span>•</span>
                                                <span>{booking.show.movie.genre}</span>
                                                <span>•</span>
                                                <span>{booking.show.movie.duration} mins</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <div className="text-gray-400 text-sm">Date & Time</div>
                                                    <div className="font-semibold">
                                                        {new Date(booking.show.showDate).toLocaleDateString('en-US', {
                                                            weekday: 'long',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        })}
                                                    </div>
                                                    <div className="text-gray-300">{booking.show.showTime}</div>
                                                </div>
                                                <div>
                                                    <div className="text-gray-400 text-sm">Theater</div>
                                                    <div className="font-semibold">{booking.show.theater.name}</div>
                                                    <div className="text-gray-300">{booking.show.theater.city}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Seat Details */}
                                    <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                                        <h4 className="text-xl font-bold mb-4">Seat Details</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {booking.seatNumbers.map((seat, index) => (
                                                <div
                                                    key={index}
                                                    className="bg-red-600/20 border border-red-500/30 rounded-lg p-4 text-center"
                                                >
                                                    <div className="text-2xl font-bold mb-1">{seat}</div>
                                                    <div className="text-sm text-gray-300">{booking.seatType}</div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-4 text-gray-400 text-sm">
                                            Total {booking.totalSeats} seats • {booking.seatType}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - QR Code */}
                                <div className="lg:col-span-1">
                                    <div className="bg-white p-4 rounded-lg mb-6">
                                        <QRCode
                                            value={`SHOWTIME://ticket/${booking.bookingReference}`}
                                            size={200}
                                            level="H"
                                        />
                                    </div>
                                    <div className="text-center mb-6">
                                        <div className="text-gray-400 text-sm mb-2">Show this QR at theater</div>
                                        <div className="text-xs text-gray-500">
                                            Valid for entry 30 minutes before showtime
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Ticket Actions */}
                            <div className="border-t border-gray-700 pt-6">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <button
                                        onClick={handleDownloadTicket}
                                        className="flex items-center justify-center p-4 bg-blue-600 hover:bg-blue-700 rounded-lg"
                                    >
                                        <FaDownload className="mr-3" />
                                        Download
                                    </button>
                                    <button
                                        onClick={handlePrintTicket}
                                        className="flex items-center justify-center p-4 bg-purple-600 hover:bg-purple-700 rounded-lg"
                                    >
                                        <FaPrint className="mr-3" />
                                        Print
                                    </button>
                                    <button
                                        onClick={handleShareTicket}
                                        className="flex items-center justify-center p-4 bg-green-600 hover:bg-green-700 rounded-lg"
                                    >
                                        <FaShare className="mr-3" />
                                        Share
                                    </button>
                                    <button className="flex items-center justify-center p-4 bg-gray-700 hover:bg-gray-600 rounded-lg">
                                        <FaQrcode className="mr-3" />
                                        Save QR
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Important Instructions */}
                    <div className="mt-8 bg-gray-800/50 rounded-xl p-6">
                        <h4 className="text-xl font-bold mb-4">Important Instructions</h4>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <li className="flex items-start">
                                <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                    1
                                </div>
                                <span>Arrive at least 30 minutes before showtime</span>
                            </li>
                            <li className="flex items-start">
                                <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                    2
                                </div>
                                <span>Carry valid ID proof matching booking name</span>
                            </li>
                            <li className="flex items-start">
                                <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                    3
                                </div>
                                <span>Show QR code at ticket counter for verification</span>
                            </li>
                            <li className="flex items-start">
                                <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                    4
                                </div>
                                <span>Tickets are non-refundable and non-transferable</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketPage;