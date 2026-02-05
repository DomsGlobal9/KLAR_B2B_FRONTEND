import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import {
    ChevronLeft,
    ChevronDown,
    MapPin,
    Calendar,
    Star,
    Building2,
    CalendarDays
} from 'lucide-react';

const PackageDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [openDay, setOpenDay] = useState<number | null>(1);

    // Search Bar State (Matching Search Page)
    const [destination, setDestination] = useState("Andaman");
    const [departure, setDeparture] = useState("02 Dec 25");
    const [pax, setPax] = useState("2 Adults 0 child");

    const toggleDay = (day: number) => {
        setOpenDay(openDay === day ? null : day);
    };

    // Mock Detail Data from screenshots
    const packageDetail = {
        id: id || '1',
        title: 'Amazing Andaman',
        durationText: '3 Nights | 4 Days',
        stayContext: '(3N) In Port Blair',
        price: '11979',
        hotel: {
            name: 'The Pearl Port Blair, Managed by HHI Hotels',
            stars: 5,
            location: 'Port Blair, Andaman & Nicobar Islands, India',
            dates: '22 Dec-2025 - 25 Dec-2025',
            roomType: 'Standard',
            mealPlan: 'Breakfast included',
            roomIncluded: true,
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        },
        images: [
            '/packages/package_2.png',
            '/packages/package_2.png',
            '/packages/package_2.png',
            '/packages/package_2.png',
            '/packages/package_2.png',
            '/packages/package_2.png',
            '/packages/package_2.png',
            '/packages/package_2.png'
        ],
        itinerary: [
            { day: 1, date: '22 Dec, 2025', title: "Arrival at Port Blair - Entry Garden - Corbyn's Cellular Jail - Light and Sound Show" },
            { day: 2, date: '23 Dec, 2025', title: 'Port Blair - Havelock by Island Cruise - Radhanagar Beach' },
            { day: 3, date: '24 Dec, 2025', title: 'Port Blair - Havelock Island - Port Blair' },
            { day: 4, date: '25 Dec, 2025', title: 'Departure' }
        ],
        exclusions: [
            'Airfare',
            'Personal expenses like telephone, laundry, drinks',
            'Camera fees and additional sightseeing',
            'Any service not mentioned above'
        ]
    };

    return (
        <div className="min-h-screen bg-[#F9FBFF] flex flex-col font-[Poppins]">
            <PackagesHeader activeService="holiday" />

            {/* Blue Search Header - Synchronized with Search Page (1280px) */}
            <div className="bg-[#234977] h-[95px] flex items-center">
                <div className="max-w-[1280px] mx-auto w-full px-8 text-white">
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
                                <div className="w-4 h-4" />
                            </div>
                        </div>

                        {/* Search Button */}
                        <div className="mb-[-2px]">
                            <button
                                onClick={() => navigate('/packages/search', { state: { destination, departure, pax } })}
                                className="bg-white text-[#234977] px-10 py-2.5 rounded-[10px] font-bold hover:bg-white/90 transition-colors h-[48px] flex items-center justify-center"
                            >
                                Search
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Breadcrumb Segment - White Bar Style */}
            <div className="bg-white py-6 border-b border-gray-100 mb-6">
                <div className="max-w-[1280px] mx-auto w-full px-8">
                    <div className="flex items-center gap-2 text-[14px]">
                        <ChevronLeft className="w-4 h-4 cursor-pointer text-black" onClick={() => navigate(-1)} />
                        <span className="cursor-pointer text-[#60a5fa] hover:text-blue-600 font-medium whitespace-nowrap" onClick={() => navigate('/dashboard')}>Home</span>
                        <span className="text-black font-medium">›</span>
                        <span className="cursor-pointer text-[#60a5fa] hover:text-blue-600 font-medium whitespace-nowrap" onClick={() => navigate('/packages/search')}>Tours & Packages</span>
                        <span className="text-black font-medium">›</span>
                        <span className="text-black font-medium">{packageDetail.title}</span>
                    </div>
                </div>
            </div>

            {/* Main Content Area - Calibrated for 1280px Screens */}
            <div className="max-w-[1280px] mx-auto w-full px-8 pb-12">
                {/* Body Wrapper with subtle offset to match high-fidelity indent */}
                <div className="relative" style={{ left: '17px', maxWidth: '1190px' }}>
                    {/* Title Section */}
                    <div className="mb-8">
                        <h1 className="text-[32px] font-bold text-black mb-1">{packageDetail.title}</h1>
                        <div className="flex items-center gap-2">
                            <span className="text-[18px] font-medium text-black">{packageDetail.durationText}</span>
                            <div className="w-[1.5px] h-6 bg-black mx-2" />
                            <span className="text-[18px] text-[#8E8E8E]">{packageDetail.stayContext}</span>
                        </div>
                    </div>

                    {/* Gallery Grid - Precisely sized for 1280px viewport */}
                    <div
                        className="space-y-2 mb-8 rounded-[8px] overflow-hidden"
                        style={{ width: '100%', height: '547px' }}
                    >
                        {/* Top Row: 3 Images */}
                        <div className="grid grid-cols-3 gap-2 h-[320px]">
                            {packageDetail.images.slice(0, 3).map((img, i) => (
                                <div key={i} className="overflow-hidden">
                                    <img src={img} className="w-full h-full object-cover" alt={`Gallery ${i + 1}`} />
                                </div>
                            ))}
                        </div>
                        {/* Bottom Row: 5 Images */}
                        <div className="grid grid-cols-5 gap-2 h-[219px]">
                            {packageDetail.images.slice(3, 7).map((img, i) => (
                                <div key={i + 3} className="overflow-hidden">
                                    <img src={img} className="w-full h-full object-cover" alt={`Gallery ${i + 4}`} />
                                </div>
                            ))}
                            <div className="overflow-hidden relative">
                                <img src={packageDetail.images[7]} className="w-full h-full object-cover" alt="Gallery 8" />
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-[16px] font-bold cursor-pointer">
                                    View All
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-8">
                        {/* Left Column: Details */}
                        <div className="flex-grow space-y-8">
                            {/* Hotel Section */}
                            <div
                                className="bg-white rounded-[10px] border border-[#E5E7EB] overflow-hidden shadow-sm"
                                style={{ width: '820px', minHeight: '324px', padding: '10px' }}
                            >
                                <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center gap-3">
                                    <Building2 className="w-6 h-6 text-black" />
                                    <h2 className="text-[20px] font-bold text-black">Hotel</h2>
                                </div>
                                <div className="p-4 flex flex-col gap-[10px]">
                                    <p className="text-[14px] font-bold text-black">{packageDetail.hotel.location}</p>
                                    <div className="border border-[#E5E7EB] rounded-[10px] p-4 flex gap-[10px] hover:shadow-md transition-shadow">
                                        <div className="w-[180px] h-[140px] rounded-[8px] overflow-hidden flex-shrink-0">
                                            <img src={packageDetail.hotel.image} className="w-full h-full object-cover" alt="Hotel" />
                                        </div>
                                        <div className="flex-grow">
                                            <div className="flex items-center gap-1 mb-1">
                                                <h3 className="text-[16px] font-bold text-black">{packageDetail.hotel.name}</h3>
                                                <div className="flex text-[#FBBF24]">
                                                    {[...Array(packageDetail.hotel.stars)].map((_, i) => (
                                                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-[#8E8E8E] text-[13px] mb-4">
                                                <CalendarDays className="w-4 h-4" />
                                                <span>{packageDetail.hotel.dates}</span>
                                            </div>
                                            <div className="bg-[#F3F4F6] rounded-[8px] p-5 grid grid-cols-2 gap-y-4 gap-x-12">
                                                <div>
                                                    <p className="text-[13px] text-black font-bold mb-1">Room Type: <span className="font-normal text-[#4A4A4A]">{packageDetail.hotel.roomType}</span></p>
                                                </div>
                                                <div className="hidden"></div>
                                                <div>
                                                    <p className="text-[13px] text-black font-bold mb-1">Meal Plan: <span className="font-normal text-[#4A4A4A]">{packageDetail.hotel.mealPlan}</span></p>
                                                </div>
                                                <div className="hidden"></div>
                                                <div>
                                                    <p className="text-[13px] text-black font-bold">Room Included: <span className="font-normal text-[#4A4A4A]">{packageDetail.hotel.roomIncluded ? 'Yes' : 'No'}</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Itinerary Section */}
                            <div
                                className="bg-white rounded-[10px] border border-[#E5E7EB] overflow-hidden shadow-sm flex flex-col"
                                style={{ width: '820px', minHeight: '234px', gap: '7.68px' }}
                            >
                                <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center gap-3">
                                    <MapPin className="w-6 h-6 text-black" />
                                    <h2 className="text-[20px] font-bold text-black">Day Wise Itinerary</h2>
                                </div>
                                <div className="px-6 py-8 flex flex-col gap-0 relative">
                                    {/* Vertical Timeline Line */}
                                    <div className="absolute left-[85px] top-[50px] bottom-[50px] w-[2px] bg-[#2B4D7E]"></div>

                                    {packageDetail.itinerary.map((item) => (
                                        <div key={item.day} className="flex items-start gap-8 mb-8 last:mb-0 relative">
                                            <div className="w-[60px] flex flex-col items-end pt-1">
                                                <span className="text-[16px] font-bold text-[#2B4D7E]">Day {item.day}</span>
                                                <span className="text-[11px] text-[#8E8E8E] whitespace-nowrap">{item.date}</span>
                                            </div>

                                            {/* Timeline Marker */}
                                            <div className="relative z-10 mt-2">
                                                <div className="w-6 h-6 rounded-full border-2 border-[#2B4D7E] bg-white flex items-center justify-center">
                                                    <div className="w-3 h-3 rounded-full bg-[#2B4D7E]"></div>
                                                </div>
                                            </div>

                                            <div className="flex-grow pt-1">
                                                <button
                                                    onClick={() => toggleDay(item.day)}
                                                    className="w-full flex items-center justify-between group"
                                                >
                                                    <span className="text-[14px] font-medium text-black text-left group-hover:text-[#2B4D7E] transition-colors">
                                                        {item.title}
                                                    </span>
                                                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${openDay === item.day ? 'rotate-180' : ''}`} />
                                                </button>
                                                {openDay === item.day && (
                                                    <div className="mt-4 text-[13px] text-[#4A4A4A] leading-relaxed bg-[#F9FBFF] p-4 rounded-md">
                                                        Detailed description of activities for Day {item.day} goes here. Visitors will enjoy local attractions and comfortable stays.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Exclusions Section */}
                            <div
                                className="bg-white rounded-[8px] border-[1px] border-[#E0E0E0] overflow-hidden shadow-[0px_0px_8px_0px_#00000040]"
                                style={{ width: '820px', height: '187px', padding: '10px' }}
                            >
                                <div className="px-6 py-4 border-b border-[#E5E7EB]">
                                    <h2 className="text-[16px] font-bold text-black">Exclusions</h2>
                                </div>
                                <div className="p-6 flex flex-col gap-[10px]">
                                    <ul className="space-y-4">
                                        {packageDetail.exclusions.map((item, i) => (
                                            <li key={i} className="flex items-start gap-3 text-[14px] text-black">
                                                <span className="text-[#FF0000] font-bold mt-0.5">✕</span>
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Sidebar */}
                        <div
                            className="flex flex-col flex-shrink-0"
                            style={{ width: '330px', minHeight: '436px', gap: '9px' }}
                        >
                            <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0px_4px_16px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col h-full">
                                <div className="p-7 flex flex-col gap-6 flex-grow">
                                    <h2 className="text-[24px] font-bold text-[#1A2B48]">Booking Details</h2>

                                    <div className="space-y-3">
                                        {/* Date Selector */}
                                        <div className="bg-[#F7F8FA] border-[1px] border-[#1B2B4833] rounded-[10px] p-5 relative">
                                            <p className="text-[#1A2B48] text-[20px] font-medium mb-4">Select Date</p>
                                            <div className="flex justify-between items-center">
                                                <span className="text-[#1A2B48] text-[18px]">22 Dec-2025</span>
                                                <Calendar className="w-5 h-5 text-[#1A2B48]" />
                                            </div>
                                        </div>

                                        {/* PAX Selector */}
                                        <div className="bg-[#F7F8FA] border-[1px] border-[#1B2B4833] rounded-[10px] p-5">
                                            <p className="text-[#1A2B48] text-[20px] font-medium mb-4">Pay</p>
                                            <div className="flex justify-between items-center">
                                                <span className="text-[#1A2B48] text-[18px]">2 Adults , 0 Child</span>
                                                <button className="text-[#1A2B48] text-[18px] font-medium hover:underline">Edit</button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-end pt-4">
                                        <div>
                                            <p className="text-[#1A2B48] text-[20px] font-medium">Total Amount:</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[#1A2B48] text-[24px] font-bold leading-none mb-1">{packageDetail.price}</p>
                                            <p className="text-[#B5B5B5] text-[14px]">Per person</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-2 pb-2">
                                    <button
                                        className="w-full bg-[#234977] text-white py-4 text-[22px] font-semibold hover:bg-[#1E3A5F] transition-colors rounded-[8px] flex items-center justify-center"
                                        style={{ height: '59px' }}
                                    >
                                        Submit Your Inquiry
                                    </button>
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

export default PackageDetailPage;

