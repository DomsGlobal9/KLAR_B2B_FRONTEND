import React from "react";
import { useState, useEffect } from 'react';
import { Plane, Hotel, FileText, Shield, User, Calendar as CalendarIcon } from 'lucide-react';

interface TravellerInfoProps {
    onBack?: () => void;
    onContinue?: () => void;
}

interface FlightDetails {
    airline: string;
    flightNumber: string;
    from: string;
    to: string;
    departureDate: string;
    departureTime: string;
    arrivalDate: string;
    arrivalTime: string;
    duration: string;
    stops: string;
    basefare: number;
    taxes: number;
    insurance: number;
}

export default function TravellerInfo({ onBack, onContinue }: TravellerInfoProps) {
    const [activeTab, setActiveTab] = useState('flights');
    const [currentStep] = useState(2); // Traveller Information step

    // Form state
    const [title, setTitle] = useState('Mr.');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [email, setEmail] = useState('');
    const [countryCode, setCountryCode] = useState('+91');
    const [mobileNumber, setMobileNumber] = useState('');
    const [aadharNumber, setAadharNumber] = useState('');
    const [withInsurance, setWithInsurance] = useState(true);
    const [additionalMarkup, setAdditionalMarkup] = useState(0);

    // Timer state - 15 minutes countdown
    const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds

    // Countdown timer effect
    useEffect(() => {
        if (timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    // Format time as MM:SS
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Get flight details from sessionStorage
    const getFlightDetails = (): FlightDetails => {
        const stored = sessionStorage.getItem('selectedFlight');
        if (stored) {
            const flight = JSON.parse(stored);
            return flight;
        }
        // Default mock data
        return {
            airline: 'IndiGo',
            flightNumber: '6E-6045',
            from: 'BOM',
            to: 'IXC',
            departureDate: '2025-05-12',
            departureTime: '02:45PM',
            arrivalDate: '2025-05-12',
            arrivalTime: '02:45PM',
            duration: '2Hrs 5 Mins',
            stops: '1 Stop',
            basefare: 10284.72,
            taxes: 1503,
            insurance: 0,
        };
    };

    const flightDetails = getFlightDetails();

    const calculateTotal = () => {
        const base = flightDetails.basefare;
        const taxes = flightDetails.taxes;
        const insurance = withInsurance ? 0 : 0;
        const commission = 210.67;
        const commissionTax = 4.21;
        const markup = additionalMarkup;

        return base + taxes + insurance + commission + commissionTax + markup;
    };

    const steps = [
        { id: 1, name: 'Flights', completed: true },
        { id: 2, name: 'Traveller Information', completed: false },
        { id: 3, name: 'Seat & Meal', completed: false },
        { id: 4, name: 'Payment method', completed: false },
        { id: 5, name: 'Booking Confirmed', completed: false },
    ];

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${days[date.getDay()]}, ${date.getDate().toString().padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
    };

    const handleContinue = () => {
        // Save traveller info to sessionStorage
        sessionStorage.setItem('travellerInfo', JSON.stringify({
            title,
            firstName,
            lastName,
            dateOfBirth,
            email,
            countryCode,
            mobileNumber,
            aadharNumber,
            withInsurance,
        }));

        // Navigate to Seat & Meal selection
        onContinue?.();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-bold text-blue-600">Klar</h1>
                            <nav className="flex gap-6">
                                <button
                                    onClick={() => setActiveTab('flights')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeTab === 'flights' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Plane className="w-4 h-4" />
                                    <span className="text-sm font-medium">Flights</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('hotels')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeTab === 'hotels' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Hotel className="w-4 h-4" />
                                    <span className="text-sm font-medium">Hotels</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('visa')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeTab === 'visa' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <FileText className="w-4 h-4" />
                                    <span className="text-sm font-medium">Visa</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('insurance')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeTab === 'insurance' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Shield className="w-4 h-4" />
                                    <span className="text-sm font-medium">Insurance</span>
                                </button>
                            </nav>
                        </div>
                        <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Progress Steps */}
            <div className="bg-white border-b border-gray-200 py-6">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => (
                            <div key={step.id} className="flex items-center flex-1">
                                <div className="flex flex-col items-center flex-1">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step.id < currentStep ? 'bg-green-500 text-white' :
                                        step.id === currentStep ? 'bg-orange-500 text-white' :
                                            'bg-gray-200 text-gray-600'
                                        }`}>
                                        {step.id < currentStep ? '✓' : step.id}
                                    </div>
                                    <span className={`text-xs mt-2 text-center ${step.id === currentStep ? 'text-gray-900 font-semibold' : 'text-gray-600'
                                        }`}>
                                        {step.name}
                                    </span>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`flex-1 h-1 mx-2 ${step.id < currentStep ? 'bg-orange-500' : 'bg-gray-200'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="flex gap-6">
                    {/* Left Side - Form */}
                    <div className="flex-1">
                        {/* Back Button */}
                        {onBack && (
                            <button
                                onClick={onBack}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                <span className="font-medium">Back to Flights</span>
                            </button>
                        )}

                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Confirm your Booking</h2>

                        {/* Flight Details Card */}
                        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0">
                                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <span className="text-2xl font-bold text-blue-600">6E</span>
                                    </div>
                                    <div className="text-center mt-2">
                                        <div className="text-xs font-semibold text-gray-900">{flightDetails.airline}</div>
                                        <div className="text-xs text-gray-500">{flightDetails.flightNumber}</div>
                                        <div className="text-xs text-gray-500">Economy</div>
                                    </div>
                                </div>

                                <div className="flex-1 flex items-center justify-between">
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">{flightDetails.departureTime}</div>
                                        <div className="text-sm text-gray-600">{formatDate(flightDetails.departureDate)}</div>
                                    </div>

                                    <div className="flex flex-col items-center px-8">
                                        <div className="text-sm text-gray-600">{flightDetails.stops}</div>
                                        <div className="w-32 h-px bg-gray-300 my-2 relative">
                                            <div className="absolute top-1/2 left-0 w-2 h-2 bg-gray-400 rounded-full transform -translate-y-1/2"></div>
                                            <div className="absolute top-1/2 right-0 w-2 h-2 bg-gray-400 rounded-full transform -translate-y-1/2"></div>
                                        </div>
                                        <div className="text-xs text-gray-500">{flightDetails.duration}</div>
                                    </div>

                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">{flightDetails.arrivalTime}</div>
                                        <div className="text-sm text-gray-600">{formatDate(flightDetails.arrivalDate)}</div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-2 text-xs text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <span>Baggage</span>
                                        <span className="font-semibold">20 Kg</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span>Check in</span>
                                        <span className="font-semibold">20 Kg</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span>Cabin</span>
                                        <span className="font-semibold">7 Kg</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Traveller Information Form */}
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Traveller information</h3>

                            {/* Adult Section */}
                            <div className="bg-blue-900 text-white px-4 py-3 rounded-t-lg font-semibold">
                                Adult (12yrs+)
                            </div>

                            <div className="border border-t-0 border-gray-200 rounded-b-lg p-6 space-y-4">
                                {/* Title, First Name, Last Name */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                                        <select
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        >
                                            <option>Mr.</option>
                                            <option>Mrs.</option>
                                            <option>Ms.</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">First & Middle Name</label>
                                        <input
                                            type="text"
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                                        <input
                                            type="text"
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Date of Birth */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={dateOfBirth}
                                            onChange={(e) => setDateOfBirth(e.target.value)}
                                            placeholder="DD/MM/YY"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                        <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">DD/MM/YY</p>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">E-mail</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                    />
                                </div>

                                {/* Country Code & Mobile */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Country Code</label>
                                        <input
                                            type="text"
                                            value={countryCode}
                                            onChange={(e) => setCountryCode(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                                        <input
                                            type="tel"
                                            value={mobileNumber}
                                            onChange={(e) => setMobileNumber(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Aadhar Number */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Aadhar Number</label>
                                    <input
                                        type="text"
                                        value={aadharNumber}
                                        onChange={(e) => setAadharNumber(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                    />
                                </div>

                                {/* Insurance Options */}
                                <div className="border-t border-gray-200 pt-6 mt-6">
                                    <div className="grid grid-cols-3 gap-4 mb-4">
                                        <div className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                                    <span className="text-red-600 text-xl">🏥</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-xs font-semibold text-gray-900">Emergency Medical Expenses / Accidental OPD Expenses</div>
                                                <div className="text-xs text-green-600 mt-1">Up to INR 10000</div>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                    <span className="text-green-600 text-xl">🎒</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-xs font-semibold text-gray-900">Missed Airline Connection</div>
                                                <div className="text-xs text-green-600 mt-1">Up to INR 750000</div>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <span className="text-blue-600 text-xl">✈️</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-xs font-semibold text-gray-900">Trip Cancellation and / or Interruption</div>
                                                <div className="text-xs text-green-600 mt-1">Up to INR 25000</div>
                                            </div>
                                        </div>
                                    </div>

                                    <button className="text-sm text-blue-600 hover:text-blue-700 mb-4">View more Benefits</button>

                                    <div className="space-y-3">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="insurance"
                                                checked={withInsurance}
                                                onChange={() => setWithInsurance(true)}
                                                className="w-5 h-5 text-blue-600"
                                            />
                                            <span className="text-sm text-gray-700">Yes, secure my trip with insurance.</span>
                                        </label>
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="insurance"
                                                checked={!withInsurance}
                                                onChange={() => setWithInsurance(false)}
                                                className="w-5 h-5 text-blue-600"
                                            />
                                            <span className="text-sm text-gray-700">No, I will book without insurance.</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Price Summary */}
                    <div className="w-96">
                        <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                            {/* Timer */}
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                                <span className="text-sm text-gray-600">Time Left:</span>
                                <span className={`text-sm font-semibold ${timeLeft < 120 ? 'text-red-600' : 'text-orange-600'}`}>
                                    {formatTime(timeLeft)}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-gray-900 mb-4">Price Information</h3>

                            <div className="space-y-3 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Base Fare</span>
                                    <span className="text-gray-900">INR {flightDetails.basefare.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Seat / Meal / Extra Baggage</span>
                                    <span className="text-gray-900">INR 0.00</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Insurance</span>
                                    <span className="text-gray-900">INR 0.00</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Taxes & Fees</span>
                                    <span className="text-gray-900">INR {flightDetails.taxes}</span>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4 mb-4">
                                <h4 className="text-sm font-semibold text-gray-900 mb-3">Markup</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Commission</span>
                                        <span className="text-gray-900">INR 210.67</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Commission TDS</span>
                                        <span className="text-gray-900">INR 4.21</span>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2">
                                            <input type="radio" name="markup" className="w-4 h-4" />
                                            <span className="text-sm text-gray-700">Additional Markup</span>
                                        </label>
                                        <label className="flex items-center gap-2">
                                            <input type="radio" name="markup" className="w-4 h-4" defaultChecked />
                                            <span className="text-sm text-gray-700">Additional Discount</span>
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setAdditionalMarkup(Math.max(0, additionalMarkup - 1))}
                                                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                value={additionalMarkup}
                                                onChange={(e) => setAdditionalMarkup(Number(e.target.value))}
                                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-center"
                                            />
                                            <button
                                                onClick={() => setAdditionalMarkup(additionalMarkup + 1)}
                                                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-lg font-bold text-gray-900">Total Amount</span>
                                    <span className="text-2xl font-bold text-blue-600">INR {calculateTotal().toFixed(2)}</span>
                                </div>

                                <button
                                    onClick={handleContinue}
                                    className="w-full bg-blue-900 hover:bg-blue-800 text-white py-4 rounded-lg font-semibold text-lg transition-colors"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
