import { useState, useEffect, useRef } from 'react';
import { Calendar, Search, Loader2, Users, MapPin } from 'lucide-react';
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
      alert('Please fill all required fields (City/Location, Check-in, Check-out).');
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
      destination: hotelId || hotelLocation, // send TJ ID directly when hotel selected
      hotelId: hotelId || undefined,
      destinationCode: hotelDestCode,
      checkin: checkIn,
      checkout: checkOut,
      rooms: rooms,
      countryCode: 'IN',
      currency: 'INR',
    };

    sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    sessionStorage.removeItem('hotelSearchResults');

    try {
      // Initiate background search to warm cache
      searchHotels(apiParams).catch((err) => console.error('Early search initiation failed:', err));

      saveRecentSearch({
        name: hotelLocation,
        type: hotelId ? 'hotel' : 'city',
        checkIn,
        checkOut,
        rooms: rooms,
        destCode: hotelDestCode,
        hotelId: hotelId,
      });

      const roomsStr = encodeRoomsToUrl(rooms);
      const searchUrl = hotelId
        ? `/hotels/${hotelId}?city=${encodeURIComponent(hotelLocation)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`
        : `/hotels/search?city=${encodeURIComponent(hotelLocation)}&destCode=${encodeURIComponent(hotelDestCode)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`;

      navigate(searchUrl, { state: { triggerSearch: true } });
    } catch (error) {
      console.error('Search failed:', error);
      setSearching(false);
    }
  };

  const mmtBoxClass =
    'bg-white rounded-[24px] px-5 py-2 relative hover:shadow-md transition-shadow cursor-pointer w-full min-h-[76px] flex flex-col justify-center shadow-sm';
  const mmtLabelClass =
    'text-[11px] sm:text-[12px] font-bold text-gray-500 tracking-wider mb-1 uppercase flex items-center gap-1';

  return (
    <div className="flex-1 flex flex-col justify-between">
      {/* MOBILE VIEW */}
      <div className="flex flex-col gap-2 relative lg:hidden mt-2 bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
        <div className="space-y-3">
          {/* Location */}
          <div className="relative">
            <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200">
              <HotelAutocomplete
                value={hotelLocation}
                onChange={handleAutocompleteChange}
                placeholder="City, Property or Location"
                className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
              />
              <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none" />
            </div>
            <div className="text-xs text-gray-400 mt-1">e.g. Goa, Taj Palace</div>
          </div>

          {/* Dates */}
          <HotelDateRangePicker
            checkIn={checkIn}
            checkOut={checkOut}
            onSelect={handleDateSelect}
            isMobile={true}
            renderTrigger={(openCheckIn, openCheckOut) => (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div
                    className="bg-white rounded-xl shadow-sm h-[52px] flex items-center px-4 relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 cursor-pointer"
                    onClick={openCheckIn}
                  >
                    <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                    <div className="w-full text-sm font-medium text-gray-700 bg-transparent flex items-center h-full">
                      {new Date(checkIn).toLocaleDateString('en-GB')}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">Check-In</div>
                </div>
                <div>
                  <div
                    className="bg-white rounded-xl shadow-sm h-[52px] flex items-center px-4 relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 cursor-pointer"
                    onClick={openCheckOut}
                  >
                    <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                    <div className="w-full text-sm font-medium text-gray-700 bg-transparent flex items-center h-full">
                      {new Date(checkOut).toLocaleDateString('en-GB')}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">Check-Out</div>
                </div>
              </div>
            )}
          />

          {/* Rooms */}
          <div className="relative">
            <div
              className="bg-white rounded-xl shadow-sm h-[52px] flex items-center px-4 relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 cursor-pointer"
              onClick={(e) => {
                const btn = e.currentTarget.querySelector('button');
                if (btn && e.target !== btn && !btn.contains(e.target as Node)) {
                  btn.click();
                }
              }}
            >
              <Users className="w-5 h-5 text-gray-600 shrink-0 mr-3 pointer-events-none" />
              <div className="pointer-events-auto w-full">
                <RoomGuestSelector
                  rooms={rooms}
                  onChange={setRooms}
                  className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer p-0 border-0 flex items-center"
                />
              </div>
            </div>
            <div className="text-xs text-gray-400 mt-1">Rooms & Guests</div>
          </div>
        </div>

        <div className="flex items-end justify-between mt-4">
          <div className="flex items-center gap-2 text-gray-500 text-[12px] font-medium tracking-wide">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Best deals guaranteed
          </div>
          <button
            onClick={handleHotelSearch}
            disabled={searching}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg whitespace-nowrap"
          >
            {searching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            {searching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* DESKTOP VIEW */}
      <div className="hidden lg:flex flex-col flex-1">
        {/* Spacer to align with Flights trip type selector */}
        <div className="h-[40px] mb-2"></div>
        <div
          className="w-full rounded-2xl p-6"
          style={{
            backgroundColor: '#FAF5F5',
            borderRadius: '16px',
          }}
        >
          {/* 4 Column Layout - Location, Check-In, Check-Out, Rooms & Guests */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-0">
            {/* Location */}
            <div className="border-r border-gray-300 px-3 py-2">
              <div className="mb-1">
                <span className="text-sm font-semibold" style={{ color: '#1F2357' }}>City, Property or Location</span>
              </div>
              <div className="bg-transparent h-[52px] flex items-center relative w-full">
                <HotelAutocomplete
                  value={hotelLocation}
                  onChange={handleAutocompleteChange}
                  placeholder="e.g. Goa, Taj Palace"
                  className="w-full bg-transparent text-lg font-bold text-gray-800 focus:outline-none border-0 h-full !px-3 !pl-10 rounded-xl"
                />
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4.5 h-4.5 text-gray-400 pointer-events-none" />
              </div>
              <div className="text-xs text-gray-400 mt-1">Select a city or property name</div>
            </div>

            {/* Check-In and Check-Out */}
            <HotelDateRangePicker
              checkIn={checkIn}
              checkOut={checkOut}
              onSelect={handleDateSelect}
              isMobile={false}
              wrapperClassName="col-span-1 md:col-span-2"
              renderTrigger={(openCheckIn, openCheckOut) => (
                <div className="grid grid-cols-1 md:grid-cols-2">
                  {/* Check-In */}
                  <div className="border-r border-gray-300 px-3 py-2">
                    <div className="mb-1">
                      <span className="text-sm font-semibold" style={{ color: '#1F2357' }}>Check-In</span>
                      <span className="text-xs text-gray-400 ml-1">▼</span>
                    </div>
                    <div
                      className="bg-transparent h-[52px] flex items-center relative w-full cursor-pointer"
                      onClick={openCheckIn}
                    >
                      <Calendar className="w-4.5 h-4.5 text-gray-400 shrink-0 mr-2.5" />
                      <div className="w-full text-base font-bold text-gray-800 bg-transparent">
                        {checkIn ? new Date(checkIn).toLocaleDateString('en-GB') : "Select date"}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      <span className="font-bold text-sm text-gray-600">
                        {checkIn ? new Date(checkIn + 'T00:00:00').toLocaleString('default', { weekday: 'long' }) : ''}
                      </span>
                    </div>
                  </div>

                  {/* Check-Out */}
                  <div className="border-r border-gray-300 px-3 py-2">
                    <div className="mb-1">
                      <span className="text-sm font-semibold" style={{ color: '#1F2357' }}>Check-Out</span>
                      <span className="text-xs text-gray-400 ml-1">▼</span>
                    </div>
                    <div
                      className="bg-transparent h-[52px] flex items-center relative w-full cursor-pointer"
                      onClick={openCheckOut}
                    >
                      <Calendar className="w-4.5 h-4.5 text-gray-400 shrink-0 mr-2.5" />
                      <div className="w-full text-base font-bold text-gray-800 bg-transparent">
                        {checkOut ? new Date(checkOut).toLocaleDateString('en-GB') : "Select date"}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      <span className="font-bold text-sm text-gray-600">
                        {checkOut ? new Date(checkOut + 'T00:00:00').toLocaleString('default', { weekday: 'long' }) : ''}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            />

            {/* Rooms & Guests */}
            <div className="px-3 py-2">
              <div className="mb-1">
                <span className="text-sm font-semibold" style={{ color: '#1F2357' }}>Rooms & Guests</span>
                <span className="text-xs text-gray-400 ml-1">▼</span>
              </div>
              <div className="relative">
                <div
                  className="bg-transparent h-[52px] flex items-center relative w-full cursor-pointer"
                  onClick={(e) => {
                    const btn = e.currentTarget.querySelector('button');
                    if (btn && e.target !== btn && !btn.contains(e.target as Node)) {
                      btn.click();
                    }
                  }}
                >
                  <Users className="w-4.5 h-4.5 text-gray-400 shrink-0 mr-2.5 pointer-events-none" />
                  <div className="pointer-events-auto w-full">
                    <RoomGuestSelector
                      rooms={rooms}
                      onChange={setRooms}
                      className="w-full text-base font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer p-0 border-0 flex items-center"
                    />
                  </div>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Add rooms & guests
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleHotelSearch}
            disabled={searching}
            className="text-white font-semibold flex items-center gap-2 px-6 py-2.5 sm:px-8 sm:py-3 rounded-xl shadow-lg transition-all duration-200 whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed text-sm sm:text-base"
            style={{
              backgroundColor: '#7C2D4A',
            }}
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
    </div>
  );
}
