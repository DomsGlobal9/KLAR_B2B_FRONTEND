import React, { useState } from 'react';
import { MapPin, Search, Calendar, ArrowRightLeft, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MainNavbar from '@/components/layout/Navbar/MainNavbar';

interface VisaSearchSectionProps {
    activeTab?: string;
}

export default function VisaSearchSection({ activeTab = 'visas' }: VisaSearchSectionProps) {
    const navigate = useNavigate();

    // ─── DEBUG LOG ──────────────────────────────────────────────────────────────
    console.log('🔴🔴🔴 VisaSearchSection - Component is rendering!');
    console.log('🔴 Current URL:', window.location.pathname);
    console.log('🔴 Active Tab:', activeTab);

    const [departureCity, setDepartureCity] = useState('');
    const [destinationCity, setDestinationCity] = useState('');
    const [departDate, setDepartDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [visaType, setVisaType] = useState('Tourist Visa');
    const [showDepartPicker, setShowDepartPicker] = useState(false);
    const [showReturnPicker, setShowReturnPicker] = useState(false);

    const handleSearch = () => {
        console.log('🔴🔴🔴 handleSearch - Navigating to /visa/form');
        console.log('🔴 Visa Type:', visaType);
        console.log('🔴 Destination:', destinationCity);
        console.log('🔴 Departure:', departureCity);

        navigate('/visa/form', {
            state: {
                visaType: visaType,
                departureCity: departureCity,
                destinationCity: destinationCity,
                departDate: departDate,
                returnDate: returnDate
            }
        });
    };

    // Get today's date in YYYY-MM-DD format for min date
    const today = new Date().toISOString().split('T')[0];

    // Format date for display (dd/mm/yyyy)
    const formatDateDisplay = (dateString: string) => {
        if (!dateString) return '';
        const parts = dateString.split('-');
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    };

    // Format date for input display (dd/mm/yyyy)
    const formatDateForInput = (dateString: string) => {
        if (!dateString) return '';
        const parts = dateString.split('-');
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    };

    // Handle departure date change from picker
    const handleDepartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setDepartDate(value);
        // If return date exists and is before or equal to new departure date, clear it
        if (returnDate && value >= returnDate) {
            setReturnDate('');
        }
        setShowDepartPicker(false);
    };

    // Handle return date change from picker
    const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Only allow return date if it's after departure date
        if (departDate && value > departDate) {
            setReturnDate(value);
        } else if (!departDate) {
            setReturnDate(value);
        } else {
            alert('Return date must be after departure date');
            setReturnDate('');
        }
        setShowReturnPicker(false);
    };

    return (
        <>
            <div className="flex-1 flex flex-col mt-2 sm:mt-4 relative w-full max-w-5xl mx-auto px-2 sm:px-4">
                {/* Complete Visa Process Guide Heading */}
                <div className="text-center mb-6">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                    </h1>
                </div>

                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    {/* Search fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
                        {/* From */}
                        <div className="px-3 py-3 sm:px-4 sm:py-4">
                            <div className="flex items-start gap-2 sm:gap-2.5">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-wider block">From</label>
                                    <div className="mt-0.5">
                                        <span className="text-[8px] sm:text-[9px] text-gray-400 font-medium block">Departure city</span>
                                        <input
                                            type="text"
                                            value={departureCity}
                                            onChange={(e) => setDepartureCity(e.target.value)}
                                            placeholder="City or airport"
                                            className="w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none placeholder:text-gray-300 mt-0.5"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* To */}
                        <div className="px-3 py-3 sm:px-4 sm:py-4">
                            <div className="flex items-start gap-2 sm:gap-2.5">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-orange-50 flex items-center justify-center shrink-0 mt-0.5">
                                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-wider block">To</label>
                                    <div className="mt-0.5">
                                        <span className="text-[8px] sm:text-[9px] text-gray-400 font-medium block">Destination city</span>
                                        <input
                                            type="text"
                                            value={destinationCity}
                                            onChange={(e) => setDestinationCity(e.target.value)}
                                            placeholder="City or airport"
                                            className="w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none placeholder:text-gray-300 mt-0.5"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Departure */}
                        <div className="px-3 py-3 sm:px-4 sm:py-4">
                            <div className="flex items-start gap-2 sm:gap-2.5">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
                                    <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600" />
                                </div>
                                <div className="flex-1 min-w-0 relative">
                                    <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Departure</label>
                                    <div className="mt-0.5">
                                        <span className="text-[8px] sm:text-[9px] text-gray-400 font-medium block">dd/mm/yyyy</span>
                                        <input
                                            type="text"
                                            value={formatDateForInput(departDate)}
                                            onFocus={() => setShowDepartPicker(true)}
                                            placeholder="dd/mm/yyyy"
                                            className="w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none placeholder:text-gray-300 mt-0.5 cursor-pointer"
                                            readOnly
                                        />
                                        {showDepartPicker && (
                                            <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                                                <input
                                                    type="date"
                                                    value={departDate}
                                                    onChange={handleDepartDateChange}
                                                    min={today}
                                                    className="p-2 text-sm focus:outline-none"
                                                    autoFocus
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Return */}
                        <div className="px-3 py-3 sm:px-4 sm:py-4">
                            <div className="flex items-start gap-2 sm:gap-2.5">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0 mt-0.5">
                                    <ArrowRightLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600" />
                                </div>
                                <div className="flex-1 min-w-0 relative">
                                    <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Return</label>
                                    <div className="mt-0.5">
                                        <span className="text-[8px] sm:text-[9px] text-gray-400 font-medium block">dd/mm/yyyy</span>
                                        <input
                                            type="text"
                                            value={formatDateForInput(returnDate)}
                                            onFocus={() => {
                                                if (departDate) {
                                                    setShowReturnPicker(true);
                                                } else {
                                                    alert('Please select a departure date first');
                                                }
                                            }}
                                            placeholder="dd/mm/yyyy"
                                            className={`w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none placeholder:text-gray-300 mt-0.5 cursor-pointer ${!departDate ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            readOnly
                                        />
                                        {showReturnPicker && (
                                            <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                                                <input
                                                    type="date"
                                                    value={returnDate}
                                                    onChange={handleReturnDateChange}
                                                    min={departDate || today}
                                                    className="p-2 text-sm focus:outline-none"
                                                    autoFocus
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Visa Type */}
                        <div className="px-3 py-3 sm:px-4 sm:py-4">
                            <div className="flex items-start gap-2 sm:gap-2.5">
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                                    <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <label className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Visa Type</label>
                                    <div className="mt-0.5">
                                        <select
                                            value={visaType}
                                            onChange={(e) => setVisaType(e.target.value)}
                                            className="w-full bg-transparent text-xs sm:text-sm font-medium text-gray-800 focus:outline-none cursor-pointer mt-0.5"
                                        >
                                            <option value="Tourist Visa">Tourist Visa</option>
                                            <option value="Business Visa">Business Visa</option>
                                            <option value="Student Visa">Student Visa</option>
                                            <option value="Family Visa">Family Visa</option>
                                            <option value="Group Visa">Group Visa</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search Button */}
                    <div className="flex justify-center py-4 sm:py-5 border-t border-gray-100">
                        <button
                            onClick={handleSearch}
                            className="bg-[#7A1315] hover:bg-[#5a0e10] text-white font-semibold flex items-center justify-center gap-2.5 rounded-xl shadow-lg transition-all duration-200 active:scale-95 px-6 py-2.5 sm:px-10 sm:py-3 min-w-[160px] sm:min-w-[200px] text-sm sm:text-[15px]"
                        >
                            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span className="tracking-wide">Check Requirements </span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
