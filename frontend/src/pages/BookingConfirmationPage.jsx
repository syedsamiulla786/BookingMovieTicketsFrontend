import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaHome, FaTicketAlt } from 'react-icons/fa';

const BookingConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingDetails = location.state?.bookingDetails || {};

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
              <FaCheckCircle className="text-5xl text-green-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Booking Confirmed! 🎉
            </h1>
            <p className="text-gray-600 text-lg">
              Your tickets have been successfully booked
            </p>
          </div>

          <div className="border-t border-b border-gray-200 py-8 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Booking Summary</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Booking ID</p>
                  <p className="font-semibold text-gray-900">{bookingDetails.bookingId || 'BMS' + Date.now()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Movie</p>
                  <p className="font-semibold text-gray-900">{bookingDetails.movieName || 'Avengers: Endgame'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date & Time</p>
                  <p className="font-semibold text-gray-900">
                    {bookingDetails.showTime || 'Today, 7:00 PM'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Seats</p>
                  <p className="font-semibold text-gray-900">
                    {bookingDetails.seats ? bookingDetails.seats.join(', ') : 'A1, A2, A3'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Theater</p>
                  <p className="font-semibold text-gray-900">{bookingDetails.theater || 'PVR Cinemas'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="font-semibold text-green-600 text-2xl">
                    ₹{bookingDetails.totalAmount || 1200}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <div className="flex items-start">
              <FaTicketAlt className="text-blue-600 text-2xl mr-4 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Important Information</h3>
                <ul className="text-gray-700 space-y-2">
                  <li>• Please arrive at the theater at least 30 minutes before the show</li>
                  <li>• Carry a valid ID proof matching the booking name</li>
                  <li>• Tickets are non-refundable and non-transferable</li>
                  <li>• You'll receive an email with your e-tickets shortly</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/')}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300 flex items-center justify-center"
            >
              <FaHome className="mr-3" />
              Back to Home
            </button>
            <button
              onClick={() => navigate('/my-tickets')}
              className="px-8 py-3 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-900 transition duration-300 flex items-center justify-center"
            >
              <FaTicketAlt className="mr-3" />
              View My Tickets
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;