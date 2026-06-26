import { useState, useEffect, useRef } from 'react';
import { Calendar, Search, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HotelAutocomplete from '@/features/hotels/components/HotelAutocomplete';
import DestinationAutocomplete from '@/features/hotels/components/DestinationAutocomplete';
import RoomGuestSelector from '@/features/hotels/components/RoomGuestSelector';
import { config } from '@/config/env.config';
import type { RoomOccupancy } from '@/features/hotels/types/hotelTypes';
import { searchHotels } from '@/features/hotels/services/hotelSearchService';
import { encodeRoomsToUrl, saveRecentSearch } from '@/utils/hotelUtils';
import HotelDateRangePicker from '@/features/hotels/components/HotelDateRangePicker';

export default function HotelSearchSection() {
    const navigate = useNavigate();
    
    // Default dates: Tomorrow and Day After
    const getTodayStr = () => new Date().toISOString().split('T')[0];
    const getTomorrowStr = () => {
        const date = new Date();
        date.setDate(date.getDate() + 1);
        return date.toISOString().split('T')[0];
    };
    const getDayAfterStr = (dateStr: string) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return getTomorrowStr();
        date.setDate(date.getDate() + 1);
        return date.toISOString().split('T')[0];
    };

    const [hotelLocation, setHotelLocation] = useState('');
    const [hotelDestCode, setHotelDestCode] = useState('');
    const [hotelId, setHotelId] = useState<string | undefined>(undefined);
    const [checkIn, setCheckIn] = useState(getTomorrowStr());
    const [checkOut, setCheckOut] = useState(getDayAfterStr(getTomorrowStr()));
    const [bookForGroup] = useState(false);
    const [searching, setSearching] = useState(false);
    const [rooms, setRooms] = useState<RoomOccupancy[]>([
        { numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] },
    ]);

    const checkOutRefMobile = useRef<HTMLInputElement>(null);
    const checkOutRefDesktop = useRef<HTMLInputElement>(null);

    const handleAutocompleteChange = (loc: string, code: string, hId?: string) => {
        setHotelLocation(loc);
        setHotelDestCode(code);
        setHotelId(hId);
    };

    const handleDateSelect = (newCheckIn: string, newCheckOut: string) => {
        setCheckIn(newCheckIn);
        setCheckOut(newCheckOut);
    };

    const handleHotelSearch = async () => {
        if (!hotelLocation || !checkIn || !checkOut) {
            alert("Please fill all required fields (City/Location, Check-in, Check-out).");
            return;
        }
        
        setSearching(true);
        const searchParams = {
            location: hotelLocation,
            destinationCode: hotelDestCode,
            checkIn,
            checkOut,
            rooms,
            bookForGroup,
        };

        const apiParams: any = {
            destination: hotelId || hotelLocation,   // send TJ ID directly when hotel selected
            hotelId: hotelId || undefined,
            destinationCode: hotelDestCode,
            checkin: checkIn,
            checkout: checkOut,
            rooms: rooms,
            countryCode: 'IN',
            currency: 'INR'
        };

        sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
        sessionStorage.removeItem('hotelSearchResults');

        try {
            // Initiate background search to warm cache
            searchHotels(apiParams).catch(err => console.error('Early search initiation failed:', err));

            saveRecentSearch({
                name: hotelLocation,
                type: hotelId ? 'hotel' : 'city',
                checkIn,
                checkOut,
                rooms: rooms,
                destCode: hotelDestCode,
                hotelId: hotelId
            });

            const roomsStr = encodeRoomsToUrl(rooms);
            const searchUrl = hotelId
                ? `/hotels/${hotelId}?city=${encodeURIComponent(hotelLocation)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`
                : `/hotels/search?city=${encodeURIComponent(hotelLocation)}&destCode=${encodeURIComponent(hotelDestCode)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`;

            // Add a small delay for the loader effect as requested
            setTimeout(() => {
                navigate(searchUrl, { state: { triggerSearch: true } });
            }, 800);
        } catch (error) {
            console.error('Search failed:', error);
            setSearching(false);
        }
    };

    const mmtBoxClass = "bg-white rounded-[24px] px-5 py-2 relative hover:shadow-md transition-shadow cursor-pointer w-full min-h-[76px] flex flex-col justify-center shadow-sm";
    const mmtLabelClass = "text-[11px] sm:text-[12px] font-bold text-gray-500 tracking-wider mb-1 uppercase flex items-center gap-1";

    return (
        <div className="flex-1 flex flex-col justify-between">
            {/* MOBILE VIEW */}
            <div className="flex flex-col gap-2 relative lg:hidden mt-2">
                <div className="space-y-2">
                    <div className={`${mmtBoxClass} z-50`}>
                        <div className={mmtLabelClass}>CITY, PROPERTY OR LOCATION</div>
                        <HotelAutocomplete
                            value={hotelLocation}
                            onChange={handleAutocompleteChange}
                            placeholder="e.g. Goa, Taj Palace"
                            className="w-full text-base font-bold text-gray-900 bg-transparent focus:outline-none cursor-pointer p-0 border-0"
                        />
                    </div>

                    <HotelDateRangePicker
                        checkIn={checkIn}
                        checkOut={checkOut}
                        onSelect={handleDateSelect}
                        isMobile={true}
                        renderTrigger={(openCheckIn, openCheckOut) => (
                            <div className="flex gap-2 w-full z-40 relative">
                                <div className={`${mmtBoxClass} flex-1`} onClick={openCheckIn}>
                                    <div className={mmtLabelClass}>CHECK-IN</div>
                                    <div className="w-full text-sm font-bold text-gray-900 bg-transparent">{new Date(checkIn).toLocaleDateString('en-GB')}</div>
                                </div>
                                <div className={`${mmtBoxClass} flex-1`} onClick={openCheckOut}>
                                    <div className={mmtLabelClass}>CHECK-OUT</div>
                                    <div className="w-full text-sm font-bold text-gray-900 bg-transparent">{new Date(checkOut).toLocaleDateString('en-GB')}</div>
                                </div>
                            </div>
                        )}
                    />

                    <div 
                        className={`${mmtBoxClass} z-30`}
                        onClick={(e) => {
                            const btn = e.currentTarget.querySelector('button');
                            if (btn && e.target !== btn && !btn.contains(e.target as Node)) {
                                btn.click();
                            }
                        }}
                    >
                        <div className={mmtLabelClass + " pointer-events-none"}>ROOMS & GUESTS</div>
                        <div className="pointer-events-auto w-full">
                            <RoomGuestSelector
                                rooms={rooms}
                                onChange={setRooms}
                                className="w-full text-base font-bold text-gray-900 bg-transparent focus:outline-none cursor-pointer p-0 border-0"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-end justify-between mt-4">
                    <div className="flex items-center gap-2 text-gray-500 text-[12px] font-medium tracking-wide">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        Live prices • Best deals guaranteed
                    </div>
                    <button
                        onClick={handleHotelSearch}
                        disabled={searching}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg whitespace-nowrap"
                    >
                        {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                        {searching ? 'Searching...' : 'Search Hotels'}
                    </button>
                </div>
            </div>

            {/* DESKTOP VIEW */}
            <div className="hidden lg:flex flex-col items-center relative w-full h-full">
                <div
                    className="flex items-center justify-between bg-white relative mx-auto"
                    style={{
                        width: '1050px',
                        height: '140px',
                        borderRadius: '16px',
                        borderWidth: '0.67px',
                        borderColor: '#e5d9c5',
                        marginTop: '22px',
                        boxShadow: '0px 4px 20px rgba(0,0,0,0.05)'
                    }}
                >
                    {/* Location */}
                    <div className="w-1/4 shrink-0 px-6 border-r border-[#e5d9c5] h-[80px] flex items-center">
                        <div className="flex flex-col justify-center h-full w-full">
                            <span className="text-[13px] text-gray-500 font-medium mb-1">City, Property or Location</span>
                            <HotelAutocomplete
                                value={hotelLocation}
                                onChange={handleAutocompleteChange}
                                placeholder="e.g. Goa, Taj Palace"
                                className="!text-[18px] font-semibold !bg-transparent !py-0.5 !px-1 -ml-1 !h-auto !border-none !shadow-none text-[#2c3e50] focus:!outline-none focus:!ring-0 transition-all"
                            />
                        </div>
                    </div>

                    <div className="w-1/2 shrink-0 h-[80px] flex items-center">
                        <HotelDateRangePicker
                            checkIn={checkIn}
                            checkOut={checkOut}
                            onSelect={handleDateSelect}
                            isMobile={false}
                            renderTrigger={(openCheckIn, openCheckOut) => (
                                <div className="w-full flex items-center h-full">
                                    {/* Check-In */}
                                    <div 
                                        className="w-1/2 shrink-0 px-6 border-r border-[#e5d9c5] h-[80px] flex items-center relative hover:bg-gray-50 transition-colors cursor-pointer"
                                        onClick={openCheckIn}
                                    >
                                        <div className="flex flex-col justify-center h-full pointer-events-none">
                                            <span className="text-[13px] text-gray-500 font-medium mb-1">Check-In</span>
                                            <span className="text-[18px] font-semibold text-[#2c3e50]">{new Date(checkIn).toLocaleDateString('en-GB')}</span>
                                            <span className="text-[13px] text-gray-400 mt-1">Select date</span>
                                        </div>
                                    </div>
                                    {/* Check-Out */}
                                    <div 
                                        className="w-1/2 shrink-0 px-6 border-r border-[#e5d9c5] h-[80px] flex items-center relative hover:bg-gray-50 transition-colors cursor-pointer"
                                        onClick={openCheckOut}
                                    >
                                        <div className="flex flex-col justify-center h-full pointer-events-none">
                                            <span className="text-[13px] text-gray-500 font-medium mb-1">Check-Out</span>
                                            <span className="text-[18px] font-semibold text-[#2c3e50]">{new Date(checkOut).toLocaleDateString('en-GB')}</span>
                                            <span className="text-[13px] text-gray-400 mt-1">Select date</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        />
                    </div>

                    {/* Rooms & Guests */}
                    <div 
                        className="w-1/4 shrink-0 px-6 h-[80px] flex items-center relative cursor-pointer"
                        onClick={(e) => {
                            const btn = e.currentTarget.querySelector('button');
                            if (btn && e.target !== btn && !btn.contains(e.target as Node)) {
                                btn.click();
                            }
                        }}
                    >
                        <div className="flex flex-col justify-center h-full w-full pointer-events-none">
                            <span className="text-[13px] text-gray-500 font-medium mb-1 truncate pointer-events-none">Rooms & Guests</span>
                            <div className="pointer-events-auto">
                                <RoomGuestSelector
                                    rooms={rooms}
                                    onChange={setRooms}
                                    className="!text-[18px] font-semibold !bg-transparent !py-0.5 !px-1 -ml-1 !h-auto !border-none !shadow-none text-[#2c3e50] focus:!ring-2 focus:!ring-blue-400 focus:!bg-blue-50/50 focus:rounded-md focus:!outline-none transition-all w-full text-left"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search Button */}
                <button
                    onClick={handleHotelSearch}
                    disabled={searching}
                    className="bg-[#7A1315] hover:bg-[#5a0e10] text-white font-semibold flex items-center justify-center gap-2 rounded-[12px] shadow-lg transition-all duration-200 mx-auto disabled:opacity-70 disabled:cursor-not-allowed"
                    style={{ width: '220px', height: '48px', marginTop: '-24px', position: 'relative', zIndex: 10 }}
                >
                    {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                    <span className="text-[16px]">{searching ? 'Searching...' : 'Search Hotels'}</span>
                </button>
            </div>
        </div>
    );
}