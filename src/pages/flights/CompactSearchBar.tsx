import React from 'react';
import { RefreshCw } from 'lucide-react';

const CompactSearchBar: React.FC = () => {
    return (
        <div className="bg-[#E6F0FF] py-4 px-6 mb-6">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
                {/* Search Inputs Display (Mocked for visual) */}
                <div className="flex-1 flex flex-wrap items-center gap-4 text-sm w-full">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Trip Type</span>
                        <span className="font-semibold text-gray-800">One Way</span>
                    </div>

                    <div className="h-8 w-[1px] bg-gray-300 hidden md:block"></div>

                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">From</span>
                        <span className="font-semibold text-gray-800">New Delhi (DEL)</span>
                    </div>

                    <div className="flex items-center justify-center bg-red-500 text-white rounded-full w-6 h-6 shadow-sm">
                        <RefreshCw size={12} />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">To</span>
                        <span className="font-semibold text-gray-800">Bengaluru (BLR)</span>
                    </div>

                    <div className="h-8 w-[1px] bg-gray-300 hidden md:block"></div>

                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Departure</span>
                        <span className="font-semibold text-gray-800">03 Dec 2025</span>
                    </div>

                    <div className="h-8 w-[1px] bg-gray-300 hidden md:block"></div>

                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Return</span>
                        <span className="text-gray-400 italic">--</span>
                    </div>

                    <div className="h-8 w-[1px] bg-gray-300 hidden md:block"></div>

                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Travellers / Class</span>
                        <span className="font-semibold text-gray-800">1 Traveller, Economy</span>
                    </div>
                </div>

                {/* Search Button */}
                <button className="bg-black text-white px-8 py-3 rounded-lg font-bold text-sm hover:bg-gray-800 transition-colors shadow-lg w-full lg:w-auto">
                    Search
                </button>
            </div>
        </div>
    );
};

export default CompactSearchBar;
