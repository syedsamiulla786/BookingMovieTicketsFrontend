import React, { useState, useEffect } from 'react';
import { FaChair, FaCheck, FaTimes, FaUserSlash, FaExclamationTriangle } from 'react-icons/fa';
import { seatAPI } from '../../services/api';
import toast from 'react-hot-toast';

const SeatSelection = ({ showId, onSeatsSelected }) => {
  const [seatLayout, setSeatLayout] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [classicPrice, setClassicPrice] = useState(200);
  const [premiumPrice, setPremiumPrice] = useState(350);
  const [loading, setLoading] = useState(true);
  const [seatType, setSeatType] = useState('CLASSIC');
  const [seatMatrix, setSeatMatrix] = useState([]);

  useEffect(() => {
    fetchSeatLayout();
  }, [showId]);

  const fetchSeatLayout = async () => {
    try {
      setLoading(true);
      const response = await seatAPI.getLayout(showId);
      console.log('Seat layout API response:', response);
      
      // Handle different response formats
      if (response.seatLayout) {
        // If API returns pre-generated layout
        setSeatLayout(response.seatLayout);
      } else {
        // Generate layout from booked seats
        const layout = generateSeatLayoutFromBookedSeats(response);
        setSeatLayout(layout);
      }
      
      // Extract booked seats - handle both string array and object array
      let bookedSeatsList = [];
      if (Array.isArray(response.bookedSeats)) {
        bookedSeatsList = response.bookedSeats.map(seat => 
          typeof seat === 'string' ? seat : seat.seatNumber
        );
      } else if (response.bookedSeats && typeof response.bookedSeats === 'string') {
        try {
          // Try to parse JSON string
          bookedSeatsList = JSON.parse(response.bookedSeats);
        } catch (e) {
          console.error('Error parsing bookedSeats:', e);
        }
      }
      
      setBookedSeats(bookedSeatsList);
      setClassicPrice(response.classicPrice || 200);
      setPremiumPrice(response.premiumPrice || 350);
      
      // Also create a matrix for easier lookup
      createSeatMatrix();
      
    } catch (error) {
      console.error('Error fetching seat layout:', error);
      toast.error('Failed to load seat layout');
      // Create fallback layout
      const fallbackLayout = generateFallbackLayout();
      setSeatLayout(fallbackLayout);
    } finally {
      setLoading(false);
    }
  };

  const generateSeatLayoutFromBookedSeats = (response) => {
    const layout = [];
    const totalRows = 5;
    const seatsPerRow = 20;
    const bookedSeatsList = Array.isArray(response.bookedSeats) ? 
      response.bookedSeats.map(seat => typeof seat === 'string' ? seat : seat.seatNumber) : 
      [];

    console.log('Booked seats list:', bookedSeatsList);

    for (let row = 0; row < totalRows; row++) {
      const rowSeats = [];
      for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
        const seatNumber = `${String.fromCharCode(65 + row)}${seatNum}`;
        const isBooked = bookedSeatsList.includes(seatNumber);
        
        console.log(`Seat ${seatNumber}: isBooked = ${isBooked}`);

        const seatType = row < 2 ? 'PREMIUM' : 'CLASSIC';
        const price = seatType === 'PREMIUM' ? 
          (response.premiumPrice || 350) : 
          (response.classicPrice || 200);

        rowSeats.push({
          seatNumber,
          seatType,
          price,
          isAvailable: !isBooked,
          isSelected: false,
          rowIndex: row,
          seatIndex: seatNum - 1,
          isBooked: isBooked // Explicit flag
        });
      }
      layout.push(rowSeats);
    }
    
    return layout;
  };

  const generateFallbackLayout = () => {
    const layout = [];
    const totalRows = 5;
    const seatsPerRow = 20;

    for (let row = 0; row < totalRows; row++) {
      const rowSeats = [];
      for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
        const seatNumber = `${String.fromCharCode(65 + row)}${seatNum}`;
        const seatType = row < 2 ? 'PREMIUM' : 'CLASSIC';
        const price = seatType === 'PREMIUM' ? 350 : 200;

        rowSeats.push({
          seatNumber,
          seatType,
          price,
          isAvailable: true,
          isSelected: false,
          rowIndex: row,
          seatIndex: seatNum - 1,
          isBooked: false
        });
      }
      layout.push(rowSeats);
    }
    return layout;
  };

  const createSeatMatrix = () => {
    const matrix = {};
    seatLayout.forEach(row => {
      row.forEach(seat => {
        matrix[seat.seatNumber] = seat;
      });
    });
    setSeatMatrix(matrix);
    return matrix;
  };

  const handleSeatClick = (rowIndex, seatIndex) => {
    const seat = seatLayout[rowIndex][seatIndex];
    
    console.log('Clicked seat:', seat);
    
    // Check if seat is booked
    if (seat.isBooked || !seat.isAvailable) {
      toast.error(`Seat ${seat.seatNumber} is already booked and cannot be selected`);
      return;
    }

    // Check if seat is already selected
    const isAlreadySelected = selectedSeats.some(
      s => s.seatNumber === seat.seatNumber
    );

    if (isAlreadySelected) {
      // Remove seat from selection
      setSelectedSeats(prev => 
        prev.filter(s => s.seatNumber !== seat.seatNumber)
      );
      
      // Update layout
      const updatedLayout = [...seatLayout];
      updatedLayout[rowIndex][seatIndex].isSelected = false;
      setSeatLayout(updatedLayout);
    } else {
      // Check maximum seats limit
      if (selectedSeats.length >= 10) {
        toast.error('You can select maximum 10 seats');
        return;
      }

      // Add seat to selection
      const newSeat = {
        id: `${rowIndex}-${seatIndex}`,
        seatNumber: seat.seatNumber,
        seatType: seat.seatType,
        price: seat.price,
        row: rowIndex,
        column: seatIndex
      };

      setSelectedSeats(prev => [...prev, newSeat]);
      
      // Update layout
      const updatedLayout = [...seatLayout];
      updatedLayout[rowIndex][seatIndex].isSelected = true;
      setSeatLayout(updatedLayout);
    }
  };

  const handleConfirmSelection = () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }

    const seats = selectedSeats.map(seat => ({
      seatNumber: seat.seatNumber,
      seatType: seat.seatType,
      price: seat.price
    }));

    const subtotal = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
    const convenienceFee = selectedSeats.length * 30;
    const taxAmount = subtotal * 0.18;
    const finalAmount = subtotal + convenienceFee + taxAmount;

    onSeatsSelected({
      seats: selectedSeats.map(s => s.seatNumber),
      seatType,
      totalSeats: selectedSeats.length,
      totalAmount: finalAmount,
      convenienceFee,
      taxAmount,
      seatDetails: seats,
      subtotal
    });
  };

  const handleClearSelection = () => {
    setSelectedSeats([]);
    // Reset all seats to not selected (but keep booked status)
    const updatedLayout = seatLayout.map(row => 
      row.map(seat => ({ 
        ...seat, 
        isSelected: false 
      }))
    );
    setSeatLayout(updatedLayout);
  };

  const getSeatClassName = (seat) => {
    if (seat.isBooked) {
      return 'bg-gray-500 cursor-not-allowed opacity-70';
    }
    if (seat.isSelected) {
      return 'bg-red-600 scale-105 ring-2 ring-red-400 ring-offset-1';
    }
    if (seat.seatType === 'PREMIUM') {
      return 'bg-yellow-500 hover:bg-yellow-600 hover:scale-105';
    }
    return 'bg-blue-500 hover:bg-blue-600 hover:scale-105';
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mb-4"></div>
        <div className="text-gray-400">Loading seat layout...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white p-6 rounded-lg">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Select Your Seats</h2>
        
        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-sm mb-4">
          <div className="flex items-center">
            <div className="w-6 h-6 bg-blue-500 rounded mr-2 flex items-center justify-center">
              <FaChair className="text-white text-xs" />
            </div>
            <span>Available (Classic)</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 bg-yellow-500 rounded mr-2 flex items-center justify-center">
              <FaChair className="text-white text-xs" />
            </div>
            <span>Available (Premium)</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 bg-red-600 rounded mr-2 flex items-center justify-center">
              <FaChair className="text-white text-xs" />
            </div>
            <span>Selected</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 bg-gray-500 rounded mr-2 flex items-center justify-center">
              <FaUserSlash className="text-gray-300 text-xs" />
            </div>
            <span>Booked</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 bg-gray-700 rounded mr-2 flex items-center justify-center">
              <FaExclamationTriangle className="text-gray-400 text-xs" />
            </div>
            <span>Unavailable</span>
          </div>
        </div>
      </div>

      {/* Screen */}
      <div className="mb-8">
        <div className="relative">
          <div className="bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 h-4 rounded-lg mb-2 mx-auto" 
               style={{ width: '95%' }}>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-gray-300 font-bold text-sm">SCREEN</span>
            </div>
          </div>
          <div className="text-center text-gray-400 m-6 text-xs">All eyes this way please</div>
        </div>
      </div>

      {/* Seat Layout */}
      <div className="overflow-x-auto mb-6">
        <div className="inline-block min-w-full">
          {seatLayout.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center mb-2">
              {/* Row Label */}
              <div className="w-8 flex items-center justify-center text-gray-400 font-bold mr-3">
                {String.fromCharCode(65 + rowIndex)}
              </div>
              
              {/* Seats */}
              <div className="flex space-x-1">
                {row.map((seat, seatIndex) => (
                  <button
                    key={seatIndex}
                    onClick={() => handleSeatClick(rowIndex, seatIndex)}
                    disabled={seat.isBooked || !seat.isAvailable}
                    className={`
                      w-8 h-8 sm:w-10 sm:h-10 rounded flex items-center justify-center
                      transition-all duration-200 transform
                      ${getSeatClassName(seat)}
                      ${!seat.isAvailable && !seat.isBooked ? 'bg-gray-700 cursor-not-allowed opacity-50' : ''}
                    `}
                    title={`${seat.seatNumber} - ${seat.seatType} - ₹${seat.price}${seat.isBooked ? ' (Booked)' : seat.isSelected ? ' (Selected)' : ''}`}
                  >
                    <FaChair className="text-white text-xs sm:text-sm" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Debug Info (remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mb-4 p-3 bg-gray-800 rounded text-xs">
          <div className="font-semibold mb-1">Debug Info:</div>
          <div>Booked seats count: {bookedSeats.length}</div>
          <div>Selected seats: {selectedSeats.length}</div>
          <div>Sample booked seats: {bookedSeats.slice(0, 5).join(', ')}</div>
        </div>
      )}

      {/* Seat Type Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Select Seat Type</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setSeatType('CLASSIC')}
            className={`p-4 rounded-lg border-2 transition-all ${
              seatType === 'CLASSIC' 
                ? 'border-blue-500 bg-blue-500/20' 
                : 'border-gray-600 hover:border-gray-500 bg-gray-800'
            }`}
          >
            <div className="text-lg font-semibold">Classic</div>
            <div className="text-gray-300">₹{classicPrice}</div>
            <div className="text-sm text-blue-400 mt-1">Standard View</div>
          </button>
          <button
            onClick={() => setSeatType('PREMIUM')}
            className={`p-4 rounded-lg border-2 transition-all ${
              seatType === 'PREMIUM' 
                ? 'border-yellow-500 bg-yellow-500/20' 
                : 'border-gray-600 hover:border-gray-500 bg-gray-800'
            }`}
          >
            <div className="text-lg font-semibold">Premium</div>
            <div className="text-gray-300">₹{premiumPrice}</div>
            <div className="text-sm text-yellow-400 mt-1">Best View • Recliner</div>
          </button>
        </div>
      </div>

      {/* Selected Seats Summary */}
      {selectedSeats.length > 0 && (
        <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">
              Selected Seats ({selectedSeats.length})
            </h3>
            <button
              onClick={handleClearSelection}
              className="text-sm text-red-400 hover:text-red-300 flex items-center"
            >
              <FaTimes className="mr-1" /> Clear All
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedSeats.map((seat) => (
              <div 
                key={seat.id}
                className="px-3 py-2 bg-gradient-to-r from-red-600 to-red-700 rounded-lg flex items-center shadow-lg"
              >
                <span className="mr-2 font-bold">{seat.seatNumber}</span>
                <span className="text-xs text-gray-300 mr-2">({seat.seatType})</span>
                <button
                  onClick={() => handleSeatClick(seat.row, seat.column)}
                  className="text-sm hover:text-red-200 ml-1"
                >
                  <FaTimes />
                </button>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="bg-gray-900 p-3 rounded">
              <div className="text-gray-400">Ticket Price</div>
              <div className="font-semibold text-lg">
                ₹{selectedSeats.reduce((sum, seat) => sum + seat.price, 0).toFixed(2)}
              </div>
            </div>
            <div className="bg-gray-900 p-3 rounded">
              <div className="text-gray-400">Convenience Fee</div>
              <div className="font-semibold text-lg">₹{(selectedSeats.length * 30).toFixed(2)}</div>
            </div>
            <div className="bg-gray-900 p-3 rounded">
              <div className="text-gray-400">Tax (18%)</div>
              <div className="font-semibold text-lg">
                ₹{(selectedSeats.reduce((sum, seat) => sum + seat.price, 0) * 0.18).toFixed(2)}
              </div>
            </div>
            <div className="bg-gradient-to-r from-red-600 to-red-700 p-3 rounded">
              <div className="text-gray-200">Total Amount</div>
              <div className="font-bold text-xl text-white">
                ₹{(
                  selectedSeats.reduce((sum, seat) => sum + seat.price, 0) + 
                  (selectedSeats.length * 30) + 
                  (selectedSeats.reduce((sum, seat) => sum + seat.price, 0) * 0.18)
                ).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleClearSelection}
          disabled={selectedSeats.length === 0}
          className="py-3 px-6 border-2 border-gray-600 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-1"
        >
          Clear Selection
        </button>
        <button
          onClick={handleConfirmSelection}
          disabled={selectedSeats.length === 0}
          className="py-3 px-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 flex-1 flex items-center justify-center"
        >
          <FaCheck className="mr-2" />
          Confirm Selection ({selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'})
        </button>
      </div>

      {/* Important Notes */}
      <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-700 text-sm">
        <h4 className="font-semibold mb-2 flex items-center">
          <FaExclamationTriangle className="mr-2 text-yellow-400" />
          Important Information:
        </h4>
        <ul className="text-gray-400 space-y-1">
          <li className="flex items-start">
            <span className="text-red-400 mr-2">•</span>
            <span>Gray seats are already booked and cannot be selected</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-400 mr-2">•</span>
            <span>Blue seats are Classic seats (Rows C-E)</span>
          </li>
          <li className="flex items-start">
            <span className="text-yellow-400 mr-2">•</span>
            <span>Yellow seats are Premium seats (Rows A-B)</span>
          </li>
          <li className="flex items-start">
            <span className="text-green-400 mr-2">•</span>
            <span>Maximum 10 seats per booking</span>
          </li>
          <li className="flex items-start">
            <span className="text-purple-400 mr-2">•</span>
            <span>Convenience fee of ₹30 per ticket is applicable</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SeatSelection;