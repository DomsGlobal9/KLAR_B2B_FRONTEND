import React, { useState } from 'react';

import FlightHeader from '../OnewayFareCard/FlightHeader';
import FareSelectionGrid from '../OnewayFareCard/FareSelectionGrid';
import { Star } from 'lucide-react';
import FareSummary from './FareSummary';
import BottomNav from '@/components/MobileResponsive/DashboardPage/BottomNav';

const FareSelectionPage: React.FC = () => {
    const [selectedFare, setSelectedFare] = useState<string | null>(null);

    const handleFareSelect = (fareType: string) => {
        setSelectedFare(fareType);
        console.log(`Selected fare: ${fareType}`);
    };

    return (
        <div className="block md:hidden lg:hidden min-h-screen bg-gray-50 p-3 sm:p-4 pb-24">
            <div className="max-w-5xl mx-auto">
                {/* Back Button */}
                <button
                    className="flex items-center text-gray-600 hover:text-gray-800 mb-3 sm:mb-4 transition-colors"
                    onClick={() => console.log('Back clicked')}
                >
                    <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    <span className="text-lg sm:text-xl font-medium">Select Fare</span>
                </button>

                {/* Flight Header */}
                <FlightHeader />

                {/* Fare Selection Section */}
                <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                    <div className="mb-3 sm:mb-4 text-center">
                        <h3 className="text-base sm:text-lg font-bold text-gray-800">Choose Your Fare</h3>
                        <p className="text-xs sm:text-sm text-gray-500">Compare and select the fare that suits you best.</p>
                    </div>

                    {/* Divider with Star in middle */}
                    <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                        <div className="flex-1 h-[2px] bg-[#D4AF37]"></div>
                        <Star size={14} className="text-[#D4AF37] fill-[#D4AF37]" />
                        <div className="flex-1 h-[2px] bg-[#D4AF37]"></div>
                    </div>

                    <FareSelectionGrid onFareSelect={handleFareSelect} />
                </div>

                {/* Fare Summary */}
                <FareSummary totalFare={''} />
            </div>
            <BottomNav />
        </div>
    );
};

export default FareSelectionPage;