import React, { useEffect, useState } from 'react';
import { Calendar, Users, Plane, Plus, X, Shield, CreditCard, Clock } from 'lucide-react';
import OnewayLogo from '../../../../public/logo/OnewayLogo.png';
import Round from '../../../../public/logo/RoundLogo.png';
import Multi from '../../../../public/logo/MultiLogo.png';
import Arrow from '../../../../public/logo/Arrow.png';
import SearchLogo from '../../../../public/logo/si_inflight-line.png';
import BestPrice from '../../../../public/logo/BestPrice.png';
import Flexible from '../../../../public/logo/Flexible.png';
import Secure from '../../../../public/logo/Secure.png';

interface SearchFormProps {
  tripType: 'round' | 'oneway' | 'multi';
  setTripType: (type: 'round' | 'oneway' | 'multi') => void;
}

interface CitySegment {
  id: number;
  from: string;
  fromCode: string;
  via: string;
  viaCode: string;
  to: string;
  toCode: string;
  date?: string;
}

const SearchForm: React.FC<SearchFormProps> = ({ tripType, setTripType }) => {
  const [from, setFrom] = useState('');
  const [fromCode, setFromCode] = useState('');
  const [via, setVia] = useState('');
  const [viaCode, setViaCode] = useState('');
  const [to, setTo] = useState('');
  const [toCode, setToCode] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState({
    adults: 1,
    children: 0,
    infants: 0
  });
  const [travelClass, setTravelClass] = useState('Economy');
  const [multiCitySegments, setMultiCitySegments] = useState<CitySegment[]>([
    { id: 1, from: '', fromCode: '', via: '', viaCode: '', to: '', toCode: '', date: '' }
  ]);
  const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);

  const totalPassengers = passengers.adults + passengers.children + passengers.infants;

  const addCitySegment = () => {
    if (multiCitySegments.length < 5) {
      const newId = multiCitySegments.length + 1;
      setMultiCitySegments([...multiCitySegments, {
        id: newId,
        from: '',
        fromCode: '',
        via: '',
        viaCode: '',
        to: '',
        toCode: '',
        date: ''
      }]);
    }
  };

  const removeCitySegment = (id: number) => {
    if (multiCitySegments.length > 1) {
      setMultiCitySegments(multiCitySegments.filter(segment => segment.id !== id));
    }
  };

  const updateCitySegment = (id: number, field: keyof CitySegment, value: string) => {
    setMultiCitySegments(multiCitySegments.map(segment =>
      segment.id === id ? { ...segment, [field]: value } : segment
    ));
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  // Tab configuration with logos
  const tabs = [
    { id: 'oneway', label: 'One Way', icon: OnewayLogo },
    { id: 'round', label: 'Round Trip', icon: Round },
    { id: 'multi', label: 'Multi City', icon: Multi },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showTravellerDropdown && !target.closest('.traveller-dropdown')) {
        setShowTravellerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTravellerDropdown]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
      {/* Trip Type Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 mb-5 border border-[#7F0909]/30" style={{ borderWidth: '0.6px' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTripType(tab.id as 'round' | 'oneway' | 'multi')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${tripType === tab.id
              ? 'bg-[#F5E7E7] text-[#7F0909] border border-[#7F0909]'
              : 'text-gray-400 hover:bg-gray-100'
              }`}
            style={tripType === tab.id ? { borderWidth: '0.6px' } : {}}
          >
            <img
              src={tab.icon}
              alt={tab.label}
              className={`w-4 h-4 object-contain ${tripType === tab.id
                ? 'filter brightness-0 saturate-100 invert-[20%] sepia-[80%] saturate-[1000%] hue-rotate-[320deg]'
                : 'filter grayscale opacity-50'
                }`}
            />
            {tab.label}
          </button>
        ))}
      </div>

      {/* FROM - VIA - TO Row - Only for One Way and Round Trip */}
      {(tripType === 'oneway' || tripType === 'round') && (
        <div className="space-y-4">
          {/* FROM Field */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">From</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 mt-1">
              <Plane size={18} className="text-[#7F0909] mr-3" />
              <input
                type="text"
                placeholder="New Delhi"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                placeholder="DEL"
                value={fromCode}
                onChange={(e) => setFromCode(e.target.value.toUpperCase())}
                className="text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400 w-12"
                maxLength={3}
              />
              <span className="text-xs text-gray-400">|</span>
              <input
                type="text"
                placeholder="Indira Gandhi Int..."
                className="text-xs text-gray-500 bg-transparent outline-none flex-1 placeholder:text-gray-400"
                readOnly
              />
            </div>
          </div>

          {/* Arrow Icon Between From and To */}
          <div className="flex justify-center -my-1">
            <img src={Arrow} alt="arrow" className="w-8 h-8 object-contain" />
          </div>

          {/* TO Field */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 mt-1">
              <Plane size={18} className="text-[#7F0909] mr-3 rotate-90" />
              <input
                type="text"
                placeholder="Dubai"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                placeholder="DXB"
                value={toCode}
                onChange={(e) => setToCode(e.target.value.toUpperCase())}
                className="text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400 w-12"
                maxLength={3}
              />
              <span className="text-xs text-gray-400">|</span>
              <input
                type="text"
                placeholder="Dubai International..."
                className="text-xs text-gray-500 bg-transparent outline-none flex-1 placeholder:text-gray-400"
                readOnly
              />
            </div>
          </div>
        </div>
      )}

      {/* Multi City View */}
      {tripType === 'multi' && (
        <div className="space-y-4">
          {multiCitySegments.map((segment, index) => (
            <div key={segment.id} className="relative">
              {index > 0 && <div className="border-t border-gray-200 pt-4 mt-4"></div>}

              <div className="space-y-3">
                {/* FROM Field */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">From</label>
                  <div className="flex items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 mt-1">
                    <Plane size={18} className="text-[#7F0909] mr-3" />
                    <input
                      type="text"
                      placeholder="New Delhi"
                      value={segment.from}
                      onChange={(e) => updateCitySegment(segment.id, 'from', e.target.value)}
                      className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="DEL"
                      value={segment.fromCode}
                      onChange={(e) => updateCitySegment(segment.id, 'fromCode', e.target.value.toUpperCase())}
                      className="text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400 w-12"
                      maxLength={3}
                    />
                    <span className="text-xs text-gray-400">|</span>
                    <input
                      type="text"
                      placeholder="Indira Gandhi Int..."
                      className="text-xs text-gray-500 bg-transparent outline-none flex-1 placeholder:text-gray-400"
                      readOnly
                    />
                  </div>
                </div>

                {/* Arrow Icon */}
                <div className="flex justify-center -my-1">
                  <img src={Arrow} alt="arrow" className="w-8 h-8 object-contain" />
                </div>

                {/* TO Field */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To</label>
                  <div className="flex items-center border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 mt-1">
                    <Plane size={18} className="text-[#7F0909] mr-3 rotate-90" />
                    <input
                      type="text"
                      placeholder="Dubai"
                      value={segment.to}
                      onChange={(e) => updateCitySegment(segment.id, 'to', e.target.value)}
                      className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      placeholder="DXB"
                      value={segment.toCode}
                      onChange={(e) => updateCitySegment(segment.id, 'toCode', e.target.value.toUpperCase())}
                      className="text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400 w-12"
                      maxLength={3}
                    />
                    <span className="text-xs text-gray-400">|</span>
                    <input
                      type="text"
                      placeholder="Dubai International..."
                      className="text-xs text-gray-500 bg-transparent outline-none flex-1 placeholder:text-gray-400"
                      readOnly
                    />
                  </div>
                </div>

                {/* Departure Date for each segment */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Departure Date</label>
                  <div className="flex items-center border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 mt-1">
                    <Calendar size={16} className="text-[#7F0909] mr-3" />
                    <input
                      type="date"
                      value={segment.date || ''}
                      onChange={(e) => updateCitySegment(segment.id, 'date' as any, e.target.value)}
                      className="bg-transparent outline-none flex-1 text-sm text-gray-700"
                      placeholder="Select date"
                    />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {segment.date ? formatDate(segment.date) : ''}
                  </div>
                </div>
              </div>

              {multiCitySegments.length > 1 && (
                <button
                  onClick={() => removeCitySegment(segment.id)}
                  className="absolute -right-2 -top-2 p-1 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
                >
                  <X size={14} className="text-red-500" />
                </button>
              )}
            </div>
          ))}

          <button
            onClick={addCitySegment}
            className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors mt-2"
          >
            <Plus size={18} />
            Add Another City
          </button>
        </div>
      )}

      {/* DEPARTURE & RETURN Dates */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Departure Date</label>
          <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 mt-1">
            <Calendar size={14} className="text-[#7F0909] mr-2" />
            <input
              type="date"
              value={departDate}
              onChange={(e) => setDepartDate(e.target.value)}
              className="bg-transparent outline-none flex-1 text-sm text-gray-700"
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {departDate ? formatDate(departDate) : 'dd-mm-yyyy'}
          </div>
        </div>
        {(tripType === 'round') && (
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Return Date</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 mt-1">
              <Calendar size={14} className="text-[#7F0909] mr-2" />
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700"
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {returnDate ? formatDate(returnDate) : 'dd-mm-yyyy'}
            </div>
          </div>
        )}
      </div>

      {/* TRAVELLERS & CLASS */}
      <div className="mt-4 traveller-dropdown relative">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Travellers & Class</label>

        {/* Dropdown Trigger */}
        <div
          className="flex items-center border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 mt-1 cursor-pointer"
          onClick={() => setShowTravellerDropdown(!showTravellerDropdown)}
        >
          <Users size={16} className="text-[#7F0909] mr-3" />
          <div className="flex items-center justify-between flex-1">
            <span className="text-sm text-gray-700">
              {passengers.adults + passengers.children + passengers.infants} Traveller
              {passengers.adults + passengers.children + passengers.infants !== 1 ? 's' : ''} · {travelClass}
            </span>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${showTravellerDropdown ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Dropdown Content */}
        {showTravellerDropdown && (
          <div className="border border-gray-200 rounded-xl p-4 bg-white mt-2 shadow-lg absolute z-50 w-full left-0">
            {/* Traveller Types */}
            <div className="space-y-3">
              {/* Adults */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">Adults</span>
                  <span className="text-xs text-gray-400 ml-2">(12+ yrs)</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPassengers(prev => ({ ...prev, adults: Math.max(1, prev.adults - 1) }))}
                    className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
                  >
                    -
                  </button>
                  <span className="font-semibold text-gray-800 w-5 text-center text-sm">
                    {passengers.adults}
                  </span>
                  <button
                    onClick={() => setPassengers(prev => ({ ...prev, adults: Math.min(9, prev.adults + 1) }))}
                    className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Children */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">Children</span>
                  <span className="text-xs text-gray-400 ml-2">(2-11 yrs)</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPassengers(prev => ({ ...prev, children: Math.max(0, prev.children - 1) }))}
                    className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
                  >
                    -
                  </button>
                  <span className="font-semibold text-gray-800 w-5 text-center text-sm">
                    {passengers.children}
                  </span>
                  <button
                    onClick={() => setPassengers(prev => ({ ...prev, children: Math.min(8, prev.children + 1) }))}
                    className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Infants */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">Infants</span>
                  <span className="text-xs text-gray-400 ml-2">(0-2 yrs)</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPassengers(prev => ({ ...prev, infants: Math.max(0, prev.infants - 1) }))}
                    className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
                  >
                    -
                  </button>
                  <span className="font-semibold text-gray-800 w-5 text-center text-sm">
                    {passengers.infants}
                  </span>
                  <button
                    onClick={() => setPassengers(prev => ({ ...prev, infants: Math.min(8, prev.infants + 1) }))}
                    className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200 my-3"></div>

            {/* Class Selection & Total */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Total:</span>
                <span className="text-sm text-gray-700">
                  {passengers.adults + passengers.children + passengers.infants}
                </span>
                <span className="text-gray-300">|</span>
                <select
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value)}
                  className="text-sm text-gray-700 bg-transparent outline-none cursor-pointer focus:ring-0 border-0"
                >
                  <option value="Economy">Economy</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business</option>
                  <option value="First Class">First Class</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search Button */}
      <button className="w-full mt-5 bg-[#7F0909] text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center gap-3">
        <span>Search Flights</span>
        <img src={SearchLogo} alt="search" className="w-7 h-7 object-contain" />
      </button>

      {/* Bottom Features - Best Price, Flexible Booking, Secure Payments */}
      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-200">
        <div className="flex flex-col items-center text-center">
          <img src={BestPrice} alt="Best Price" className="w-6 h-6 object-contain mb-1" />
          <span className="text-xs font-semibold text-gray-700">Best Price</span>
          <span className="text-xs font-semibold text-gray-700">Guarantee</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <img src={Flexible} alt="Flexible" className="w-6 h-6 object-contain mb-1" />
          <span className="text-xs font-semibold text-gray-700">Flexible</span>
          <span className="text-xs font-semibold text-gray-700">Booking</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <img src={Secure} alt="Secure" className="w-6 h-6 object-contain mb-1" />
          <span className="text-xs font-semibold text-gray-700">Secure</span>
          <span className="text-xs font-semibold text-gray-700">Payments</span>
        </div>
      </div>
    </div>
  );
};

export default SearchForm;