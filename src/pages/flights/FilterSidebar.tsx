import React, { useState } from 'react';
import { Filter, ChevronUp, ArrowUp } from 'lucide-react';

interface FilterSidebarProps {
    onStopFetching?: () => void;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ onStopFetching }) => {
    const [priceRange, setPriceRange] = useState(50000);

    const handleScrollTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (onStopFetching) {
            onStopFetching();
        }
    };

    return (
        <div className="w-full bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Filter className="w-4 h-4" /> Filters
                </h3>
                <button className="text-xs font-semibold text-red-600 hover:text-red-700 tracking-wide uppercase">Reset</button>
            </div>

            {/* Stops */}
            <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-semibold text-gray-700">Stops</h4>
                    <ChevronUp className="w-3 h-3 text-gray-400" />
                </div>
                <div className="space-y-1">
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" className="rounded text-indigo-600" />
                        <span className="text-sm text-gray-600">Non-stop</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" className="rounded text-indigo-600" />
                        <span className="text-sm text-gray-600">1 Stop</span>
                    </label>
                </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Price Range</h4>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>₹ 0</span>
                    <span>₹ {priceRange.toLocaleString()}</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="100000"
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
            </div>

            {/* Airlines */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-gray-700">Airlines</h4>
                    <ChevronUp className="w-3 h-3 text-gray-400" />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" className="rounded text-indigo-600" />
                            <span className="text-sm text-gray-600">Air India</span>
                        </label>
                        <span className="text-xs text-gray-400">₹ 4,500</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" className="rounded text-indigo-600" />
                            <span className="text-sm text-gray-600">Indigo</span>
                        </label>
                        <span className="text-xs text-gray-400">₹ 2,100</span>
                    </div>
                </div>
            </div>

            <button
                onClick={handleScrollTop}
                className="w-full mt-4 flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md text-xs text-gray-600 font-medium hover:bg-gray-50 transition-colors uppercase"
            >
                Scroll To Top <ArrowUp className="w-3 h-3 ml-2" />
            </button>
        </div>
    );
};

export default FilterSidebar;
