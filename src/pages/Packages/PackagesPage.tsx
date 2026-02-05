import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackageFilters from '../../components/Packages/PackageFilters';
import PackageResultCard from '../../components/Packages/PackageResultCard';
import PackagesFooter from '../../components/Packages/PackagesFooter';

import {
    Calendar,
    ChevronRight,
    ChevronLeft,
    ChevronsLeft,
    ChevronsRight
} from 'lucide-react';

const PackagesPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = location.state || {}; // Get passed params

    const [destination, setDestination] = useState(searchParams.destination || "Andaman");
    const [departure, setDeparture] = useState(searchParams.departure || "02 Dec 25");
    const [pax, setPax] = useState(searchParams.pax || "2 Adults 0 child");
    const [filters, setFilters] = useState<any>({
        priceRange: [3000, 20000],
        nights: [1, 15],
        categories: []
    });


    // Mock Data based on screenshots
    const allPackages = [
        { id: '1', title: 'Amazing Andaman Premium', location: 'Included 4stars Hotels', duration: '3N/4D', stayDetails: '3N Port Blair', price: '12791', image: '/packages/package_2.png', stars: 4, priceVal: 12791 },
        { id: '2', title: 'Amazing Andaman Budget', location: 'Included 3stars Hotels', duration: '3N/4D', stayDetails: '3N Port Blair', price: '9791', image: '/packages/package_2.png', stars: 3, priceVal: 9791 },
        { id: '3', title: 'Amazing Andaman Luxury', location: 'Included 5stars Hotels', duration: '3N/4D', stayDetails: '3N Port Blair', price: '18791', image: '/packages/package_2.png', stars: 5, priceVal: 18791 },
        { id: '4', title: 'Tropical Havelock', location: 'Included 4stars Hotels', duration: '4N/5D', stayDetails: '4N Havelock', price: '15000', image: '/packages/package_2.png', stars: 4, priceVal: 15000 },
        { id: '5', title: 'Ross Island Special', location: 'Included 3stars Hotels', duration: '2N/3D', stayDetails: '2N Port Blair', price: '7500', image: '/packages/package_2.png', stars: 3, priceVal: 7500 },
    ];

    const filteredPackages = allPackages.filter(pkg => {
        const matchesCategory = filters.categories.length === 0 || filters.categories.includes(pkg.stars.toString());
        const matchesPrice = pkg.priceVal >= filters.priceRange[0] && pkg.priceVal <= filters.priceRange[1];
        return matchesCategory && matchesPrice;
    });

    const handleFilterChange = (newFilters: any) => {
        setFilters((prev: any) => ({ ...prev, ...newFilters }));
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <PackagesHeader activeService="holiday" />


            {/* Blue Search Header - Exact Measurements */}
            <div className="bg-[#234977] h-[95px] flex items-center">
                <div className="max-w-[1280px] mx-auto w-full px-4">
                    <div className="flex items-end gap-[63px] justify-center w-full">
                        {/* Destination */}
                        <div
                            className="flex flex-col justify-end border-b border-white/50 px-[10px]"
                            style={{ width: '272px', height: '57px' }}
                        >
                            <label className="block text-[10px] text-white/70 uppercase tracking-wider font-medium leading-none mb-1">Destination</label>
                            <div className="flex items-center gap-[16px]">
                                <input
                                    type="text"
                                    value={destination}
                                    onChange={(e) => setDestination(e.target.value)}
                                    className="w-full bg-transparent text-white pb-1 focus:outline-none placeholder-white/40 text-sm"
                                    placeholder="Destination"
                                />
                            </div>

                        </div>

                        {/* Departure */}
                        <div
                            className="flex flex-col justify-end border-b border-white/50 px-[10px]"
                            style={{ width: '229px', height: '57px' }}
                        >
                            <label className="block text-[10px] text-white/70 uppercase tracking-wider font-medium leading-none mb-1">Departure</label>
                            <div className="flex items-center justify-between pb-1" style={{ gap: '119px' }}>
                                <input
                                    type="text"
                                    value={departure}
                                    onChange={(e) => setDeparture(e.target.value)}
                                    className="bg-transparent text-white text-sm whitespace-nowrap focus:outline-none w-[120px]"
                                />
                                <Calendar className="w-4 h-4 text-white shrink-0" />
                            </div>

                        </div>

                        {/* Pax */}
                        <div
                            className="flex flex-col justify-end border-b border-white/50 px-[10px]"
                            style={{ width: '236px', height: '57px' }}
                        >
                            <label className="block text-[10px] text-white/70 uppercase tracking-wider font-medium leading-none mb-1">Pax</label>
                            <div className="flex items-center justify-between pb-1" style={{ gap: '117px' }}>
                                <input
                                    type="text"
                                    value={pax}
                                    onChange={(e) => setPax(e.target.value)}
                                    className="bg-transparent text-white text-sm whitespace-nowrap focus:outline-none w-[120px]"
                                />
                                <div className="w-4 h-4" /> {/* Placeholder for alignment if no icon */}
                            </div>

                        </div>

                        {/* Search Button */}
                        <div className="mb-[-2px]">
                            <button className="bg-white text-[#234977] px-10 py-2.5 rounded-[10px] font-bold hover:bg-white/90 transition-colors h-[48px] flex items-center justify-center">
                                Search
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Breadcrumbs - Positioned below search header */}
            <div className="bg-white py-6">
                <div className="pl-[29px]">
                    <div
                        className="flex items-center gap-[15px] text-sm h-[22px]"
                        style={{ width: '209px' }}
                    >
                        <ChevronLeft
                            className="w-4 h-4 cursor-pointer text-black"
                            onClick={() => navigate('/dashboard')}
                        />
                        <span
                            className="cursor-pointer text-[#60a5fa] hover:text-blue-600 font-medium whitespace-nowrap"
                            onClick={() => navigate('/dashboard')}
                        >
                            Home
                        </span>

                        <span className="text-black font-medium">›</span>
                        <span className="font-medium text-black whitespace-nowrap">Tours & Packages</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-12 gap-6">
                    {/* Sidebar Filters */}
                    <div className="col-span-3">
                        <PackageFilters onFilterChange={handleFilterChange} filters={filters} />
                    </div>

                    {/* Results Grid */}
                    <div className="col-span-9">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-gray-900 font-bold text-sm">Showing 17 Properties in Muscat, Muscat Governorate, Oman</h2>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">Sort By :</span>
                                <select className="text-sm border-none bg-transparent font-medium focus:ring-0 cursor-pointer">
                                    <option>Price (Low to High)</option>
                                    <option>Price (High to Low)</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6">
                            {filteredPackages.map((pkg, idx) => (
                                <PackageResultCard
                                    key={idx}
                                    {...pkg}
                                    onClick={() => navigate(`/packages/${pkg.id}`)}
                                />
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="flex justify-end items-center mt-12 mb-8 pr-4">
                            <div className="flex items-center gap-12 text-[14px] text-[#1A2B48] font-medium bg-white px-8 py-4 rounded-xl border border-gray-100 shadow-sm">
                                <div className="flex items-center gap-4">
                                    <span className="text-[#8995a1]">Items per page : </span>
                                    <div className="border border-gray-200 rounded-[10px] px-6 py-2 bg-white min-w-[70px] text-center text-[#1A2B48] font-bold">10</div>
                                </div>
                                <span className="text-[#8995a1]">0 of 0</span>
                                <div className="flex gap-6 items-center">
                                    <ChevronsLeft className="w-5 h-5 cursor-pointer text-[#8995a1] hover:text-[#0b4a8e] transition-colors" />
                                    <ChevronLeft className="w-5 h-5 cursor-pointer text-[#8995a1] hover:text-[#0b4a8e] transition-colors" />
                                    <ChevronRight className="w-5 h-5 cursor-pointer text-[#8995a1] hover:text-[#0b4a8e] transition-colors" />
                                    <ChevronsRight className="w-5 h-5 cursor-pointer text-[#8995a1] hover:text-[#0b4a8e] transition-colors" />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
            <PackagesFooter />
        </div>
    );
};

export default PackagesPage;
