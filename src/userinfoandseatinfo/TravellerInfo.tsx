import React from "react";
import { useState, useEffect } from 'react';
import { Plane, Hotel, FileText, Shield, User, Calendar as CalendarIcon, Clock, ChevronRight } from 'lucide-react';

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
    const [currentStep] = useState(2);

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
    const [timeLeft, setTimeLeft] = useState(15 * 60);

    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getFlightDetails = (): FlightDetails => {
        const stored = sessionStorage.getItem('selectedFlight');
        if (stored) return JSON.parse(stored);
        return {
            airline: 'IndiGo',
            flightNumber: '6E-6045',
            from: 'BOM',
            to: 'IXC',
            departureDate: '2025-05-12',
            departureTime: '02:45PM',
            arrivalDate: '2025-05-12',
            arrivalTime: '02:45PM',
            duration: '2h 5m',
            stops: '1 Stop',
            basefare: 10284.72,
            taxes: 1503,
            insurance: 0,
        };
    };

    const flightDetails = getFlightDetails();

    const calculateTotal = () => {
        return flightDetails.basefare + flightDetails.taxes + 210.67 + 4.21 + additionalMarkup;
    };

    const steps = [
        { id: 1, name: 'Flights' },
        { id: 2, name: 'Traveller Information' },
        { id: 3, name: 'Seat & Meal' },
        { id: 4, name: 'Payment method' },
        { id: 5, name: 'Booking Confirmed' },
    ];

    const handleContinue = () => {
        sessionStorage.setItem('travellerInfo', JSON.stringify({
            title, firstName, lastName, dateOfBirth, email,
            countryCode, mobileNumber, aadharNumber, withInsurance,
        }));
        onContinue?.();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-bold" style={{ color: '#4A5FC7' }}>Klar</h1>
                            <nav className="flex gap-2">
                                {[
                                    { id: 'flights', icon: Plane, label: 'Flights' },
                                    { id: 'hotels', icon: Hotel, label: 'Hotels' },
                                    { id: 'visa', icon: FileText, label: 'Visa' },
                                    { id: 'insurance', icon: Shield, label: 'Insurance' }
                                ].map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id
                                                ? 'bg-red-500 text-white hover:bg-red-600'
                                                : 'text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </button>
                                ))}
                            </nav>
                        </div>
                        <button className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Progress Steps */}
            <div className="bg-white border-b border-gray-100 py-6">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center">
                        {steps.map((step, index) => (
                            <React.Fragment key={step.id}>
                                <div className="flex flex-col items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step.id < currentStep
                                            ? 'bg-orange-500 text-white'
                                            : step.id === currentStep
                                                ? 'bg-orange-500 text-white'
                                                : 'bg-gray-200 text-gray-500'
                                        }`}>
                                        {step.id < currentStep ? '✓' : step.id}
                                    </div>
                                    <span className={`text-xs mt-2 text-center max-w-[100px] ${step.id === currentStep ? 'text-gray-900 font-medium' : 'text-gray-500'
                                        }`}>
                                        {step.name}
                                    </span>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`flex-1 h-0.5 mx-4 mb-5 ${step.id < currentStep ? 'bg-orange-500' : 'bg-gray-200'
                                        }`} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex gap-6">
                    {/* Left Side */}
                    <div className="flex-1 max-w-3xl">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Confirm your Booking</h2>

                        {/* Flight Card - Compact */}
                        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
                            <div className="flex items-center gap-6">
                                {/* Airline Logo */}
                                <div className="text-center">
                                    <div className="w-12 h-12 bg-red-500 hover:bg-red-600 rounded-lg flex items-center justify-center mb-2">
                                        <span className="text-white font-bold text-lg">6E</span>
                                    </div>
                                    <div className="text-xs font-semibold text-gray-900">Indigo</div>
                                    <div className="text-xs text-gray-500">{flightDetails.flightNumber}</div>
                                    <div className="text-xs text-gray-500">Economy</div>
                                </div>

                                {/* Flight Route */}
                                <div className="flex-1 flex items-center justify-between">
                                    <div>
                                        <div className="text-sm font-semibold text-gray-900 mb-1">{flightDetails.from} → {flightDetails.to}</div>
                                        <div className="text-xs text-gray-500">Fri, 09-12-2025</div>
                                    </div>
                                    <div className="text-center px-6">
                                        <div className="text-xs text-gray-500 mb-1">{flightDetails.stops}</div>
                                        <div className="text-xs text-gray-500">{flightDetails.duration}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-gray-500 mb-1">
                                            <span className="font-medium">Baggage:</span> Check-in Cabin
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Traveller Form */}
                        <div className="bg-white rounded-lg border border-gray-200">
                            <h3 className="text-base font-semibold text-gray-900 px-6 py-4 border-b border-gray-100">
                                Traveller information
                            </h3>

                            {/* Adult Header */}
                            <div className="bg-red-500 hover:bg-red-600' text-white px-6 py-3 font-medium text-sm">
                                Adult (12yrs+)
                            </div>

                            <div className="p-6 space-y-4">
                                {/* Row 1: Title, First Name, Last Name */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1.5">Title</label>
                                        <select
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        >
                                            <option>Mr.</option>
                                            <option>Mrs.</option>
                                            <option>Ms.</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1.5">First & Middle Name</label>
                                        <input
                                            type="text"
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1.5">Last Name</label>
                                        <input
                                            type="text"
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Date of Birth */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Date of Birth</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={dateOfBirth}
                                            onChange={(e) => setDateOfBirth(e.target.value)}
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                        <CalendarIcon className="absolute right-3 top-2.5 text-gray-400 w-4 h-4 pointer-events-none" />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">DD/MM/YY</p>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1.5">E-mail</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>

                                {/* Country Code & Mobile */}
                                <div className="grid grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1.5">Country Code</label>
                                        <input
                                            type="text"
                                            value={countryCode}
                                            onChange={(e) => setCountryCode(e.target.value)}
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <div className="col-span-3">
                                        <label className="block text-xs font-medium text-gray-700 mb-1.5">Mobile Number</label>
                                        <input
                                            type="tel"
                                            value={mobileNumber}
                                            onChange={(e) => setMobileNumber(e.target.value)}
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Aadhar */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Aadhar Number</label>
                                    <input
                                        type="text"
                                        value={aadharNumber}
                                        onChange={(e) => setAadharNumber(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>

                                {/* Insurance Section */}
                                <div className="border-t border-gray-100 pt-6 mt-6">
                                    <div className="grid grid-cols-3 gap-3 mb-4">
                                        <div className="border border-gray-200 rounded-lg p-3">
                                            <div className="flex items-start gap-2">
                                                <div className="w-8 h-8 bg-red-50 rounded flex-shrink-0 flex items-center justify-center">
                                                    <span className="text-lg">🏥</span>
                                                </div>
                                                <div>
                                                    <div className="text-xs font-medium text-gray-900 leading-tight">Emergency Medical Expenses / OPD</div>
                                                    <div className="text-xs text-green-600 mt-1">Up to INR 10,000</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="border border-gray-200 rounded-lg p-3">
                                            <div className="flex items-start gap-2">
                                                <div className="w-8 h-8 bg-green-50 rounded flex-shrink-0 flex items-center justify-center">
                                                    <span className="text-lg">✈️</span>
                                                </div>
                                                <div>
                                                    <div className="text-xs font-medium text-gray-900 leading-tight">Missed Airline Connection</div>
                                                    <div className="text-xs text-green-600 mt-1">Up to INR 750,000</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="border border-gray-200 rounded-lg p-3">
                                            <div className="flex items-start gap-2">
                                                <div className="w-8 h-8 bg-red-100 text-red-500  rounded flex-shrink-0 flex items-center justify-center">
                                                    <span className="text-lg">🎒</span>
                                                </div>
                                                <div>
                                                    <div className="text-xs font-medium text-gray-900 leading-tight">Trip Cancellation / Interruption</div>
                                                    <div className="text-xs text-green-600 mt-1">Up to INR 25,000</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <button className="text-xs text-blue-600 hover:text-blue-700 font-medium mb-4">
                                        View more Benefits
                                    </button>

                                    <div className="space-y-2.5">
                                        <label className="flex items-start gap-2.5 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="insurance"
                                                checked={withInsurance}
                                                onChange={() => setWithInsurance(true)}
                                                className="mt-0.5 w-4 h-4 text-blue-600"
                                            />
                                            <span className="text-sm text-gray-700">Yes, secure my trip with insurance.</span>
                                        </label>
                                        <label className="flex items-start gap-2.5 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="insurance"
                                                checked={!withInsurance}
                                                onChange={() => setWithInsurance(false)}
                                                className="mt-0.5 w-4 h-4 text-blue-600"
                                            />
                                            <span className="text-sm text-gray-700">No, I will book without insurance.</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebar - Price */}
                    <div className="w-80">
                        <div className="bg-white rounded-lg border border-gray-200 sticky top-6">
                            {/* Timer */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Clock className="w-4 h-4" />
                                    <span>Time Left:</span>
                                </div>
                                <span className="text-sm font-semibold text-orange-600">{formatTime(timeLeft)}</span>
                            </div>

                            <div className="p-6">
                                <h3 className="text-base font-semibold text-gray-900 mb-4">Price Information</h3>

                                <div className="space-y-2.5 mb-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Base Fare</span>
                                        <span className="text-gray-900">INR {flightDetails.basefare.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Seat / Meal / Extra Baggage</span>
                                        <span className="text-gray-900">INR 0.00</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Insurance</span>
                                        <span className="text-gray-900">INR 0.00</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Taxes & Fees</span>
                                        <span className="text-gray-900">INR {flightDetails.taxes}</span>
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 pt-4 mb-4">
                                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Markup</h4>
                                    <div className="space-y-2.5 text-sm mb-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Commission</span>
                                            <span className="text-gray-900">INR 210.67</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Commission TDS <span className="text-gray-400">⓪</span></span>
                                            <span className="text-gray-900">INR 4.21</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 text-sm">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="radio" name="markup" className="w-4 h-4 text-blue-600" />
                                            <span className="text-gray-700">Additional Markup</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="radio" name="markup" className="w-4 h-4 text-blue-600" defaultChecked />
                                            <span className="text-gray-700">Additional Discount</span>
                                        </label>
                                        <div className="flex items-center gap-2 mt-2">
                                            <button
                                                onClick={() => setAdditionalMarkup(Math.max(0, additionalMarkup - 1))}
                                                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 text-gray-600"
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                value={additionalMarkup}
                                                onChange={(e) => setAdditionalMarkup(Number(e.target.value))}
                                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-center text-sm"
                                            />
                                            <button
                                                onClick={() => setAdditionalMarkup(additionalMarkup + 1)}
                                                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 text-gray-600"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 pt-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-sm font-semibold text-gray-900">Total Amount</span>
                                        <span className="text-lg font-bold text-red-500">INR {calculateTotal().toFixed(2)}</span>
                                    </div>

                                    <button
                                        onClick={handleContinue}
                                        className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg font-semibold transition-colors"
                                    >
                                        Continue
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}