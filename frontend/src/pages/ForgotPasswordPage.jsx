import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEnvelope, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const navigate = useNavigate();
    
    const { register, handleSubmit, formState: { errors } } = useForm();

    const onSubmit = async (data) => {
        try {
            setLoading(true);
            setUserEmail(data.email);
            
            // Send OTP to email
            await authAPI.forgotPassword({ email: data.email });
            
            setEmailSent(true);
            toast.success('Verification code sent to your email');
            
        } catch (error) {
            console.error('Forgot password error:', error);
            toast.error(error.message || 'Failed to send verification code');
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        try {
            await authAPI.forgotPassword({ email: userEmail });
            toast.success('New verification code sent');
        } catch (error) {
            toast.error('Failed to resend code');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-gray-800 p-8 rounded-xl shadow-2xl">
                {/* Back Button */}
                <div className="flex items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center text-gray-400 hover:text-white transition-colors mb-2"
                    >
                        <FaArrowLeft className="mr-2" />
                        Back
                    </button>
                </div>

                {/* Header */}
                <div>
                    <h2 className="mt-2 text-center text-3xl font-extrabold text-white">
                        Reset Password
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-400">
                        {emailSent 
                            ? `Enter verification code sent to ${userEmail}`
                            : 'Enter your email to receive verification code'
                        }
                    </p>
                </div>

                {/* Verification Code Form (Shown after email sent) */}
                {emailSent ? (
                    <div className="space-y-6">
                        <div className="text-center">
                            <FaCheckCircle className="text-4xl text-green-400 mx-auto mb-4" />
                            <p className="text-gray-300">
                                We sent a 6-digit verification code to:<br />
                                <span className="font-semibold">{userEmail}</span>
                            </p>
                        </div>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const code = e.target.verificationCode.value;
                            if (code.length === 6) {
                                // Navigate to reset password page with email and code
                                navigate(`/reset-password?email=${encodeURIComponent(userEmail)}&code=${code}`);
                            } else {
                                toast.error('Please enter 6-digit code');
                            }
                        }}>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Verification Code
                                </label>
                                <input
                                    name="verificationCode"
                                    type="text"
                                    maxLength="6"
                                    pattern="[0-9]{6}"
                                    required
                                    className="block w-full px-4 py-3 border border-gray-600 rounded-lg bg-gray-700 text-white text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-red-500"
                                    placeholder="123456"
                                />
                                <p className="text-sm text-gray-400 mt-2 text-center">
                                    Enter the 6-digit code from your email
                                </p>
                            </div>

                            <div className="space-y-4 mt-6">
                                <button
                                    type="submit"
                                    className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                                >
                                    Verify & Reset Password
                                </button>

                                <button
                                    type="button"
                                    onClick={handleResendCode}
                                    className="w-full py-3 border border-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    Resend Code
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setEmailSent(false)}
                                    className="w-full py-3 text-gray-400 hover:text-white"
                                >
                                    Use different email
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    /* Email Input Form */
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaEnvelope className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    {...register('email', {
                                        required: 'Email is required',
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: 'Invalid email address'
                                        }
                                    })}
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                    placeholder="you@example.com"
                                />
                            </div>
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                            )}
                        </div>

                        <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4">
                            <p className="text-sm text-blue-300">
                                <span className="font-semibold">Note:</span> A 6-digit verification code will be sent to your email.
                                The code expires in 10 minutes.
                            </p>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Sending Code...' : 'Send Verification Code'}
                            </button>
                        </div>

                        <div className="text-center">
                            <Link 
                                to="/login" 
                                className="font-medium text-red-500 hover:text-red-400"
                            >
                                Remember your password? Sign in
                            </Link>
                        </div>
                    </form>
                )}

                {/* Support Info */}
                <div className="mt-6 pt-6 border-t border-gray-700">
                    <p className="text-center text-sm text-gray-400">
                        Didn't receive email? Check spam folder or contact{' '}
                        <a href="mailto:support@showtime.com" className="text-red-400 hover:text-red-300">
                            support@showtime.com
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;