import { useState, useEffect } from 'react';
import { Calendar, Search, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HotelAutocomplete from '@/features/hotels/components/HotelAutocomplete';
import DestinationAutocomplete from '@/features/hotels/components/DestinationAutocomplete';
import RoomGuestSelector from '@/features/hotels/components/RoomGuestSelector';
import { config } from '@/config/env.config';
import type { RoomOccupancy } from '@/features/hotels/types/hotelTypes';
import { searchHotels } from '@/features/hotels/services/hotelSearchService';
import { encodeRoomsToUrl, saveRecentSearch } from '@/utils/hotelUtils';

export default function HotelSearchSection() {
    const navigate = useNavigate();
    
    // Default dates: Today and Tomorrow
    const getTodayStr = () => new Date().toISOString().split('T')[0];
    const getTomorrowStr = () => {
        const date = new Date();
        date.setDate(date.getDate() + 1);
        return date.toISOString().split('T')[0];
    };

    const [hotelLocation, setHotelLocation] = useState('');
    const [hotelDestCode, setHotelDestCode] = useState('');
    const [hotelId, setHotelId] = useState<string | undefined>(undefined);
    const [checkIn, setCheckIn] = useState(getTodayStr());
    const [checkOut, setCheckOut] = useState(getTomorrowStr());
    const [bookForGroup] = useState(false);
    const [searching, setSearching] = useState(false);
    const [rooms, setRooms] = useState<RoomOccupancy[]>([
        { numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] },
    ]);

    const handleAutocompleteChange = (loc: string, code: string, hId?: string) => {
        setHotelLocation(loc);
        setHotelDestCode(code);
        setHotelId(hId);
    };

    const handleHotelSearch = async () => {
        if (!hotelLocation || !checkIn || !checkOut) return;
        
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
            destination: hotelLocation,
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

    const inputWrapperClass = "bg-white rounded-xl flex items-center px-4 py-3 shadow-sm h-[52px] w-full relative";

    return (
        <div className="flex-1 mt-5 flex flex-col justify-between">
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1.2fr] gap-4">
                    <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full">
                        {config.dashboardSearchEnabled ? (
                            <HotelAutocomplete
                                value={hotelLocation}
                                onChange={handleAutocompleteChange}
                                placeholder="e.g. Goa, Taj Palace"
                                className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full pl-11 pr-4 rounded-xl"
                            />
                        ) : (
                            <DestinationAutocomplete
                                value={hotelLocation}
                                onChange={handleAutocompleteChange}
                                placeholder="e.g. Goa, Taj Palace"
                                className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full pl-11 pr-4 rounded-xl"
                            />
                        )}
                    </div>

                    <div className={inputWrapperClass}>
                        <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <input
                            type="date"
                            value={checkIn}
                            min={getTodayStr()}
                            onChange={(e) => setCheckIn(e.target.value)}
                            className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                            placeholder="Check-in"
                        />
                    </div>

                    <div className={inputWrapperClass}>
                        <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <input
                            type="date"
                            value={checkOut}
                            min={checkIn || getTodayStr()}
                            onChange={(e) => setCheckOut(e.target.value)}
                            className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                            placeholder="Check-out"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1.2fr] gap-4">
                    <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full">
                        <RoomGuestSelector
                            rooms={rooms}
                            onChange={setRooms}
                            className="w-full bg-transparent px-4 border-0"
                        />
                    </div>
                    <div className="hidden md:block"></div>
                </div>
            </div>

            <div className="flex items-end justify-between mt-6">
                <div className="flex items-center gap-2 text-white/90 text-[12px] font-medium tracking-wide">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    Live prices • Best deals guaranteed
                </div>
                <button
                    onClick={handleHotelSearch}
                    disabled={searching}
                    className="bg-[#E81919] hover:bg-red-700 text-white font-semibold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap min-w-[180px] justify-center"
                >
                    {searching ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Searching...
                        </>
                    ) : (
                        <>
                            <Search className="w-4 h-4" />
                            Search Hotels
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}