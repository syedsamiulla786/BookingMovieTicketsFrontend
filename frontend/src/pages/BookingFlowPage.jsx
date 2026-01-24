import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaChair, FaTicketAlt, FaCreditCard } from 'react-icons/fa';
import SeatSelection from '../components/booking/SeatSelection';
import BookingSummary from '../components/booking/BookingSummary';
import PaymentGateway from '../components/payments/PaymentGateway';
import { showAPI, bookingAPI } from '../services/api';  // ADD showAPI import
import toast from 'react-hot-toast';
import { useAuth } from '../components/context/AuthContext';

const BookingFlowPage = () => {
    const { showId } = useParams();  // CHANGE: showId not movieId
    const navigate = useNavigate();
    const { user } = useAuth();
    const [step, setStep] = useState(1);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [showDetails, setShowDetails] = useState(null);  // CHANGE: null initially
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchShowDetails();
    }, [showId]);

    const fetchShowDetails = async () => {
        try {
            setLoading(true);
            const response = await showAPI.getById(showId);  // FIX: Fetch from API
            setShowDetails(response);
        } catch (error) {
            console.error('Error fetching show details:', error);
            toast.error('Failed to load show details');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const handleSeatSelection = (seats) => {
        if (!showDetails) return;

        setSelectedSeats(seats);

        const seatPrice = seats[0]?.type === 'PREMIUM' ?
            showDetails.pricePremium : showDetails.priceClassic;
        const subtotal = seatPrice * seats.length;
        const convenienceFee = seats.length * 30;
        const tax = subtotal * 0.18;
        const total = subtotal + convenienceFee + tax;

        setBookingDetails({
            show: showDetails,
            seats: seats.map(s => s.number),
            seatType: seats[0]?.type || 'CLASSIC',
            totalSeats: seats.length,
            totalAmount: total,
            convenienceFee: convenienceFee,
            taxAmount: tax,
            seatDetails: seats
        });

        setStep(2);
    };

    const handleConfirmBooking = () => {
        if (!user) {
            toast.error('Please login to continue booking');
            navigate('/login', { state: { from: `/booking/${showId}` } });
            return;
        }
        setStep(3);
    };

    const handlePaymentSuccess = async (paymentData) => {
        try {
            const bookingRequest = {
                showId: showDetails.id,
                seatNumbers: selectedSeats.map(s => s.number),
                seatType: selectedSeats[0]?.type || 'CLASSIC',
                paymentMethod: 'CARD'
            };

            const response = await bookingAPI.create(bookingRequest);

            toast.success('Booking confirmed! Check your email for tickets.');
            navigate(`/my-tickets/${response.bookingId}`);  // FIX: Correct route
        } catch (error) {
            console.error('Booking error:', error);
            toast.error('Failed to complete booking. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
            </div>
        );
    }

    if (!showDetails) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold mb-4">Show not found</h2>
                <button
                    onClick={() => navigate('/')}
                    className="text-red-400 hover:text-red-300"
                >
                    Go back to home
                </button>
            </div>
        );
    }

    const steps = [
        { number: 1, title: 'Select Seats', icon: <FaChair /> },
        { number: 2, title: 'Review Booking', icon: <FaTicketAlt /> },
        { number: 3, title: 'Make Payment', icon: <FaCreditCard /> }
    ];

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            {/* Progress Bar */}
            <div className="bg-gray-800 py-4">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center max-w-3xl mx-auto">
                        {steps.map((stepItem, index) => (
                            <div key={stepItem.number} className="flex items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= stepItem.number ? 'bg-red-600' : 'bg-gray-700'
                                    }`}>
                                    {stepItem.icon}
                                </div>
                                <div className="ml-3">
                                    <div className="text-sm text-gray-400">Step {stepItem.number}</div>
                                    <div className="font-semibold">{stepItem.title}</div>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`h-1 w-16 mx-4 ${step > stepItem.number ? 'bg-red-600' : 'bg-gray-700'}`} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    {/* Movie Info Header */}
                    <div className="bg-gray-800 rounded-lg p-6 mb-6">
                        <div className="flex items-center">
                            <button
                                onClick={() => navigate(-1)}
                                className="mr-4 p-2 hover:bg-gray-700 rounded-lg"
                            >
                                <FaArrowLeft />
                            </button>
                            <img
                                src={showDetails.movie?.posterUrl}
                                alt={showDetails.movie?.title}
                                className="w-20 h-28 object-cover rounded"
                            />
                            <div className="ml-6">
                                <h1 className="text-2xl font-bold">{showDetails.movie?.title}</h1>
                                <div className="text-gray-400 mt-2">
                                    {showDetails.theater?.name} • {showDetails.theater?.city}
                                </div>
                                <div className="text-gray-400">
                                    {new Date(showDetails.showDate).toLocaleDateString()} • {showDetails.showTime}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 1: Seat Selection */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <SeatSelection
                                    showId={showId}
                                    onSeatsSelected={handleSeatSelection}
                                />
                            </div>
                            <div className="lg:col-span-1">
                                <div className="bg-gray-800 rounded-lg p-6 sticky top-4">
                                    <h3 className="text-xl font-bold mb-4">Pricing</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Classic Seat</span>
                                            <span className="font-bold">₹{showDetails.priceClassic}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Premium Seat</span>
                                            <span className="font-bold">₹{showDetails.pricePremium}</span>
                                        </div>
                                        <div className="border-t border-gray-700 pt-4">
                                            <div className="text-sm text-gray-400 mb-2">Seat Legend</div>
                                            <div className="flex items-center space-x-4 text-sm">
                                                <div className="flex items-center">
                                                    <div className="w-4 h-4 bg-gray-600 rounded mr-2"></div>
                                                    <span>Available</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-4 h-4 bg-red-600 rounded mr-2"></div>
                                                    <span>Selected</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                                                    <span>Booked</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Booking Summary */}
                    {step === 2 && bookingDetails && (
                        <BookingSummary
                            bookingDetails={bookingDetails}
                            onConfirm={handleConfirmBooking}
                            onBack={() => setStep(1)}
                        />
                    )}

                    {/* Step 3: Payment */}
                    {step === 3 && bookingDetails && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <PaymentGateway
                                    amount={bookingDetails.totalAmount}
                                    bookingId={showId}
                                    onPaymentSuccess={handlePaymentSuccess}
                                />
                            </div>
                            <div className="lg:col-span-1">
                                <div className="bg-gray-800 rounded-lg p-6 sticky top-4">
                                    <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Movie</span>
                                            <span>{bookingDetails.show.movie?.title}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Theater</span>
                                            <span>{bookingDetails.show.theater?.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Seats</span>
                                            <span>{bookingDetails.seats.join(', ')}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Show Time</span>
                                            <span>{bookingDetails.show.showDate} • {bookingDetails.show.showTime}</span>
                                        </div>
                                        <div className="border-t border-gray-700 pt-3">
                                            <div className="flex justify-between text-lg font-bold">
                                                <span>Total Amount</span>
                                                <span className="text-red-400">₹{bookingDetails.totalAmount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingFlowPage;