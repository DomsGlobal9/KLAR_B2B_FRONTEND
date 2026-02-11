import React from "react";
import { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaStar, FaCheckCircle, FaDownload, FaEnvelope, FaMapMarkerAlt, FaCalendarAlt } from 'react-icons/fa';
import Header from '../../components/Header';

const HotelBookingConfirmed = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const {
        name, address, starRating, rating, images, city,
        selectedRoom, searchParams, bookingDetails, traveler, totalAmount
    } = location.state || {};

    const [timeLeft, setTimeLeft] = useState(120); // 2 minutes

    // Auto-redirect to dashboard after 2 minutes
    useEffect(() => {
        if (timeLeft === 0) {
            navigate('/dashboard');
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, navigate]);

    if (!location.state) {
        return (
            <div className="min-h-screen bg-white flex flex-col">
                <Header />
                <div className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-gray-600 mb-4">No booking information found</p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="bg-[#1e1e6e] text-white px-6 py-2 rounded hover:bg-blue-900"
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const bookingId = useMemo(() => bookingDetails?.ConfirmationNumber || bookingDetails?.booking?.confirmationNumber || 'BK-' + Date.now().toString().slice(-8), [bookingDetails]);
    const supplierRef = useMemo(() => bookingDetails?.ReservationId || bookingDetails?.booking?.reservationId || 'SUP-' + Math.random().toString(36).substring(7).toUpperCase(), [bookingDetails]);

    // Derived prices
    const baseFare = selectedRoom?.price || 0;
    const taxesFees = Math.round(baseFare * 0.12);
    const gst = Math.round((totalAmount || 0) * 0.18);
    const totalPaid = totalAmount || (baseFare + taxesFees + gst);

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Success Banner */}
                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-6 mb-6 text-center border border-green-200">
                    <FaCheckCircle className="text-green-600 text-5xl mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
                    <p className="text-gray-600 text-sm mb-3">Your hotel reservation has been successfully completed</p>
                    <div className="flex justify-center flex-wrap gap-4 md:gap-6 text-sm mb-4">
                        <span className="text-gray-700">
                            <LuParentheses> setIsAddFundsOpen</LuParentheses>
                            <span className="font-semibold">Confirmation #:</span> {bookingId}
                        </span>
                        <span className="text-gray-700">
                            <span className="font-semibold">Supplier Ref:</span> {supplierRef}
                        </span>
                    </div>

                    <p className="text-xs text-blue-600 font-medium mb-4 animate-pulse">
                        Redirecting to dashboard in {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} mins
                    </p>

                    <div className="flex justify-center flex-wrap gap-3">
                        <button className="bg-[#2c3e91] text-white px-6 py-2.5 rounded flex items-center gap-2 hover:bg-[#1e1e6e] transition-colors text-sm font-semibold">
                            <FaDownload /> Download Voucher
                        </button>
                        <button className="bg-black text-white px-6 py-2.5 rounded flex items-center gap-2 hover:bg-gray-800 transition-colors text-sm font-semibold">
                            <FaDownload /> Download GST Invoice
                        </button>
                        <button className="bg-white text-gray-700 px-6 py-2.5 rounded flex items-center gap-2 border-2 border-gray-300 hover:border-gray-400 transition-colors text-sm font-semibold">
                            <FaEnvelope /> Email Confirmation
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Hotel Details */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4">Hotel Details</h2>
                            <div className="flex gap-4 mb-4">
                                <img
                                    src={images?.[0] || "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=120&q=80"}
                                    alt={name}
                                    className="w-24 h-24 rounded object-cover"
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-lg font-bold">{name}</h3>
                                        <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded font-semibold uppercase">Confirmed</span>
                                    </div>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[...Array(Math.min(starRating || rating || 3, 5))].map((_, i) => (
                                            <FaStar key={i} className="text-yellow-400 text-xs" />
                                        ))}
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600 mb-1">
                                        <FaMapMarkerAlt className="text-red-500 mr-1" />
                                        <span>{address}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                        <FaCalendarAlt className="text-gray-400 mr-1" />
                                        <span>{city}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="bg-gray-50 p-3 rounded">
                                    <div className="flex items-center gap-2 mb-1">
                                        <FaCalendarAlt className="text-gray-500 text-xs" />
                                        <span className="text-xs text-gray-500 uppercase font-bold tracking-tighter">Check-in</span>
                                    </div>
                                    <p className="font-bold text-sm">{formatDate(searchParams?.checkIn)}</p>
                                    <p className="text-xs text-gray-500">After 2:00 PM</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded">
                                    <div className="flex items-center gap-2 mb-1">
                                        <FaCalendarAlt className="text-gray-500 text-xs" />
                                        <span className="text-xs text-gray-500 uppercase font-bold tracking-tighter">Check-out</span>
                                    </div>
                                    <p className="font-bold text-sm">{formatDate(searchParams?.checkOut)}</p>
                                    <p className="text-xs text-gray-500">Before 11:00 AM</p>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <h4 className="font-bold text-sm mb-2 text-gray-400 uppercase tracking-wide">Room Details</h4>
                                <p className="text-base font-bold text-gray-900">{selectedRoom?.title}</p>
                                <p className="text-xs text-gray-600 mt-1">
                                    {selectedRoom?.boardName || 'Room Only'} • {selectedRoom?.adults || 2} Adults {selectedRoom?.children ? `, ${selectedRoom.children} Children` : ''}
                                </p>
                                {selectedRoom?.specialRequests && selectedRoom.specialRequests.length > 0 && (
                                    <div className="mt-3">
                                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Special Requests</p>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedRoom.specialRequests.map((req: any, i: number) => (
                                                <span key={i} className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100 font-medium">
                                                    {req.Code || req}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Payment Details */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4">Payment Summary</h2>
                            <div className="space-y-2 text-sm mb-4">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Base Room Rate</span>
                                    <span className="font-medium">INR {baseFare.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Administrative Fee</span>
                                    <span className="font-medium">INR {taxesFees.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-blue-600 font-medium">
                                    <span>Taxes (GST 18%)</span>
                                    <span>INR {gst.toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                                <span className="font-bold text-lg text-gray-800">Total Amount Paid</span>
                                <span className="font-black text-2xl text-blue-700 font-mono">INR {totalPaid.toLocaleString()}</span>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-[10px] text-gray-400 uppercase font-bold tracking-widest bg-gray-50 p-2 rounded justify-center border border-dashed border-gray-200">
                                <span>Paid via B2B Wallet Balance</span>
                            </div>
                        </div>

                        {/* Important Notes */}
                        <div className="bg-blue-50 rounded-lg p-5 border border-blue-100 shadow-inner">
                            <h2 className="font-bold text-[#1e1e6e] mb-3 text-sm uppercase tracking-wide">Standard Procedures</h2>
                            <ul className="space-y-2 text-xs text-gray-700">
                                <li className="flex gap-2"><span>•</span> <span>Please carry a valid government-issued ID (Passport/Aadhar) for check-in.</span></li>
                                <li className="flex gap-2"><span>•</span> <span>This confirmation voucher must be presented at the hotel reception.</span></li>
                                <li className="flex gap-2"><span>•</span> <span>Check-in and Check-out times are strictly as per hotel policy. Early check-in is subject to availability.</span></li>
                                <li className="flex gap-2"><span>•</span> <span>Incidental charges (minibar, laundry, room service) must be settled directly with the hotel.</span></li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Guest Information */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Guest Information</h2>
                            <div className="space-y-4 text-xs font-medium">
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Primary Guest</p>
                                    <p className="text-base font-bold text-gray-900">{traveler?.firstName} {traveler?.lastName}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Contact Email</p>
                                    <p className="text-blue-600 break-all">{traveler?.email}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Contact Number</p>
                                    <p className="text-gray-900">{traveler?.mobile}</p>
                                </div>
                            </div>
                        </div>

                        {/* Cancellation Policy */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Cancellation Policy</h2>
                            <div className="space-y-4 text-xs">
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500 mt-1 shrink-0"></div>
                                    <div>
                                        <p className="font-bold text-gray-900">Standard Refundable</p>
                                        <p className="text-gray-500 leading-relaxed">Cancellations made 48 hours prior to check-in are eligible for a full refund minus admin fees.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1 shrink-0"></div>
                                    <div>
                                        <p className="font-bold text-gray-900">No Show Policy</p>
                                        <p className="text-gray-500 leading-relaxed">No-shows or cancellations within 24 hours of check-in are non-refundable.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="mt-8 flex flex-wrap gap-4 justify-center">
                    <button
                        onClick={() => navigate('/my-bookings')}
                        className="bg-[#2c3e91] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#1e1e6e] transition-all shadow-md active:scale-95"
                    >
                        View My Bookings
                    </button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-white text-gray-700 px-8 py-3 rounded-lg font-bold border-2 border-gray-300 hover:border-gray-400 transition-all shadow-sm active:scale-95"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HotelBookingConfirmed;
