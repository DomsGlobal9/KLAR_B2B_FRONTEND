import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar, FaChevronDown, FaChevronUp, FaEdit } from 'react-icons/fa';
import Header from '../../components/Header';

interface Guest {
    id: string;
    name: string;
    isPrimary: boolean;
    gender?: string;
    age?: number;
}

const HotelReviewBooking = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const hotelData = location.state || {};

    const [timeLeft, setTimeLeft] = useState(14 * 60 + 46); // 14:46 in seconds
    const [cancelPolicyOpen, setCancelPolicyOpen] = useState(false);
    const [guests, setGuests] = useState<Guest[]>([
        { id: '1', name: 'John Anderson', isPrimary: true },
        { id: '2', name: 'Sarah Anderson, FEMALE, 28 Years', isPrimary: false, gender: 'FEMALE', age: 28 }
    ]);
    const [countryCode, setCountryCode] = useState('+91');
    const [mobile, setMobile] = useState('7702380646');
    const [email, setEmail] = useState('john.anderson@gmail.com');
    const [hasGST, setHasGST] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [couponCode, setCouponCode] = useState('');

    // Timer countdown
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handlePayNow = () => {
        if (!agreed) {
            alert('Please agree to the terms and conditions');
            return;
        }
        // Navigate to payment or booking confirmed
        navigate('/hotels/booking-confirmed', { state: { ...hotelData, guests, mobile, email } });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            {/* Blue Header Bar with Timer */}
            <div className="bg-[#2c3e91] text-white py-4 px-6 flex justify-between items-center">
                <h1 className="text-lg font-bold">Review Booking</h1>
                <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-bold">Time Left: {formatTime(timeLeft)}</span>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Hotel Summary Card */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <div className="flex gap-4">
                                <img
                                    src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=200&q=80"
                                    alt="Marina Bay Sands"
                                    className="w-32 h-32 rounded-lg object-cover"
                                />
                                <div className="flex-1">
                                    <h2 className="text-xl font-bold text-gray-900 mb-1">Marina Bay Sands</h2>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[1, 2, 3, 4, 5].map(i => (
                                            <FaStar key={i} className="text-yellow-400 text-xs" />
                                        ))}
                                        <span className="text-xs text-gray-600 ml-1">5 Star Hotel</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-y-2 text-sm mt-3">
                                        <div>
                                            <p className="text-gray-500 text-xs">Guests</p>
                                            <p className="font-semibold text-gray-800">👥 2 Adults, 1 Child</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs">Rooms</p>
                                            <p className="font-semibold text-gray-800">🛏️ 1 Room</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-gray-500 text-xs mb-1">Duration</p>
                                            <p className="font-semibold text-gray-800">📅 Thu, Jan 15, 2026 - Sat, Jan 17, 2026</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Cancellation Policy */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <button
                                onClick={() => setCancelPolicyOpen(!cancelPolicyOpen)}
                                className="w-full px-5 py-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
                            >
                                <h3 className="font-bold text-gray-900">Cancellation Policy</h3>
                                {cancelPolicyOpen ? <FaChevronUp /> : <FaChevronDown />}
                            </button>
                            {cancelPolicyOpen && (
                                <div className="px-5 pb-4 text-sm text-gray-600 border-t border-gray-100 pt-4">
                                    <p>Non-refundable booking. Cancellation charges will apply as per hotel policy.</p>
                                </div>
                            )}
                        </div>

                        {/* Guest Details */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-1">Add Guest Details</h3>
                            <p className="text-sm text-gray-500 mb-4">Please make sure you add the details as per your ID Proof</p>

                            <div className="space-y-4">
                                {guests.map((guest, index) => (
                                    <div key={guest.id} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                                    </svg>
                                                    <span className="font-semibold text-gray-700">
                                                        {guest.isPrimary ? 'Primary Guest' : `Guest ${index + 1}`}
                                                    </span>
                                                </div>
                                                <p className="text-gray-800 font-medium">{guest.name}</p>
                                            </div>
                                            <button className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm">
                                                <FaEdit size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <button className="text-blue-600 font-semibold text-sm flex items-center gap-2 hover:text-blue-700">
                                    <span className="text-xl">+</span> ADD NEW GUEST
                                </button>
                            </div>
                        </div>

                        {/* Booking Details */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-4">Booking details will be sent to</h3>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-600 mb-2">Country Code</label>
                                    <select
                                        value={countryCode}
                                        onChange={(e) => setCountryCode(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="+91">🇮🇳 +91</option>
                                        <option value="+1">🇺🇸 +1</option>
                                        <option value="+44">🇬🇧 +44</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-600 mb-2">Mobile Number</label>
                                    <input
                                        type="tel"
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-600 mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={hasGST}
                                        onChange={(e) => setHasGST(e.target.checked)}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm text-gray-700">I have a GST Number (Optional)</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Fare Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 sticky top-6">
                            <h3 className="font-bold text-gray-900 mb-4">Fare Summary</h3>

                            <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Room Price (2 nights)</span>
                                    <span className="font-semibold">₹15,444</span>
                                </div>
                                <div className="flex justify-between text-sm text-green-600">
                                    <span>Coupon Discount</span>
                                    <span className="font-semibold">₹2,149</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center mb-5 pb-5 border-b border-gray-200">
                                <span className="font-bold text-gray-900">Total price for 2 Adults, 1 Child</span>
                                <span className="text-2xl font-bold text-gray-900">₹13,295</span>
                            </div>

                            <div className="mb-4">
                                <label className="flex items-start gap-2 cursor-pointer text-xs text-gray-600">
                                    <input
                                        type="checkbox"
                                        checked={agreed}
                                        onChange={(e) => setAgreed(e.target.checked)}
                                        className="mt-0.5"
                                    />
                                    <span>
                                        By proceeding, I agree to Klar's{' '}
                                        <a href="#" className="text-blue-600 underline">User Agreement</a> and{' '}
                                        <a href="#" className="text-blue-600 underline">Privacy Policy</a>
                                    </span>
                                </label>
                            </div>

                            <button
                                onClick={handlePayNow}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg mb-5 transition-colors"
                            >
                                PAY NOW
                            </button>

                            {/* Coupons Section */}
                            <div className="pt-4 border-t border-gray-200">
                                <h4 className="font-semibold text-gray-900 mb-3">Coupons & Offers</h4>

                                <div className="flex gap-2 mb-3">
                                    <input
                                        type="text"
                                        placeholder="ENTER COUPON CODE"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                        className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button className="text-blue-600 font-semibold text-sm hover:text-blue-700 px-3">
                                        Enter Code
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    <div className="border border-gray-200 rounded p-3">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 bg-red-100 rounded flex items-center justify-center">
                                                    <span className="text-red-600 font-bold text-xs">🎫</span>
                                                </div>
                                                <span className="font-semibold text-sm">LADSSPECIAL</span>
                                            </div>
                                            <span className="text-green-600 font-semibold text-sm">₹2,149</span>
                                        </div>
                                        <p className="text-xs text-green-600 font-medium">Applied</p>
                                    </div>

                                    <div className="border border-gray-200 rounded p-3">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 bg-red-100 rounded flex items-center justify-center">
                                                    <span className="text-red-600 font-bold text-xs">🎫</span>
                                                </div>
                                                <span className="font-semibold text-sm">MMTHS(B2CM)</span>
                                            </div>
                                            <span className="text-gray-700 font-semibold text-sm">₹2,000</span>
                                        </div>
                                        <p className="text-xs text-gray-500">Apply</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelReviewBooking;
