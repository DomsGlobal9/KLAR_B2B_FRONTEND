import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plane, Building2, FileText, Shield, Calendar, Menu, User } from 'lucide-react';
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
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<BookingType>('all');
    const [searchQuery, setSearchQuery] = useState('');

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
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-[1400px] mx-auto px-8">
                    {/* Top Section with Logo and Navigation */}
                    <div className="flex items-center justify-between py-6">
                        {/* Logo and Title */}
                        <div className="flex items-center gap-3">
                            <img src="/klar-logo-new.png" alt="Klar" className="h-10 w-auto" />
                        </div>

                        {/* Navigation Pills */}
                        <nav className="flex items-center gap-3 bg-gray-100 rounded-full p-2">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-full transition-all text-gray-600 hover:bg-white font-medium"
                            >
                                <Plane className="w-4 h-4" />
                                Flights
                            </button>
                            <button
                                onClick={() => navigate('/hotels/search')}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-full transition-all bg-white text-gray-900 shadow-sm font-semibold"
                            >
                                <Building2 className="w-4 h-4" />
                                Hotels
                            </button>
                            <button
                                onClick={() => navigate('/visa')}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-full transition-all text-gray-600 hover:bg-white font-medium"
                            >
                                <FileText className="w-4 h-4" />
                                Visa
                            </button>
                            <button
                                onClick={() => navigate('/insurance')}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-full transition-all text-gray-600 hover:bg-white font-medium"
                            >
                                <Shield className="w-4 h-4" />
                                Insurance
                            </button>
                            <button
                                onClick={() => navigate('/packages')}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-full transition-all text-gray-600 hover:bg-white font-medium"
                            >
                                <Calendar className="w-4 h-4" />
                                Holiday
                            </button>
                        </nav>

                        {/* Right Side Icons */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => {/* Add menu functionality */ }}
                                className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <Menu className="w-5 h-5 text-gray-600" />
                            </button>
                            <button
                                onClick={() => navigate('/profile')}
                                className="p-2.5 bg-gray-900 hover:bg-gray-800 rounded-full transition-colors"
                            >
                                <User className="w-5 h-5 text-white" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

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
                                            <button className="text-red-600 hover:text-red-700 font-semibold transition-colors text-sm">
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

            <PackagesFooter />
        </div>
    );
};

export default MyBookingsPage;
