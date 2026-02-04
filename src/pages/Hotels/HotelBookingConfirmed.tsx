import { useLocation } from 'react-router-dom';
import { FaStar, FaCheckCircle, FaDownload, FaEnvelope, FaCalendarAlt, FaShareAlt, FaMapMarkerAlt, FaWifi, FaParking, FaUtensils, FaPhone } from 'react-icons/fa';
import Header from '../../components/Header';

const HotelBookingConfirmed = () => {
    const location = useLocation();
    const _ = location.state || {}; // Booking data available but not used in this demo

    const bookingId = 'WP1016312';

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                        <FaCheckCircle className="text-green-500 text-5xl" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
                    <p className="text-gray-600">Your booking has been confirmed. Booking ID: <span className="font-bold text-blue-600">{bookingId}</span></p>

                    <div className="flex justify-center gap-4 mt-4">
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-semibold text-sm transition-colors">
                            <FaDownload /> Download Ticket
                        </button>
                        <button className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg flex items-center gap-2 font-semibold text-sm transition-colors">
                            <FaShareAlt /> Share
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Hotel Booking Summary Card - Blue Gradient */}
                        <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-xl p-6 shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
                                    E-TICKET
                                </div>
                            </div>

                            <h2 className="text-2xl font-bold mb-2">Marina Bay Sands Hotel</h2>
                            <div className="flex items-center gap-1 mb-6">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <FaStar key={i} className="text-yellow-400 text-sm" />
                                ))}
                                <span className="text-sm ml-2 text-white/90">5 Star Hotel</span>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <p className="text-blue-200 text-xs mb-1">CHECK-IN</p>
                                    <p className="font-bold text-lg">January 20, 2026</p>
                                    <p className="text-sm text-blue-100">After 3:05 PM</p>
                                </div>
                                <div>
                                    <p className="text-blue-200 text-xs mb-1">CHECK-OUT</p>
                                    <p className="font-bold text-lg">January 22, 2026</p>
                                    <p className="text-sm text-blue-100">Before 11:00 AM</p>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-white/20">
                                <div className="flex justify-between items-center">
                                    <div className="text-sm text-blue-100">Total Stay Duration</div>
                                    <div className="text-2xl font-bold">3 Nights</div>
                                </div>
                            </div>
                        </div>

                        {/* Hotel Location */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <FaMapMarkerAlt className="text-red-500" />
                                Hotel Location
                            </h3>
                            <p className="text-gray-700 text-sm">
                                10 Bayfront Avenue, Marina Bay, Singapore 718956
                            </p>
                        </div>

                        {/* Room Details */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4">Room Details</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Room Type</span>
                                    <span className="font-semibold text-gray-900">Deluxe Room with City View</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Number of Rooms</span>
                                    <span className="font-semibold text-gray-900">1 Room</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Guests</span>
                                    <span className="font-semibold text-gray-900">2 Adults, 1 Child</span>
                                </div>
                            </div>
                        </div>

                        {/* Amenities Included */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4">Amenities Included</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                        <FaWifi className="text-green-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Free WiFi</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                        <FaParking className="text-green-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Free Parking</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                        <FaUtensils className="text-green-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Breakfast Included</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                        <span className="text-green-600 font-bold">🍽️</span>
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Restaurant</span>
                                </div>
                            </div>
                        </div>

                        {/* Guest Details */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4">Guest Details</h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">PRIMARY GUEST</p>
                                    <p className="font-semibold text-gray-900">John Anderson</p>
                                    <p className="text-sm text-gray-600">john.anderson@gmail.com</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">GUEST 2</p>
                                    <p className="font-semibold text-gray-900">Sarah Anderson</p>
                                    <p className="text-sm text-gray-600">FEMALE, 28 Years</p>
                                </div>
                            </div>
                        </div>

                        {/* Important Information */}
                        <div className="bg-orange-50 border-l-4 border-orange-400 rounded-lg p-5">
                            <h3 className="font-bold text-orange-900 mb-3 flex items-center gap-2">
                                <span className="text-xl">⚠️</span>
                                Important Information
                            </h3>
                            <ul className="space-y-2 text-sm text-orange-900">
                                <li>• Valid government-issued photo ID is required at check-in</li>
                                <li>• Credit card pre-authorization may be required for incidentals</li>
                                <li>• Early check-in/late check-out subject to availability and may incur additional charges</li>
                                <li>• Pets are not allowed on the property</li>
                            </ul>
                        </div>

                        {/* Payment Summary */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4">Payment Summary</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Room Price (2 nights)</span>
                                    <span className="font-semibold">₹15,444</span>
                                </div>
                                <div className="flex justify-between text-sm text-green-600">
                                    <span>Coupon Discount</span>
                                    <span className="font-semibold">-₹2,149</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Taxes & Fees</span>
                                    <span className="font-semibold">Included</span>
                                </div>
                                <div className="border-t border-gray-200 pt-3 mt-3">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-lg text-gray-900">Total Amount Paid</span>
                                        <span className="font-bold text-2xl text-gray-900">₹47,250</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 text-right">Credit Card •••• 3545</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Quick Actions */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 sticky top-6">
                            <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <FaDownload className="text-blue-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-semibold text-sm text-gray-900">Download Voucher</p>
                                        <p className="text-xs text-gray-500">Get PDF copy</p>
                                    </div>
                                </button>

                                <button className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <FaEnvelope className="text-green-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-semibold text-sm text-gray-900">Email Voucher</p>
                                        <p className="text-xs text-gray-500">Send to inbox</p>
                                    </div>
                                </button>

                                <button className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <FaCalendarAlt className="text-purple-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-semibold text-sm text-gray-900">Add to Calendar</p>
                                        <p className="text-xs text-gray-500">Set reminder</p>
                                    </div>
                                </button>

                                <button className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <FaShareAlt className="text-orange-600" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-semibold text-sm text-gray-900">Share Booking</p>
                                        <p className="text-xs text-gray-500">Send to others</p>
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Hotel Contact */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4">Need Help?</h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <FaPhone className="text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500">Call Hotel</p>
                                        <p className="font-semibold text-sm text-gray-900">+65 6688 8888</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaPhone className="text-green-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500">Call Support</p>
                                        <p className="font-semibold text-sm text-gray-900">24/7 Support</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Enhance Your Stay */}
                        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-5 border border-purple-200">
                            <h3 className="font-bold text-gray-900 mb-3">Enhance Your Stay</h3>
                            <p className="text-sm text-gray-600 mb-4">Make your trip more memorable!</p>

                            <div className="space-y-3">
                                <div className="bg-white rounded-lg p-3 shadow-sm">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-sm text-gray-900">Airport Transfer</p>
                                            <p className="text-xs text-gray-500">Private car service</p>
                                        </div>
                                        <span className="font-bold text-blue-600">₹5,400</span>
                                    </div>
                                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded transition-colors">
                                        Add
                                    </button>
                                </div>

                                <div className="bg-white rounded-lg p-3 shadow-sm">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-sm text-gray-900">Dinner</p>
                                            <p className="text-xs text-gray-500">Fine dining experience</p>
                                        </div>
                                        <span className="font-bold text-blue-600">₹8,000</span>
                                    </div>
                                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded transition-colors">
                                        Add
                                    </button>
                                </div>

                                <div className="bg-white rounded-lg p-3 shadow-sm">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-sm text-gray-900">Spa Package</p>
                                            <p className="text-xs text-gray-500">Relax and rejuvenate</p>
                                        </div>
                                        <span className="font-bold text-blue-600">₹6,000</span>
                                    </div>
                                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded transition-colors">
                                        Add
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Flexible Cancellation Notice */}
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-5">
                    <div className="flex items-start gap-3">
                        <div className="text-blue-600 text-2xl">ℹ️</div>
                        <div>
                            <h4 className="font-bold text-blue-900 mb-2">Flexible Cancellation</h4>
                            <p className="text-sm text-blue-800">
                                Free cancellation available up to 48 hours before check-in. After that, cancellation charges may apply as per the hotel's policy. Check your booking details for more information.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelBookingConfirmed;
