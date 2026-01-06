import React, { useState } from 'react';
import { 
  FaCreditCard, 
  FaCheckCircle, 
  FaTimesCircle,
  FaDollarSign,
  FaQrcode
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const PaymentGateway = ({ bookingId, amount, onPaymentSuccess }) => {
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  
  const paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: <FaCreditCard /> },
    { id: 'upi', name: 'UPI', icon: <FaQrcode /> },
    { id: 'wallet', name: 'Wallet', icon: <FaDollarSign /> }
  ];

  const handleDummyPayment = async () => {
    try {
      setProcessing(true);
      
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create dummy payment verification data
      const verificationData = {
        razorpayPaymentId: `pay_dummy_${Date.now()}`,
        razorpayOrderId: `order_dummy_${Date.now()}`,
        razorpaySignature: 'dummy_signature_123'
      };
      
      toast.success('Payment successful!');
      onPaymentSuccess(verificationData);
      
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleTestPayment = (status) => {
    if (status === 'success') {
      handleDummyPayment();
    } else {
      toast.error('Payment failed - Test mode');
      setProcessing(false);
    }
  };

  return (
    <div className="bg-gray-900 text-white rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Payment</h2>
        <div className="text-xl font-bold text-red-400">
          ₹{amount.toFixed(2)}
        </div>
      </div>

      {/* Test Mode Banner */}
      <div className="mb-6 p-4 bg-yellow-900/30 border border-yellow-800 rounded-lg">
        <div className="flex items-center">
          <FaCheckCircle className="text-yellow-400 mr-3" />
          <div>
            <div className="font-semibold">TEST MODE - DUMMY PAYMENT</div>
            <div className="text-sm text-yellow-300">
              No real money will be charged. Use for testing only.
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Select Payment Method</h3>
        <div className="grid grid-cols-3 gap-4">
          {paymentMethods.map(method => (
            <button
              key={method.id}
              onClick={() => setSelectedMethod(method.id)}
              className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center ${
                selectedMethod === method.id
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-gray-600 hover:border-gray-500'
              }`}
            >
              <div className="text-2xl mb-2">
                {method.icon}
              </div>
              <div className="font-semibold">{method.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Test Payment Buttons */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-4">Test Payment Results</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleTestPayment('success')}
            disabled={processing}
            className="py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold disabled:opacity-50"
          >
            Simulate Success
          </button>
          <button
            onClick={() => handleTestPayment('failure')}
            disabled={processing}
            className="py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold disabled:opacity-50"
          >
            Simulate Failure
          </button>
        </div>
      </div>

      {/* Quick Pay Button */}
      <button
        onClick={handleDummyPayment}
        disabled={processing}
        className="w-full py-4 bg-red-600 hover:bg-red-700 rounded-lg font-bold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {processing ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-3"></div>
            Processing Dummy Payment...
          </>
        ) : (
          <>
            <FaCheckCircle className="mr-3" />
            Pay with Dummy Gateway
          </>
        )}
      </button>

      {/* Payment Info */}
      <div className="mt-6 p-4 bg-gray-800 rounded-lg">
        <h4 className="font-semibold mb-2">Dummy Payment Information</h4>
        <ul className="text-sm text-gray-400 space-y-1">
          <li>• No real money will be charged or transferred</li>
          <li>• Booking will be confirmed immediately</li>
          <li>• Email confirmation will be sent</li>
          <li>• Use for testing and development only</li>
        </ul>
      </div>
    </div>
  );
};

export default PaymentGateway;