import { useSearchParams } from 'react-router-dom';
import { MapPin, Calendar, Users, Search } from 'lucide-react';

export default function ToursSearchPageHeader() {
  const [searchParams, setSearchParams] = useSearchParams();

  // --- Dynamic Search Values from URL Params (with fallbacks mapped to your new keys) ---
  const fromLocation = searchParams.get('from') || 'Mumbai , India';
  const toLocation = searchParams.get('location') || searchParams.get('to') || 'Goa , India';
  const departureDate = searchParams.get('departure') || searchParams.get('departureDate') || '2026-05-13';
  const returnDate = searchParams.get('return') || searchParams.get('returnDate') || '2026-05-15';
  const guests = searchParams.get('guests') || '1';

  // Format dates from YYYY-MM-DD to DD/MM/YYYY for presentation display if necessary, 
  // but to keep input type="date" working cleanly, we handle standard raw values.
  const handleParamChange = (key: string, value: string) => {
    setSearchParams((prev) => {
      prev.set(key, value);
      return prev;
    });
  };

  return (
    <div className="w-full bg-[#FAF8F6] py-6 px-4 md:px-8 font-sans">
      <div className="w-full mx-auto">
        {/* Main Wrapper Box matching your target mockup design perfectly */}
        <div className="w-full border border-[#D0D4EC] rounded-xl p-3 md:p-4 bg-white shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 lg:gap-2">
          
          {/* --- FROM COLUMN --- */}
          <div className="flex-1 min-w-[150px] bg-[#F7F9FC] border border-[#E9EFF6] rounded-md px-3 py-2 flex flex-col justify-center">
            <label className="text-[10px] uppercase font-bold text-[#7A869A] tracking-wider mb-1">
              From
            </label>
            <div className="flex items-center gap-1.5 text-gray-900 w-full">
              <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <input
                type="text"
                placeholder="From city"
                value={fromLocation}
                onChange={(e) => handleParamChange('from', e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-black placeholder-gray-400 focus:outline-none border-0 p-0"
              />
            </div>
          </div>

          {/* --- TO COLUMN --- */}
          <div className="flex-1 min-w-[150px] bg-[#F7F9FC] border border-[#E9EFF6] rounded-md px-3 py-2 flex flex-col justify-center">
            <label className="text-[10px] uppercase font-bold text-[#7A869A] tracking-wider mb-1">
              To
            </label>
            <div className="flex items-center gap-1.5 text-gray-900 w-full">
              <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <input
                type="text"
                placeholder="Search destination"
                value={toLocation}
                onChange={(e) => handleParamChange('location', e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-black placeholder-gray-400 focus:outline-none border-0 p-0"
              />
            </div>
          </div>

          {/* --- DEPART DATE COLUMN --- */}
          <div className="flex-1 min-w-[140px] bg-[#F7F9FC] border border-[#E9EFF6] rounded-md px-3 py-2 flex flex-col justify-center">
            <label className="text-[10px] uppercase font-bold text-[#7A869A] tracking-wider mb-1">
              Depart Date
            </label>
            <div className="flex items-center gap-1.5 text-gray-900 w-full relative">
              <Calendar className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <input
                type="date"
                value={departureDate}
                onChange={(e) => handleParamChange('checkIn', e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-black focus:outline-none border-0 p-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60"
              />
            </div>
          </div>

          {/* --- RETURN DATE COLUMN --- */}
          <div className="flex-1 min-w-[140px] bg-[#F7F9FC] border border-[#E9EFF6] rounded-md px-3 py-2 flex flex-col justify-center">
            <label className="text-[10px] uppercase font-bold text-[#7A869A] tracking-wider mb-1">
              Return Date
            </label>
            <div className="flex items-center gap-1.5 text-gray-900 w-full relative">
              <Calendar className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <input
                type="date"
                value={returnDate}
                onChange={(e) => handleParamChange('checkOut', e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-black focus:outline-none border-0 p-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60"
              />
            </div>
          </div>

          {/* --- NO OF TRAVELLERS COLUMN --- */}
          <div className="flex-1 min-w-[140px] bg-[#F7F9FC] border border-[#E9EFF6] rounded-md px-3 py-2 flex flex-col justify-center">
            <label className="text-[10px] uppercase font-bold text-[#7A869A] tracking-wider mb-1">
              No of Travellers
            </label>
            <div className="flex items-center gap-1.5 text-gray-900 w-full">
              <Users className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <input
                type="number"
                min="1"
                value={guests}
                onChange={(e) => handleParamChange('guests', e.target.value)}
                className="w-12 bg-transparent text-sm font-bold text-black focus:outline-none border-0 p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-sm font-bold text-black ml-[-12px]">Adult</span>
            </div>
          </div>

          {/* --- ACTION SEARCH BUTTON --- */}
          <div className="flex-1 lg:flex-none w-full lg:w-auto shrink-0 pt-1 lg:pt-0 pl-1">
            <button className="w-full lg:w-auto flex items-center justify-center bg-[#FCD68A] hover:bg-[#E2BE78] text-[#1E244B] font-bold text-sm px-6 py-4 rounded-xl shadow-[0_2px_6px_rgba(252,214,138,0.2)] transition-colors duration-150 whitespace-nowrap border border-[#FAD078]">
              Check Packages
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}