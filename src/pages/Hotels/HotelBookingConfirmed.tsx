import { useLocation, useNavigate } from 'react-router-dom';
import { FaStar, FaCheckCircle, FaDownload, FaEnvelope, FaMapMarkerAlt, FaCalendarAlt, FaPhone } from 'react-icons/fa';
import Header from '../../components/Header';

const HotelBookingConfirmed = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const bookingData = location.state || {};

    const bookingId = 'BK-2025-1247';
    const supplierRef = 'HB-8976545';

    // Calculate commission (10% of base fare)
    const baseFare = bookingData.baseFare || 9000;
    const markup = bookingData.markup || 1000;
    const taxesFees = bookingData.taxesFees || 2300;
    const gst = Math.round((baseFare + markup + taxesFees) * 0.18);
    const serviceCharge = 180;
    const totalPaid = baseFare + markup + taxesFees + gst + serviceCharge;

    const baseCommission = 800;
    const incentiveBonus = 50;
    const totalCommission = baseCommission + incentiveBonus;

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Success Banner */}
                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-6 mb-6 text-center border border-green-200">
                    <FaCheckCircle className="text-green-600 text-5xl mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
                    <p className="text-gray-600 text-sm mb-3">Your hotel reservation has been successfully completed</p>
                    <div className="flex justify-center gap-6 text-sm mb-4">
                        <span className="text-gray-700">
                            <span className="font-semibold">Booking ID:</span> {bookingId}
                        </span>
                        <span className="text-gray-700">
                            <span className="font-semibold">Supplier Reference:</span> {supplierRef}
                        </span>
                    </div>

                    <div className="flex justify-center gap-3">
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
                                    src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=120&q=80"
                                    alt="Savoy Inn Hotel"
                                    className="w-24 h-24 rounded object-cover"
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-lg font-bold">Savoy Inn Hotel</h3>
                                        <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded font-semibold">B2B Rating</span>
                                    </div>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[1, 2, 3].map(i => (
                                            <FaStar key={i} className="text-yellow-400 text-xs" />
                                        ))}
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600 mb-1">
                                        <FaMapMarkerAlt className="text-red-500 mr-1" />
                                        <span>Andheri East, Mumbai, Maharashtra</span>
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600">
                                        <FaPhone className="text-gray-400 mr-1" />
                                        <span>+91 22 5346 5678/962</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="bg-gray-50 p-3 rounded">
                                    <div className="flex items-center gap-2 mb-1">
                                        <FaCalendarAlt className="text-gray-500 text-xs" />
                                        <span className="text-xs text-gray-500">Check-in</span>
                                    </div>
                                    <p className="font-bold text-sm">December 15, 2025</p>
                                    <p className="text-xs text-gray-500">After 2:00 PM</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded">
                                    <div className="flex items-center gap-2 mb-1">
                                        <FaCalendarAlt className="text-gray-500 text-xs" />
                                        <span className="text-xs text-gray-500">Check-out</span>
                                    </div>
                                    <p className="font-bold text-sm">December 17, 2025</p>
                                    <p className="text-xs text-gray-500">Before 11:00 AM</p>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <h4 className="font-semibold text-sm mb-2">Room Details</h4>
                                <p className="text-sm font-semibold text-gray-900">Deluxe Room - King Bed</p>
                                <p className="text-xs text-gray-600 mt-1">
                                    3 Nights • 1-2 guests • ₹2 supp • Breakfast Included
                                </p>
                            </div>
                        </div>

                        {/* Payment Details */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4">Payment Details</h2>
                            <div className="space-y-2 text-sm mb-4">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Room charges (3 nights)</span>
                                    <span>₹{baseFare.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-green-600">
                                    <span>Markup</span>
                                    <span>+₹{markup.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Taxes & Fees</span>
                                    <span>+₹{taxesFees.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">GST (18%)</span>
                                    <span>₹{gst.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Service charge</span>
                                    <span>₹{serviceCharge}</span>
                                </div>
                            </div>
                            <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                                <span className="font-bold text-lg">Total Paid</span>
                                <span className="font-bold text-2xl">₹{totalPaid.toLocaleString()}</span>
                            </div>
                            <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                                <span className="bg-blue-100 p-1.5 rounded">💳</span>
                                <span>Paid via Wallet</span>
                            </div>
                        </div>

                        {/* Supplier Information */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4">Supplier Information</h2>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Supplier</span>
                                    <span className="font-semibold">HotelBeds</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Supplier Reference</span>
                                    <span className="font-semibold">{supplierRef}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Rate Type</span>
                                    <span></span>
                                </div>
                            </div>
                            <div className="mt-3">
                                <span className="bg-purple-100 text-purple-700 text-xs px-3 py-1 rounded-full font-semibold">
                                    Corporate Negotiated
                                </span>
                            </div>
                        </div>

                        {/* Important Notes */}
                        <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                            <h2 className="font-bold text-gray-900 mb-3 text-sm">Important Notes for Corporate Travelers</h2>
                            <ul className="space-y-2 text-xs text-gray-700">
                                <li>• Please carry a valid government-issued ID for check-in</li>
                                <li>• Hotel voucher must be presented at the front desk</li>
                                <li>• Early check-in is subject to availability</li>
                                <li>• Additional charges (minibar, room service) will be billed separately</li>
                                <li>• For any changes, please contact your travel coordinator</li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Guest Information */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4 text-sm">Guest Information</h2>
                            <div className="space-y-3 text-xs">
                                <div>
                                    <p className="text-gray-500 mb-1">Primary Guest</p>
                                    <p className="font-semibold">Mr. John Smith</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Email</p>
                                    <p className="text-blue-600">john.smith@company.com</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Phone</p>
                                    <p>+91 9876543210</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Employee ID</p>
                                    <p className="font-semibold">EMP001</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Department</p>
                                    <p>Sales</p>
                                </div>
                            </div>
                        </div>

                        {/* Commission Earned */}
                        <div className="bg-gradient-to-br from-green-400 to-green-500 rounded-lg shadow-lg p-5 text-white">
                            <h2 className="font-bold mb-2 text-sm">Commission Earned</h2>
                            <div className="text-center mb-4">
                                <p className="text-xs opacity-90 mb-1">Your Commission</p>
                                <p className="text-4xl font-bold">₹{totalCommission}</p>
                                <p className="text-xs opacity-90 mt-1">110% commission rate</p>
                            </div>
                            <div className="space-y-2 text-xs bg-white/20 rounded p-3">
                                <div className="flex justify-between">
                                    <span>Base commission</span>
                                    <span>₹{baseCommission}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Incentive Bonus</span>
                                    <span>₹{incentiveBonus}</span>
                                </div>
                            </div>
                        </div>

                        {/* Cancellation Policy */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h2 className="font-bold text-gray-900 mb-4 text-sm">Cancellation Policy</h2>
                            <div className="space-y-3 text-xs">
                                <div className="flex items-start gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500 mt-1"></span>
                                    <div>
                                        <p className="font-semibold">Free cancellation until Dec 14, 2025</p>
                                        <p className="text-gray-500">Full refund available</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="w-2 h-2 rounded-full bg-orange-500 mt-1"></span>
                                    <div>
                                        <p className="font-semibold">50% charge if cancelled within 24 hours</p>
                                        <p className="text-gray-500">Partial refund</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="w-2 h-2 rounded-full bg-red-500 mt-1"></span>
                                    <div>
                                        <p className="font-semibold">No refund for no-shows</p>
                                        <p className="text-gray-500">Full amount charged</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="mt-6 flex flex-wrap gap-3 justify-center">
                    <button
                        onClick={() => navigate('/bookings')}
                        className="bg-[#2c3e91] text-white px-8 py-3 rounded font-semibold hover:bg-[#1e1e6e] transition-colors"
                    >
                        View All Bookings
                    </button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-white text-gray-700 px-8 py-3 rounded font-semibold border-2 border-gray-300 hover:border-gray-400 transition-colors"
                    >
                        Book Flight
                    </button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-white text-gray-700 px-8 py-3 rounded font-semibold border-2 border-gray-300 hover:border-gray-400 transition-colors"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HotelBookingConfirmed;
