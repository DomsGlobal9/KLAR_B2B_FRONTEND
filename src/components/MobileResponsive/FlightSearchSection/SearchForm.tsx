import React, { useState } from 'react';
import { Calendar, Users, Plane, Plus, X, Shield, CreditCard, Clock } from 'lucide-react';
import OnewayLogo from '../../../../public/logo/OnewayLogo.png';
import Round from '../../../../public/logo/RoundLogo.png';
import Multi from '../../../../public/logo/MultiLogo.png';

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
  const [passengers, setPassengers] = useState(1);
  const [travelClass, setTravelClass] = useState('Economy');
  const [multiCitySegments, setMultiCitySegments] = useState<CitySegment[]>([
    { id: 1, from: '', fromCode: '', via: '', viaCode: '', to: '', toCode: '' }
  ]);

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
        toCode: ''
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

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
      {/* Trip Type Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 mb-5 border border-[#7F0909]/30" style={{ borderWidth: '0.6px' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTripType(tab.id as 'round' | 'oneway' | 'multi')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
              tripType === tab.id
                ? 'bg-[#F5E7E7] text-[#7F0909] border border-[#7F0909]'
                : 'text-gray-400 hover:bg-gray-100'
            }`}
            style={tripType === tab.id ? { borderWidth: '0.6px' } : {}}
          >
            <img 
              src={tab.icon} 
              alt={tab.label} 
              className={`w-4 h-4 object-contain ${
                tripType === tab.id 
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
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">From</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50 mt-1">
              <Plane size={16} className="text-blue-600 mr-2" />
              <input
                type="text"
                placeholder="City"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>
            <input
              type="text"
              placeholder="Code"
              value={fromCode}
              onChange={(e) => setFromCode(e.target.value.toUpperCase())}
              className="w-full mt-1 text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400"
              maxLength={3}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Via</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50 mt-1">
              <Plane size={16} className="text-gray-400 mr-2 rotate-45" />
              <input
                type="text"
                placeholder="City"
                value={via}
                onChange={(e) => setVia(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>
            <input
              type="text"
              placeholder="Code"
              value={viaCode}
              onChange={(e) => setViaCode(e.target.value.toUpperCase())}
              className="w-full mt-1 text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400"
              maxLength={3}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50 mt-1">
              <Plane size={16} className="text-blue-600 mr-2 rotate-90" />
              <input
                type="text"
                placeholder="City"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>
            <input
              type="text"
              placeholder="Code"
              value={toCode}
              onChange={(e) => setToCode(e.target.value.toUpperCase())}
              className="w-full mt-1 text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400"
              maxLength={3}
            />
          </div>
        </div>
      )}

      {/* Multi City View */}
      {tripType === 'multi' && (
        <div className="space-y-4">
          {multiCitySegments.map((segment, index) => (
            <div key={segment.id} className="relative">
              {index > 0 && <div className="border-t border-gray-200 pt-4 mt-4"></div>}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">From</label>
                  <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50 mt-1">
                    <Plane size={16} className="text-blue-600 mr-2" />
                    <input
                      type="text"
                      placeholder="City"
                      value={segment.from}
                      onChange={(e) => updateCitySegment(segment.id, 'from', e.target.value)}
                      className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Code"
                    value={segment.fromCode}
                    onChange={(e) => updateCitySegment(segment.id, 'fromCode', e.target.value.toUpperCase())}
                    className="w-full mt-1 text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400"
                    maxLength={3}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Via</label>
                  <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50 mt-1">
                    <Plane size={16} className="text-gray-400 mr-2 rotate-45" />
                    <input
                      type="text"
                      placeholder="City"
                      value={segment.via}
                      onChange={(e) => updateCitySegment(segment.id, 'via', e.target.value)}
                      className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Code"
                    value={segment.viaCode}
                    onChange={(e) => updateCitySegment(segment.id, 'viaCode', e.target.value.toUpperCase())}
                    className="w-full mt-1 text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400"
                    maxLength={3}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To</label>
                  <div className="flex items-center border border-gray-200 rounded-xl px-3 py-2.5 bg-gray-50 mt-1">
                    <Plane size={16} className="text-blue-600 mr-2 rotate-90" />
                    <input
                      type="text"
                      placeholder="City"
                      value={segment.to}
                      onChange={(e) => updateCitySegment(segment.id, 'to', e.target.value)}
                      className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Code"
                    value={segment.toCode}
                    onChange={(e) => updateCitySegment(segment.id, 'toCode', e.target.value.toUpperCase())}
                    className="w-full mt-1 text-xs text-gray-500 bg-transparent outline-none uppercase placeholder:text-gray-400"
                    maxLength={3}
                  />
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
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Departure</label>
          <div className="flex items-center border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 mt-1">
            <Calendar size={16} className="text-blue-600 mr-3" />
            <input
              type="date"
              value={departDate}
              onChange={(e) => setDepartDate(e.target.value)}
              className="bg-transparent outline-none flex-1 text-sm text-gray-700"
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {formatDate(departDate)}
          </div>
        </div>
        {(tripType === 'round') && (
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Return</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 mt-1">
              <Calendar size={16} className="text-blue-600 mr-3" />
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700"
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {formatDate(returnDate)}
            </div>
          </div>
        )}
      </div>

      {/* TRAVELLERS & CLASS */}
      <div className="mt-4">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Travellers & Class</label>
        <div className="flex items-center border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 mt-1">
          <Users size={16} className="text-blue-600 mr-3" />
          <div className="flex items-center justify-between flex-1">
            <span className="text-sm text-gray-700">
              {passengers} {passengers === 1 ? 'Adult' : 'Adults'}, {travelClass}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPassengers(Math.max(1, passengers - 1))}
                className="w-6 h-6 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
              >
                -
              </button>
              <span className="font-semibold text-gray-800 w-4 text-center text-sm">
                {passengers}
              </span>
              <button
                onClick={() => setPassengers(Math.min(9, passengers + 1))}
                className="w-6 h-6 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-bold hover:bg-gray-300 transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Button */}
      <button className="w-full mt-5 bg-blue-600 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors duration-200">
        Search Flights
      </button>

      {/* Bottom Features - Best Price, Flexible Booking, Secure Payments */}
      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center mb-1">
            <Shield size={18} className="text-green-600" />
          </div>
          <span className="text-xs font-semibold text-gray-700">Best Price</span>
          <span className="text-[10px] text-gray-400">Guarantee</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-1">
            <CreditCard size={18} className="text-blue-600" />
          </div>
          <span className="text-xs font-semibold text-gray-700">Flexible</span>
          <span className="text-[10px] text-gray-400">Booking</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center mb-1">
            <Clock size={18} className="text-purple-600" />
          </div>
          <span className="text-xs font-semibold text-gray-700">Secure</span>
          <span className="text-[10px] text-gray-400">Payments</span>
        </div>
      </div>
    </div>
  );
};

export default SearchForm;