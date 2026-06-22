import React, { useState } from 'react';
import { Users, MapPin, Search, Calendar, ArrowRightLeft, Plane, Hotel, Umbrella, FileText, Briefcase, Home, Shield, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface VisaSearchSectionProps {
    activeTab?: string;
}

export default function VisaSearchSection({ activeTab = 'flights' }: VisaSearchSectionProps) {
    const navigate = useNavigate();
    const [departureCity, setDepartureCity] = useState('');
    const [destinationCity, setDestinationCity] = useState('');
    const [departDate, setDepartDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [visaType, setVisaType] = useState('Tourist Visa');
    const [economyClass, setEconomyClass] = useState('Economy');

    // Tab items from image
    const tabs = [
        { id: 'flights', label: 'Flights', icon: <Plane className="w-4 h-4" /> },
        { id: 'hotels', label: 'Hotels', icon: <Hotel className="w-4 h-4" /> },
        { id: 'tours', label: 'Tours & Packages', icon: <Briefcase className="w-4 h-4" /> },
        { id: 'cabins', label: 'Cabins', icon: <Home className="w-4 h-4" /> },
        { id: 'insurances', label: 'Insurances', icon: <Shield className="w-4 h-4" /> },
        { id: 'visas', label: 'Visas', icon: <FileText className="w-4 h-4" /> },
    ];

    return (
        <div className="flex-1 flex flex-col mt-4 relative w-full max-w-5xl mx-auto px-4">
            {/* Tabs - matching image style */}
            <div className="flex flex-wrap items-center gap-1 md:gap-2 mb-4 bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm p-1.5 border border-gray-100">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => navigate(`/${tab.id}`)}
                        className={`flex items-center gap-1.5 px-3 md:px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                            activeTab === tab.id
                                ? 'bg-[#7A1315] text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                    >
                        {tab.icon}
                        <span className="hidden xs:inline">{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Main Search Card - matching image layout */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                {/* From / To row */}
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
                    {/* From */}
                    <div className="p-4 md:p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                                <MapPin className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">From</label>
                                <div className="mt-0.5">
                                    <span className="text-sm text-gray-400 font-medium block">Departure city</span>
                                    <input
                                        type="text"
                                        value={departureCity}
                                        onChange={(e) => setDepartureCity(e.target.value)}
                                        placeholder="City or airport"
                                        className="w-full bg-transparent text-base font-semibold text-gray-800 focus:outline-none placeholder-gray-300 mt-0.5"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* To */}
                    <div className="p-4 md:p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center shrink-0 mt-0.5">
                                <MapPin className="w-4 h-4 text-orange-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To</label>
                                <div className="mt-0.5">
                                    <span className="text-sm text-gray-400 font-medium block">Destination city</span>
                                    <input
                                        type="text"
                                        value={destinationCity}
                                        onChange={(e) => setDestinationCity(e.target.value)}
                                        placeholder="City or airport"
                                        className="w-full bg-transparent text-base font-semibold text-gray-800 focus:outline-none placeholder-gray-300 mt-0.5"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Departure / Return / Visa Type row */}
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200 border-t border-gray-200">
                    {/* Departure */}
                    <div className="p-4 md:p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
                                <Calendar className="w-4 h-4 text-purple-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Departure</label>
                                <div className="mt-0.5">
                                    <span className="text-sm text-gray-400 font-medium block">Depart</span>
                                    <input
                                        type="date"
                                        value={departDate}
                                        onChange={(e) => setDepartDate(e.target.value)}
                                        className="w-full bg-transparent text-base font-semibold text-gray-800 focus:outline-none mt-0.5 cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Return */}
                    <div className="p-4 md:p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center shrink-0 mt-0.5">
                                <ArrowRightLeft className="w-4 h-4 text-green-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Return</label>
                                <div className="mt-0.5">
                                    <span className="text-sm text-gray-400 font-medium block">Return</span>
                                    <input
                                        type="date"
                                        value={returnDate}
                                        onChange={(e) => setReturnDate(e.target.value)}
                                        className="w-full bg-transparent text-base font-semibold text-gray-800 focus:outline-none mt-0.5 cursor-pointer"
                                        placeholder="Optional"
                                    />
                                    <span className="text-xs text-gray-400 italic">Optional</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Visa Type */}
                    <div className="p-4 md:p-5">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                                <Globe className="w-4 h-4 text-red-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Visa Type</label>
                                <div className="mt-0.5">
                                    <select
                                        value={visaType}
                                        onChange={(e) => setVisaType(e.target.value)}
                                        className="w-full bg-transparent text-base font-semibold text-gray-800 focus:outline-none cursor-pointer"
                                    >
                                        <option value="Tourist Visa">Tourist Visa</option>
                                        <option value="Business Visa">Business Visa</option>
                                        <option value="Student Visa">Student Visa</option>
                                        <option value="Work Visa">Work Visa</option>
                                    </select>
                                    <select
                                        value={economyClass}
                                        onChange={(e) => setEconomyClass(e.target.value)}
                                        className="w-full bg-transparent text-sm text-gray-500 focus:outline-none cursor-pointer mt-0.5"
                                    >
                                        <option value="Economy">Economy</option>
                                        <option value="Premium Economy">Premium Economy</option>
                                        <option value="Business">Business</option>
                                        <option value="First">First</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search Button - centered below card, matching image style */}
                <div className="flex justify-center pb-4 md:pb-5 pt-1">
                    <button
                        onClick={() => navigate('/visa')}
                        className="bg-[#7A1315] hover:bg-[#5a0e10] text-white font-semibold flex items-center justify-center gap-2.5 rounded-xl shadow-lg transition-all duration-200 active:scale-95 px-8 py-3.5 min-w-[200px]"
                    >
                        <Search className="w-5 h-5" />
                        <span className="text-[15px] tracking-wide">Search Flights</span>
                    </button>
                </div>
            </div>
        </div>
    );
}