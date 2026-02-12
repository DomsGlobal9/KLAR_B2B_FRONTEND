import React, { useState } from 'react';

import { Search, Filter, Plane, Building2, FileText, Shield, Calendar, X, Copy, Luggage, UtensilsCrossed, Edit, CheckCircle, Clock } from 'lucide-react';
import PackagesFooter from '../../components/Packages/PackagesFooter';

type BookingType = 'all' | 'flights' | 'hotels' | 'visa' | 'insurance';
type BookingStatus = 'confirmed' | 'pending' | 'cancelled';

interface Booking {
    id: string;
    type: BookingType;
    title: string;
    subtitle: string;
    date: string;
    status: BookingStatus;
    customer: string;
}

const MyBookingsPage = () => {

    const [activeTab, setActiveTab] = useState<BookingType>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [showBaggageSection, setShowBaggageSection] = useState(false);
    const [passengerBaggage, setPassengerBaggage] = useState<{ [key: string]: string }>({});

    // Sample booking data
    const bookings: Booking[] = [
        {
            id: 'BKG-2938',
            type: 'flights',
            title: 'Mumbai to Dubai',
            subtitle: 'BKG-2938',
            date: 'Jan 12, 2024',
            status: 'confirmed',
            customer: 'Rohan Mehta'
        },
        // Add more sample bookings as needed
    ];

    const filteredBookings = bookings.filter(booking => {
        const matchesTab = activeTab === 'all' || booking.type === activeTab;
        const matchesSearch = booking.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            booking.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
            booking.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
    });

    const getStatusColor = (status: BookingStatus) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-50 text-green-700 border-green-200';
            case 'pending':
                return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'cancelled':
                return 'bg-red-50 text-red-700 border-red-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const getBookingIcon = (type: BookingType) => {
        switch (type) {
            case 'flights':
                return <Plane className="w-5 h-5 text-gray-600" />;
            case 'hotels':
                return <Building2 className="w-5 h-5 text-gray-600" />;
            case 'visa':
                return <FileText className="w-5 h-5 text-gray-600" />;
            case 'insurance':
                return <Shield className="w-5 h-5 text-gray-600" />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            {/* Clean Header Navbar */}


            {/* Main Content */}
            <div className="flex-1 bg-gray-50">
                <div className="max-w-[1400px] mx-auto px-8 py-10">
                    {/* Page Title Section */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">Bookings</h1>
                        <p className="text-gray-500">Unified view of all your reservations</p>
                    </div>

                    {/* Tabs and Search Section */}
                    <div className="bg-white rounded-t-xl border border-gray-200 border-b-0">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            {/* Tabs */}
                            <div className="flex gap-8">
                                <button
                                    onClick={() => setActiveTab('all')}
                                    className={`pb-1 font-semibold transition-all relative ${activeTab === 'all'
                                        ? 'text-gray-900'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    All
                                    {activeTab === 'all' && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                                    )}
                                </button>
                                <button
                                    onClick={() => setActiveTab('flights')}
                                    className={`pb-1 font-semibold transition-all relative ${activeTab === 'flights'
                                        ? 'text-gray-900'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    Flights
                                    {activeTab === 'flights' && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                                    )}
                                </button>
                                <button
                                    onClick={() => setActiveTab('hotels')}
                                    className={`pb-1 font-semibold transition-all relative ${activeTab === 'hotels'
                                        ? 'text-gray-900'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    Hotels
                                    {activeTab === 'hotels' && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                                    )}
                                </button>
                                <button
                                    onClick={() => setActiveTab('visa')}
                                    className={`pb-1 font-semibold transition-all relative ${activeTab === 'visa'
                                        ? 'text-gray-900'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    Visa
                                    {activeTab === 'visa' && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                                    )}
                                </button>
                                <button
                                    onClick={() => setActiveTab('insurance')}
                                    className={`pb-1 font-semibold transition-all relative ${activeTab === 'insurance'
                                        ? 'text-gray-900'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    Insurance
                                    {activeTab === 'insurance' && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                                    )}
                                </button>
                            </div>

                            {/* Search and Filters */}
                            <div className="flex gap-3">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search ID, customer..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-64"
                                    />
                                </div>
                                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                                    <Filter className="w-4 h-4 text-gray-600" />
                                    <span className="font-medium text-gray-700 text-sm">Filters</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Bookings Table */}
                    <div className="bg-white rounded-b-xl shadow-sm border border-gray-200 overflow-hidden">
                        {/* Table Header */}
                        <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200">
                            <div className="col-span-3">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Booking Details
                                </span>
                            </div>
                            <div className="col-span-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Dates
                                </span>
                            </div>
                            <div className="col-span-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Status
                                </span>
                            </div>
                            <div className="col-span-3">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Customer
                                </span>
                            </div>
                            <div className="col-span-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Actions
                                </span>
                            </div>
                        </div>

                        {/* Table Body */}
                        {filteredBookings.length > 0 ? (
                            <div>
                                {filteredBookings.map((booking, index) => (
                                    <div
                                        key={booking.id}
                                        className={`grid grid-cols-12 gap-4 px-6 py-5 hover:bg-gray-50 transition-colors ${index !== filteredBookings.length - 1 ? 'border-b border-gray-100' : ''
                                            }`}
                                    >
                                        {/* Booking Details */}
                                        <div className="col-span-3 flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-200">
                                                {getBookingIcon(booking.type)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 text-sm mb-0.5">
                                                    {booking.title}
                                                </p>
                                                <p className="text-xs text-gray-500">{booking.subtitle}</p>
                                            </div>
                                        </div>

                                        {/* Dates */}
                                        <div className="col-span-2 flex items-center">
                                            <p className="text-gray-700 text-sm">{booking.date}</p>
                                        </div>

                                        {/* Status */}
                                        <div className="col-span-2 flex items-center">
                                            <span
                                                className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${getStatusColor(
                                                    booking.status
                                                )}`}
                                            >
                                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                            </span>
                                        </div>

                                        {/* Customer */}
                                        <div className="col-span-3 flex items-center">
                                            <p className="text-gray-700 text-sm">{booking.customer}</p>
                                        </div>

                                        {/* Actions */}
                                        <div className="col-span-2 flex items-center">
                                            <button
                                                onClick={() => {
                                                    setSelectedBooking(booking);
                                                    setShowBookingModal(true);
                                                }}
                                                className="text-red-600 hover:text-red-700 font-semibold transition-colors text-sm"
                                            >
                                                Manage
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-16 text-center">
                                <p className="text-gray-400">No bookings found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Booking Details Modal */}
            {showBookingModal && selectedBooking && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex justify-end">
                    <div className="bg-white w-full max-w-md h-full shadow-2xl overflow-hidden flex flex-col animate-slide-left">
                        {/* Header Section */}
                        <div className="bg-gray-900 text-white px-6 py-5 relative flex-shrink-0">
                            <button
                                onClick={() => setShowBookingModal(false)}
                                className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="flex items-start gap-3 mb-4">
                                <Plane className="w-6 h-6 mt-1" />
                                <div className="flex-1">
                                    <h2 className="text-xl font-bold mb-1">{selectedBooking.title}</h2>
                                    <p className="text-sm text-gray-300">Indigo • 6E-554 • Jan 12, 2024</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-gray-800 px-3 py-1.5 rounded flex items-center gap-2">
                                        <span className="text-xs font-medium">PNR: GU7782</span>
                                        <button className="hover:text-gray-300 transition-colors">
                                            <Copy className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1 bg-green-900/30 px-2.5 py-1 rounded border border-green-800">
                                            <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                                            <span className="text-xs font-medium text-green-400">Confirmed</span>
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs text-gray-400">Non-Refundable</span>
                            </div>
                        </div>

                        {/* Modal Content - Scrollable */}
                        <div className="overflow-y-auto flex-1 custom-scrollbar">
                            {/* Quick Action Tabs */}
                            <div className="grid grid-cols-4 gap-2 p-6 border-b border-gray-100">
                                <button
                                    onClick={() => setShowBaggageSection(!showBaggageSection)}
                                    className="flex flex-col items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-red-100 hover:bg-red-50/30 transition-all group"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                                        <Luggage className="w-5 h-5 text-gray-600 group-hover:text-red-500" />
                                    </div>
                                    <span className="text-[10px] font-bold tracking-wider text-gray-600 uppercase group-hover:text-gray-900">Baggage</span>
                                </button>
                                <button className="flex flex-col items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-red-100 hover:bg-red-50/30 transition-all group">
                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                                        <UtensilsCrossed className="w-5 h-5 text-gray-600 group-hover:text-red-500" />
                                    </div>
                                    <span className="text-[10px] font-bold tracking-wider text-gray-600 uppercase group-hover:text-gray-900">Meals</span>
                                </button>
                                <button className="flex flex-col items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-red-100 hover:bg-red-50/30 transition-all group">
                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                                        <Edit className="w-5 h-5 text-gray-600 group-hover:text-red-500" />
                                    </div>
                                    <span className="text-[10px] font-bold tracking-wider text-gray-600 uppercase group-hover:text-gray-900">Edit Pax</span>
                                </button>
                                <button className="flex flex-col items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-red-100 hover:bg-red-50/30 transition-all group">
                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                                        <CheckCircle className="w-5 h-5 text-gray-600 group-hover:text-red-500" />
                                    </div>
                                    <span className="text-[10px] font-bold tracking-wider text-gray-600 uppercase group-hover:text-gray-900">Check-in</span>
                                </button>
                            </div>

                            {/* Baggage Section */}
                            {showBaggageSection && (
                                <div className="mx-6 mt-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-2">
                                            <Luggage className="w-5 h-5 text-red-500" />
                                            <h3 className="font-bold text-gray-900">Add Baggage</h3>
                                        </div>
                                        <button
                                            onClick={() => setShowBaggageSection(false)}
                                            className="text-xs font-medium text-gray-400 hover:text-gray-600"
                                        >
                                            Close
                                        </button>
                                    </div>

                                    <div className="space-y-4 mb-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700">Rohan Mehta</span>
                                            <div className="relative">
                                                <select
                                                    className="text-sm font-medium border border-gray-200 rounded-lg pl-3 pr-8 py-2 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 w-40 cursor-pointer"
                                                    onChange={(e) => setPassengerBaggage({ ...passengerBaggage, 'rohan': e.target.value })}
                                                    value={passengerBaggage['rohan'] || ""}
                                                >
                                                    <option value="">Select option</option>
                                                    <option value="15kg">15kg - ₹1,500</option>
                                                    <option value="20kg">20kg - ₹2,000</option>
                                                    <option value="25kg">25kg - ₹2,500</option>
                                                </select>
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700">Priya Mehta</span>
                                            <div className="relative">
                                                <select
                                                    className="text-sm font-medium border border-gray-200 rounded-lg pl-3 pr-8 py-2 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 w-40 cursor-pointer"
                                                    onChange={(e) => setPassengerBaggage({ ...passengerBaggage, 'priya': e.target.value })}
                                                    value={passengerBaggage['priya'] || ""}
                                                >
                                                    <option value="">Select option</option>
                                                    <option value="15kg">15kg - ₹1,500</option>
                                                    <option value="20kg">20kg - ₹2,000</option>
                                                    <option value="25kg">25kg - ₹2,500</option>
                                                </select>
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 justify-end pt-2 border-t border-gray-100">
                                        <button
                                            onClick={() => setShowBaggageSection(false)}
                                            className="text-sm font-medium text-gray-500 hover:text-gray-700 px-4 py-2"
                                        >
                                            Cancel
                                        </button>
                                        <button className="px-5 py-2 bg-red-500 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-red-600 hover:shadow-md transition-all">
                                            Confirm & Pay
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Passengers Section */}
                            <div className="p-6">
                                <h3 className="font-bold text-gray-900 mb-5 text-sm uppercase tracking-wide">PASSENGERS</h3>

                                <div className="space-y-4">
                                    {/* Passenger 1 */}
                                    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                                                    <span className="text-gray-600 font-bold text-lg">R</span>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">Rohan Mehta</p>
                                                    <p className="text-xs font-medium text-gray-500">Adult • DOB Needed</p>
                                                </div>
                                            </div>
                                            <div className="bg-gray-100 px-3 py-1 rounded text-xs font-bold text-gray-600">
                                                Seat: 12A
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8 pl-[52px]">
                                            <div className="flex items-center gap-2">
                                                <Luggage className="w-4 h-4 text-gray-400" />
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase">BAGGAGE</span>
                                                    <span className="text-sm font-medium text-gray-700">20kg</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <UtensilsCrossed className="w-4 h-4 text-gray-400" />
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase">MEAL</span>
                                                    <span className="text-sm font-medium text-gray-700">Veg Meal</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Passenger 2 */}
                                    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                                                    <span className="text-gray-600 font-bold text-lg">P</span>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">Priya Mehta</p>
                                                    <p className="text-xs font-medium text-gray-500">Adult • DOB Needed</p>
                                                </div>
                                            </div>
                                            <div className="bg-gray-100 px-3 py-1 rounded text-xs font-bold text-gray-600">
                                                Seat: 12B
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8 pl-[52px]">
                                            <div className="flex items-center gap-2">
                                                <Luggage className="w-4 h-4 text-gray-400" />
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase">BAGGAGE</span>
                                                    <span className="text-sm font-medium text-gray-700">20kg</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <UtensilsCrossed className="w-4 h-4 text-gray-400" />
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase">MEAL</span>
                                                    <span className="text-sm font-medium text-gray-700">Veg Meal</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Activity Log Section */}
                            <div className="p-6 pt-0">
                                <div className="flex items-center justify-between mb-5">
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-5 h-5 text-gray-900" />
                                        <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wide">ACTIVITY LOG</h3>
                                    </div>
                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 rounded-full border border-green-100">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                                        <span className="text-[10px] font-bold text-green-700 uppercase">Supplier API Connected</span>
                                    </div>
                                </div>

                                <div className="relative pl-4 space-y-6 before:absolute before:left-[27px] before:top-4 before:bottom-4 before:w-0.5 before:bg-gray-100">
                                    <div className="flex items-start gap-4 relative">
                                        <div className="w-6 h-6 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center flex-shrink-0 z-10 shadow-sm">
                                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                        </div>
                                        <div className="flex-1 -mt-1">
                                            <p className="font-bold text-gray-900 text-sm">Booking Confirmed</p>
                                            <p className="text-xs text-gray-500 font-medium mt-0.5">Jan 05, 10:30 AM • System</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 relative">
                                        <div className="w-6 h-6 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center flex-shrink-0 z-10 shadow-sm">
                                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                        </div>
                                        <div className="flex-1 -mt-1">
                                            <p className="font-bold text-gray-900 text-sm">Payment Verified</p>
                                            <p className="text-xs text-gray-500 font-medium mt-0.5">Jan 05, 10:29 AM • System</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="border-t border-gray-100 p-4 space-y-3 bg-white flex-shrink-0">
                            <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Download E-Ticket
                            </button>
                            <div className="grid grid-cols-2 gap-3">
                                <button className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 hover:text-gray-900 transition-all text-sm">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    Resend Email
                                </button>
                                <button className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 hover:text-gray-900 transition-all text-sm">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    Airline Contact
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <PackagesFooter />
        </div>
    );
};

export default MyBookingsPage;
