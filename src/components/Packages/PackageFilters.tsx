import { Search } from 'lucide-react';
interface PackageFiltersProps {
    onFilterChange: (filters: any) => void;
    filters?: any;
}

const PackageFilters = ({ onFilterChange, filters }: PackageFiltersProps) => {
    return (
        <div className="flex flex-col gap-4 w-full max-w-[280px]">
            {/* Show Offer Price */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#0b4a8e] focus:ring-[#0b4a8e]" />
                    <span className="text-sm font-semibold text-[#1A2B48]">Show Offer Price</span>
                </label>
            </div>

            {/* Currency Selector */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Currency</span>
                    <select className="w-full bg-transparent text-[#1A2B48] font-bold text-sm focus:outline-none border-none p-0 cursor-pointer">
                        <option>₹ INR</option>
                        <option>$ USD</option>
                    </select>
                </div>
            </div>

            {/* Main Filters Container */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
                    <h3 className="font-bold text-[#1A2B48] text-sm">Filters</h3>
                    <button className="text-xs text-[#60a5fa] font-bold hover:text-blue-600">Clear All</button>
                </div>

                {/* Search Input */}
                <div className="relative mb-8">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="location / hotel name"
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm outline-none focus:ring-1 focus:ring-[#0b4a8e]"
                    />
                </div>

                {/* Popular Section */}
                <div className="mb-8">
                    <h3 className="font-bold text-[#1A2B48] mb-4 text-[14px]">Popular</h3>
                    <div className="space-y-4">
                        {[
                            { label: 'Price Low To High', count: 1 },
                            { label: 'Price High To Low', count: 14 },
                            { label: 'Nights Low To High', count: 10 },
                            { label: 'Nights High To Low', count: 2 }
                        ].map((item, idx) => (
                            <label key={idx} className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#0b4a8e] focus:ring-[#0b4a8e]" />
                                    <span className="text-sm text-[#1A2B48] font-medium group-hover:text-[#0b4a8e] transition-colors">{item.label}</span>
                                </div>
                                <span className="text-[12px] text-gray-400 font-medium">({item.count})</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Meal Type */}
                <div className="mb-8">
                    <h3 className="font-bold text-[#1A2B48] mb-4 text-[14px]">Meal Type</h3>
                    <div className="space-y-4">
                        {[
                            { label: 'Room Only', count: 1 },
                            { label: 'Bed and Breakfast', count: 14 },
                            { label: 'Half Board', count: 10 },
                            { label: 'Full Board', count: 3 },
                            { label: 'All Inclusive', count: 4 }
                        ].map((item, idx) => (
                            <label key={idx} className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#0b4a8e] focus:ring-[#0b4a8e]" />
                                    <span className="text-sm text-[#1A2B48] font-medium group-hover:text-[#0b4a8e] transition-colors">{item.label}</span>
                                </div>
                                <span className="text-[12px] text-gray-400 font-medium">({item.count})</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Price Range */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-[#1A2B48] text-[14px]">Price Range</h3>
                        <button
                            onClick={() => onFilterChange({ priceRange: [3000, 20000] })}
                            className="text-[10px] text-gray-400 font-bold uppercase tracking-wider"
                        >
                            Reset
                        </button>
                    </div>
                    <div className="px-2">
                        <input
                            type="range"
                            min="3000"
                            max="30000"
                            value={filters.priceRange[1]}
                            onChange={(e) => onFilterChange({ priceRange: [filters.priceRange[0], parseInt(e.target.value)] })}
                            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0b4a8e]"
                        />
                    </div>
                    <div className="flex justify-between mt-3 px-1">
                        <span className="text-[10px] text-gray-400 font-bold">INR {filters.priceRange[0]}</span>
                        <span className="text-[10px] text-gray-400 font-bold">INR {filters.priceRange[1]}</span>
                    </div>
                </div>

                {/* Nights */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-[#1A2B48] text-[14px]">Nights</h3>
                        <button
                            onClick={() => onFilterChange({ nights: [1, 15] })}
                            className="text-[10px] text-gray-400 font-bold uppercase tracking-wider"
                        >
                            Reset
                        </button>
                    </div>
                    <div className="px-2">
                        <input
                            type="range"
                            min="1"
                            max="15"
                            value={filters.nights[1]}
                            onChange={(e) => onFilterChange({ nights: [filters.nights[0], parseInt(e.target.value)] })}
                            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#0b4a8e]"
                        />
                    </div>
                    <div className="flex justify-between mt-3 px-1">
                        <span className="text-[10px] text-gray-400 font-bold">{filters.nights[0]} Nights</span>
                        <span className="text-[10px] text-gray-400 font-bold">{filters.nights[1]} Nights</span>
                    </div>
                </div>

                {/* Hotel Category */}
                <div className="mb-8">
                    <h3 className="font-bold text-[#1A2B48] mb-4 text-[14px]">Hotel Category</h3>
                    <div className="space-y-4">
                        {[
                            { label: 'All', count: 17, value: 'all' },
                            { label: '3', stars: true, count: 17, value: '3' },
                            { label: '4', stars: true, count: 17, value: '4' },
                            { label: '5', stars: true, count: 17, value: '5' }
                        ].map((item, idx) => (
                            <label key={idx} className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={item.value === 'all' ? filters.categories.length === 0 : filters.categories.includes(item.value)}
                                        onChange={(e) => {
                                            if (item.value === 'all') {
                                                onFilterChange({ categories: [] });
                                            } else {
                                                const newCats = e.target.checked
                                                    ? [...filters.categories, item.value]
                                                    : filters.categories.filter((c: string) => c !== item.value);
                                                onFilterChange({ categories: newCats });
                                            }
                                        }}
                                        className="w-4 h-4 rounded border-gray-300 text-[#0b4a8e] focus:ring-[#0b4a8e]"
                                    />
                                    <span className="text-sm text-[#1A2B48] font-medium group-hover:text-[#0b4a8e] transition-colors flex items-center gap-1">
                                        {item.label} {item.stars && <span className="text-[#FBBF24]">★</span>}
                                    </span>
                                </div>
                                <span className="text-[12px] text-gray-400 font-medium">({item.count})</span>
                            </label>
                        ))}
                    </div>
                    <button className="mt-4 text-[10px] text-[#60a5fa] font-bold uppercase tracking-wider hover:text-blue-600">Show 5 More</button>
                </div>

                {/* Scroll to Top */}
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="w-full py-4 border-2 border-gray-100 rounded-xl text-[#0b4a8e] text-[14px] font-bold flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors shadow-sm"
                >
                    SCROLL TO TOP
                    <span className="text-lg">↑</span>
                </button>
            </div>
        </div>
    );
};

export default PackageFilters;
