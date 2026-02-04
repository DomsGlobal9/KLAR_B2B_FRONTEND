import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar, FaChevronDown, FaChevronUp, FaMapMarkerAlt, FaParking, FaWifi, FaClock } from 'react-icons/fa';
import Header from '../../components/Header';

const HotelReviewBooking = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const hotelData = location.state || {};

    const [timeLeft, setTimeLeft] = useState(14 * 60 + 46);
    const [instructionOpen, setInstructionOpen] = useState(false);
    const [bookingPolicyOpen, setBookingPolicyOpen] = useState(false);
    const [showTravelerForm, setShowTravelerForm] = useState(false);
    const [showGSTForm, setShowGSTForm] = useState(false);

    // Price fields
    const [baseFare, setBaseFare] = useState(2095);
    const [taxesFees, setTaxesFees] = useState(485);
    const [markup, setMarkup] = useState(0);
    const [commission, setCommission] = useState(0);
    const [commissionTDS, setCommissionTDS] = useState(0);
    const [additionalMarkup, setAdditionalMarkup] = useState(0);
    const [additionalDiscount, setAdditionalDiscount] = useState(0);
    const [markupActive, setMarkupActive] = useState(true);

    // Traveler details
    const [title, setTitle] = useState('Mr.');
    const [firstName, setFirstName] = useState('Quaaddol Haqghooj');
    const [lastName, setLastName] = useState('');
    const [nationality, setNationality] = useState('');
    const [email, setEmail] = useState('alqazaqu@gmail.com');
    const [countryCode, setCountryCode] = useState('+91');
    const [mobile, setMobile] = useState('966988800');

    const [selectedPayment, setSelectedPayment] = useState('');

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

    const totalAmount = baseFare + taxesFees + markup + (markupActive ? additionalMarkup : -additionalDiscount) - commission - commissionTDS;

    const handleContinueBooking = () => {
        navigate('/hotels/booking-confirmed', {
            state: {
                ...hotelData,
                baseFare,
                markup: markup + (markupActive ? additionalMarkup : -additionalDiscount),
                taxesFees,
                totalAmount,
                commission,
                firstName,
                email,
                mobile
            }
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            {/* Blue Header Bar */}
            <div className="bg-[#2c3e91] text-white py-3 px-6 flex justify-between items-center">
                <h1 className="text-base font-semibold">Review your booking</h1>
                <div className="flex items-center gap-2">
                    <FaClock className="text-sm" />
                    <span className="text-sm font-semibold">Time Left : {formatTime(timeLeft)}</span>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="bg-white border-b border-gray-200 py-2 px-6">
                <div className="max-w-7xl mx-auto flex items-center text-xs text-blue-600">
                    <span className="cursor-pointer hover:underline" onClick={() => navigate('/dashboard')}>Home</span>
                    <span className="mx-2 text-gray-400">›</span>
                    <span className="cursor-pointer hover:underline" onClick={() => navigate('/hotels/search')}>Hotels in Muscat</span>
                    <span className="mx-2 text-gray-400">›</span>
                    <span className="text-gray-600">Review Your Booking</span>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-4">
                        {/* Hotel Summary Card */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <div className="flex gap-4">
                                <img
                                    src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=150&q=80"
                                    alt="Savoy Inn Hotel"
                                    className="w-24 h-24 rounded object-cover"
                                />
                                <div className="flex-1">
                                    <h2 className="text-lg font-bold text-gray-900 mb-1">Savoy Inn Hotel</h2>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[1, 2, 3].map(i => (
                                            <FaStar key={i} className="text-yellow-400 text-xs" />
                                        ))}
                                    </div>
                                    <div className="flex items-center text-xs text-gray-600 mb-2">
                                        <FaMapMarkerAlt className="text-red-500 mr-1" />
                                        <span>126 An Noor Street, Muscat, Oman Muscat, Oman - 101222</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="bg-blue-50 p-3 rounded">
                                    <p className="text-xs text-gray-500 mb-1">CHECK - IN</p>
                                    <p className="font-semibold text-sm">01 - Dec - 2025</p>
                                    <p className="text-xs text-gray-500">After 2:00 PM</p>
                                </div>
                                <div className="bg-blue-50 p-3 rounded">
                                    <p className="text-xs text-gray-500 mb-1">CHECK - OUT</p>
                                    <p className="font-semibold text-sm">01 - Dec - 2025</p>
                                    <p className="text-xs text-gray-500">Before 11:00 AM</p>
                                </div>
                            </div>

                            <div className="mt-4 flex justify-between items-center">
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">1x Twin Room</p>
                                    <div className="flex gap-3 mt-2">
                                        <span className="text-xs px-2 py-1 bg-gray-100 rounded flex items-center gap-1">
                                            <FaParking size={10} /> Parking
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-gray-100 rounded">Express check-in</span>
                                        <span className="text-xs px-2 py-1 bg-gray-100 rounded flex items-center gap-1">
                                            <FaWifi size={10} /> Free WiFi
                                        </span>
                                        <span className="text-xs px-2 py-1 bg-gray-100 rounded">Room Only</span>
                                    </div>
                                    <p className="text-xs text-red-500 font-semibold mt-2">✕ Non-Refundable</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500">Primary Room</p>
                                    <p className="font-bold text-sm">2 Adults 1 Room</p>
                                    <button className="text-blue-600 text-xs hover:underline mt-1">View more details</button>
                                </div>
                            </div>
                        </div>

                        {/* Instruction Information */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <button
                                onClick={() => setInstructionOpen(!instructionOpen)}
                                className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50"
                            >
                                <h3 className="font-semibold text-gray-900 text-sm">Instruction Information</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-blue-600 text-xs">View more</span>
                                    {instructionOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                                </div>
                            </button>
                            {instructionOpen && (
                                <div className="px-5 pb-4 text-xs text-gray-600">
                                    <p>Check-in instructions and hotel policies will be displayed here.</p>
                                </div>
                            )}
                        </div>

                        {/* Booking Policy */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <button
                                onClick={() => setBookingPolicyOpen(!bookingPolicyOpen)}
                                className="w-full px-5 py-3 flex justify-between items-center hover:bg-gray-50"
                            >
                                <h3 className="font-semibold text-gray-900 text-sm">Booking Policy</h3>
                                {bookingPolicyOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                            </button>
                            {bookingPolicyOpen && (
                                <div className="px-5 pb-4 text-xs text-gray-600 space-y-2">
                                    <p>• Cancellation charges may apply</p>
                                    <p>• Check-in time: After 2:00 PM</p>
                                    <p>• Check-out time: Before 11:00 AM</p>
                                </div>
                            )}
                        </div>

                        {/* Traveller Details */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-5 py-3 flex justify-between items-center border-b border-gray-200">
                                <h3 className="font-semibold text-gray-900 text-sm">Traveller Details</h3>
                                <button
                                    onClick={() => setShowTravelerForm(!showTravelerForm)}
                                    className="text-blue-600 text-xs font-semibold hover:underline"
                                >
                                    Modify
                                </button>
                            </div>
                            <div className="p-5">
                                {!showTravelerForm ? (
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <input type="checkbox" checked readOnly className="w-4 h-4" />
                                            <span className="text-sm font-semibold">Adult</span>
                                        </div>
                                        <p className="text-sm text-gray-700 ml-6">{firstName}</p>
                                    </div>
                                ) : (
                                    <div className="bg-[#2c3e91] text-white p-4 rounded">
                                        <h4 className="font-semibold mb-4 text-sm">Guest Details</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            <div>
                                                <label className="text-xs block mb-1">Title</label>
                                                <select
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                                >
                                                    <option>Mr.</option>
                                                    <option>Mrs.</option>
                                                    <option>Ms.</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs block mb-1">First & Middle Name</label>
                                                <input
                                                    type="text"
                                                    value={firstName}
                                                    onChange={(e) => setFirstName(e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs block mb-1">Last Name</label>
                                                <input
                                                    type="text"
                                                    value={lastName}
                                                    onChange={(e) => setLastName(e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <label className="text-xs block mb-1">Nationality</label>
                                            <input
                                                type="text"
                                                value={nationality}
                                                onChange={(e) => setNationality(e.target.value)}
                                                className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                            />
                                        </div>
                                        <div className="grid grid-cols-3 gap-3 mt-3">
                                            <div>
                                                <label className="text-xs block mb-1">E-mail</label>
                                                <input
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs block mb-1">Country Code</label>
                                                <input
                                                    type="text"
                                                    value={countryCode}
                                                    onChange={(e) => setCountryCode(e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs block mb-1">Mobile number</label>
                                                <input
                                                    type="tel"
                                                    value={mobile}
                                                    onChange={(e) => setMobile(e.target.value)}
                                                    className="w-full px-2 py-1.5 text-sm text-gray-900 rounded border border-gray-300"
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <label className="flex items-center gap-2 text-xs cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={showGSTForm}
                                                    onChange={(e) => setShowGSTForm(e.target.checked)}
                                                />
                                                <span>Enter GST Details ( Optional )</span>
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Other Information */}
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                            <h3 className="font-semibold text-gray-900 text-sm mb-3">Other Information</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-600 block mb-1">E-mail</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 block mb-1">Contact No</label>
                                    <input
                                        type="tel"
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Price Information */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 sticky top-6">
                            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Price information</h3>

                            <div className="space-y-2 mb-4 pb-4 border-b border-gray-200 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Base Fare</span>
                                    <span className="font-semibold">INR {baseFare}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Taxes & Fees</span>
                                    <span className="font-semibold">INR {taxesFees}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Markup</span>
                                    <input
                                        type="number"
                                        value={markup}
                                        onChange={(e) => setMarkup(Number(e.target.value))}
                                        className="w-20 px-2 py-1 text-right border border-gray-300 rounded text-xs"
                                    />
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Commission</span>
                                    <span className="font-semibold">INR {commission}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Commission TDS</span>
                                    <span className="font-semibold">INR {commissionTDS}</span>
                                </div>
                            </div>

                            {/* Additional Markup/Discount */}
                            <div className="mb-4 pb-4 border-b border-gray-200">
                                <div className="flex gap-2 mb-2">
                                    <button
                                        onClick={() => setMarkupActive(true)}
                                        className={`flex-1 py-1.5 rounded text-xs font-semibold transition-colors ${markupActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                                            }`}
                                    >
                                        Additional Markup
                                    </button>
                                    <button
                                        onClick={() => setMarkupActive(false)}
                                        className={`flex-1 py-1.5 rounded text-xs font-semibold transition-colors ${!markupActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                                            }`}
                                    >
                                        Additional Discount
                                    </button>
                                </div>
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        onClick={() => markupActive ? setAdditionalMarkup(Math.max(0, additionalMarkup - 10)) : setAdditionalDiscount(Math.max(0, additionalDiscount - 10))}
                                        className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                    >
                                        −
                                    </button>
                                    <span className="text-2xl font-bold w-16 text-center">
                                        {markupActive ? additionalMarkup : additionalDiscount}
                                    </span>
                                    <button
                                        onClick={() => markupActive ? setAdditionalMarkup(additionalMarkup + 10) : setAdditionalDiscount(additionalDiscount + 10)}
                                        className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="bg-blue-50 p-3 rounded mb-4">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-sm">Total Amount</span>
                                    <span className="text-xl font-bold text-blue-600">INR {totalAmount}</span>
                                </div>
                            </div>

                            {/* Payment Options */}
                            <div className="mb-4">
                                <h4 className="font-semibold text-sm mb-3">Payment Options</h4>
                                <div className="space-y-2 text-xs">
                                    {[
                                        { id: 'wallet', label: 'Wallet', desc: 'Pay using wallet balance' },
                                        { id: 'credit', label: 'Credit Card', desc: 'Pay via Credit Card using Payl' },
                                        { id: '3d', label: '3D', desc: 'Pay via UPI apps using BaseBuzz' },
                                        { id: 'netbanking', label: 'Net Banking', desc: 'Pay directly from Bank via Payl' },
                                        { id: 'debit', label: 'Debit Card', desc: 'Pay with International card via Cashfree' },
                                        { id: 'international', label: 'International Card', desc: 'Pay with International card via Cashfree' },
                                    ].map(option => (
                                        <label key={option.id} className="flex items-start gap-2 p-2 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="payment"
                                                value={option.id}
                                                checked={selectedPayment === option.id}
                                                onChange={() => setSelectedPayment(option.id)}
                                                className="mt-0.5"
                                            />
                                            <div>
                                                <p className="font-semibold">{option.label}</p>
                                                <p className="text-gray-500">{option.desc}</p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={handleContinueBooking}
                                className="w-full bg-[#2c3e91] hover:bg-[#1e1e6e] text-white font-semibold py-3 rounded transition-colors text-sm"
                            >
                                Continue Booking
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelReviewBooking;
