import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Users,
  Search,
  Info,
  Clock,
  Minus,
  Plus,
  Loader2,
  X,
  Calendar,
  Upload,
} from 'lucide-react';
import airportData from 'airport-codes/airports.json';
import { searchInsurancePackages } from '@/api/insuranceService.api';

// --- ISO Country Setup ---
import countries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
countries.registerLocale(enLocale);

// --- Types ---
export interface Airport {
  city: string;
  code: string;
  country: string;
  countryIso: string;
  name: string;
}

type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

interface Traveller {
  dob: string;
  age: string;
}

interface FormData {
  destination: string;
  destinationCode: string;
  startDate: string;
  endDate: string;
  travellerDetails: Traveller[];
  region: string;
  duration: string;
  coverageDuration: string;
}

/**
 * UPDATED SEARCH LOGIC:
 * Filters the global airport database and extracts the 2-letter ISO country code.
 */
const searchAirports = async (query: string): Promise<Airport[]> => {
  if (!query) return [];
  const lowerQuery = query.toLowerCase();

  const results = (airportData as any[])
    .filter((a) => {
      const cityName = (a.city || '').toLowerCase();
      const airportName = (a.name || '').toLowerCase();
      const iataCode = (a.iata || '').toLowerCase();

      return (
        iataCode.includes(lowerQuery) ||
        cityName.includes(lowerQuery) ||
        airportName.includes(lowerQuery)
      );
    })
    .slice(0, 15)
    .map((a) => {
      const iso2 = countries.getAlpha2Code(a.country, 'en');

      return {
        city: a.city || '',
        code: a.iata || '',
        country: a.country || '',
        countryIso: iso2 || 'UN',
        name: a.name || '',
      };
    });

  return results;
};

// --- Autocomplete Component ---
const AirportAutocomplete: React.FC<{
  value: string;
  onSelect: (airport: Airport) => void;
  placeholder?: string;
}> = ({ value, onSelect, placeholder = 'Destination' }) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuery(value), [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node))
        setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.length > 1) {
      setLoading(true);
      const data = await searchAirports(text);
      setSuggestions(data);
      setIsOpen(true);
      setLoading(false);
    } else {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <MapPin size={20} />
        </div>
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all shadow-sm"
        />
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
      </div>

      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-in slide-in-from-top-2 duration-200">
          <div className="bg-[#1A2B3D] text-white px-5 py-2 flex justify-between items-center text-xs font-medium">
            <span>Search international cities or airports</span>
            <X
              size={14}
              className="cursor-pointer opacity-70 hover:opacity-100"
              onClick={() => setIsOpen(false)}
            />
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="p-10 flex justify-center">
                <Loader2 className="animate-spin text-blue-500" />
              </div>
            ) : suggestions.length > 0 ? (
              suggestions.map((airport) => (
                <div
                  key={`${airport.code}-${airport.countryIso}`}
                  onClick={() => {
                    onSelect(airport);
                    setIsOpen(false);
                  }}
                  className="px-5 py-4 hover:bg-blue-50 cursor-pointer flex items-start gap-4 transition-colors group border-b border-gray-50 last:border-0"
                >
                  <div className="mt-1 bg-blue-100 p-2 rounded-full text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <MapPin size={16} fill="currentColor" fillOpacity={0.2} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{airport.city}</span>
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                        {airport.code}
                      </span>
                      <span className="ml-auto text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold">
                        {airport.countryIso}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{airport.name}</p>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight mt-1">
                      {airport.country}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400 text-sm italic">
                No matching results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- Main Form Component ---
const InsuranceSearchSection: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('International');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    destination: '',
    destinationCode: '',
    startDate: '',
    endDate: '',
    travellerDetails: [{ dob: '', age: '22' }],
    region: '',
    duration: '',
    coverageDuration: '',
  });

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAirportSelect = (airport: Airport) => {
    setFormData((prev) => ({
      ...prev,
      destination: `${airport.city} (${airport.code})`,
      destinationCode: airport.countryIso,
    }));
  };

  const calculateAge = (dob: string, refDate: string): string => {
    if (!dob) return "";
    const birthDate = new Date(dob);
    const targetDate = refDate ? new Date(refDate) : new Date();
    let age = targetDate.getFullYear() - birthDate.getFullYear();
    const m = targetDate.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && targetDate.getDate() < birthDate.getDate())) age--;
    return age.toString();
  };

  const handleTravellerCountChange = (count: number) => {
    let newDetails = [...formData.travellerDetails];
    if (count > newDetails.length) {
      for (let i = newDetails.length; i < count; i++) {
        newDetails.push({ dob: '', age: '22' });
      }
    } else {
      newDetails = newDetails.slice(0, count);
    }
    setFormData({ ...formData, travellerDetails: newDetails });
  };

  const updateTraveller = (index: number, field: keyof Traveller, value: string) => {
    const newDetails = [...formData.travellerDetails];
    newDetails[index][field] = value;
    if (field === 'dob' && value) {
      newDetails[index].age = calculateAge(value, formData.startDate);
    }
    setFormData({ ...formData, travellerDetails: newDetails });
  };

  const buildIsqPayload = () => {
    let ictValue = activeTab === 'Students' ? 'STUDENT' : activeTab;

    const baseIsq: any = {
      sd: formData.startDate,
      cd: formData.coverageDuration || '180',
      ict: ictValue,
      isc: {
        iri: [{ rkey: formData.destinationCode || 'US', rt: 'COUNTRY' }],
      },
      iti: formData.travellerDetails.map(t => ({ age: parseInt(t.age || "22") })),
    };

    if (activeTab !== 'Students') {
      baseIsq.ed = formData.endDate;
    }

    return { isq: baseIsq };
  };

  const handleSearch = async () => {
    if (!formData.startDate) {
      alert('Please select a start date.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = buildIsqPayload();
      const response = await searchInsurancePackages(payload);
      console.log("289 InsuranceSearchSection - Search Response:", response);

      if (response) {
        navigate('/insurance/search', { state: response });
      }
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please check your data and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderForm = () => {
    switch (activeTab) {
      case 'Annual Multi Trip':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">
                Where are you travelling?
              </p>
              <CustomRadioGroup
                options={['Worldwide', 'Worldwide excl US & Canada']}
                active={formData.region}
                onChange={(val: string) => handleInputChange('region', val)}
              />
            </div>
            <div>
              <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">
                Max trip duration <Info size={16} />
              </p>
              <CustomRadioGroup
                options={['30 Days', '45 Days', '60 Days', '90 Days']}
                active={formData.duration}
                onChange={(val: string) => handleInputChange('duration', val)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DateInput
                label="Start Date"
                value={formData.startDate}
                onChange={(val) => handleInputChange('startDate', val)}
              />
              <DateInput
                label="End Date"
                value={formData.endDate}
                onChange={(val) => handleInputChange('endDate', val)}
              />
              <div className="md:col-span-2">
                <TravellerSelector
                  travellerDetails={formData.travellerDetails}
                  onTravellerCountChange={handleTravellerCountChange}
                  onUpdateTraveller={updateTraveller}
                  showDropdown={showTravellerDropdown}
                  setShowDropdown={setShowTravellerDropdown}
                />
              </div>
            </div>
          </div>
        );

      case 'Students':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DateInput
                label="Start Date"
                value={formData.startDate}
                onChange={(val) => handleInputChange('startDate', val)}
              />
              <div className="relative">
                <div className="absolute left-4 top-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider z-10">
                  Coverage Period
                </div>
                <Clock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <select
                  value={formData.coverageDuration}
                  onChange={(e) => handleInputChange('coverageDuration', e.target.value)}
                  className="w-full bg-[#F3F5F7] p-4 pl-12 pt-7 rounded-2xl outline-none appearance-none font-medium text-gray-800"
                >
                  <option value="30">1 Month</option>
                  <option value="180">6 Months</option>
                  <option value="365">1 Year</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <TravellerSelector
                  travellerDetails={formData.travellerDetails}
                  onTravellerCountChange={handleTravellerCountChange}
                  onUpdateTraveller={updateTraveller}
                  showDropdown={showTravellerDropdown}
                  setShowDropdown={setShowTravellerDropdown}
                  label="No. of Students"
                />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <div className="md:col-span-2">
              <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
            </div>
            <DateInput
              label="Start Date"
              value={formData.startDate}
              onChange={(val) => handleInputChange('startDate', val)}
            />
            <DateInput
              label="End Date"
              value={formData.endDate}
              onChange={(val) => handleInputChange('endDate', val)}
            />
            <div className="md:col-span-2">
              <TravellerSelector
                travellerDetails={formData.travellerDetails}
                onTravellerCountChange={handleTravellerCountChange}
                onUpdateTraveller={updateTraveller}
                showDropdown={showTravellerDropdown}
                setShowDropdown={setShowTravellerDropdown}
                label={activeTab === 'Group' ? 'No. of Members' : 'No. of Travelers'}
              />
            </div>
          </div>
        );
    }
  };

  const renderDesktopForm = () => {
    switch (activeTab) {
      case 'Annual Multi Trip':
        return (
          <>
            <div className="w-[20%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Region</span>
                <select
                  value={formData.region}
                  onChange={(e) => handleInputChange('region', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none appearance-none"
                >
                  <option value="">Select Region</option>
                  <option value="Worldwide">Worldwide</option>
                  <option value="Worldwide excl US & Canada">Excl US & CA</option>
                </select>
              </div>
            </div>
            <div className="w-[20%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Duration</span>
                <select
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none appearance-none"
                >
                  <option value="">Select Duration</option>
                  <option value="30 Days">30 Days</option>
                  <option value="45 Days">45 Days</option>
                  <option value="60 Days">60 Days</option>
                  <option value="90 Days">90 Days</option>
                </select>
              </div>
            </div>
            <div className="w-[20%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Start Date</span>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none"
                />
              </div>
            </div>
            <div className="w-[20%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">End Date</span>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleInputChange('endDate', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none"
                />
              </div>
            </div>
            <div className="w-[20%] px-4 h-[80px] flex items-center">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Travellers</span>
                <TravellerSelector
                  travellerDetails={formData.travellerDetails}
                  onTravellerCountChange={handleTravellerCountChange}
                  onUpdateTraveller={updateTraveller}
                  showDropdown={showTravellerDropdown}
                  setShowDropdown={setShowTravellerDropdown}
                  label="Travellers"
                />
              </div>
            </div>
          </>
        );

      case 'Students':
        return (
          <>
            <div className="w-[25%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Destination</span>
                <AirportAutocomplete 
                  value={formData.destination} 
                  onSelect={handleAirportSelect} 
                  placeholder="Where to?" 
                />
              </div>
            </div>
            <div className="w-[25%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Start Date</span>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none"
                />
              </div>
            </div>
            <div className="w-[25%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Coverage Period</span>
                <select
                  value={formData.coverageDuration}
                  onChange={(e) => handleInputChange('coverageDuration', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none appearance-none"
                >
                  <option value="30">1 Month</option>
                  <option value="180">6 Months</option>
                  <option value="365">1 Year</option>
                </select>
              </div>
            </div>
            <div className="w-[25%] px-4 h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Students</span>
                <TravellerSelector
                  travellerDetails={formData.travellerDetails}
                  onTravellerCountChange={handleTravellerCountChange}
                  onUpdateTraveller={updateTraveller}
                  showDropdown={showTravellerDropdown}
                  setShowDropdown={setShowTravellerDropdown}
                  label="Students"
                />
              </div>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="w-[28%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Destination</span>
                <AirportAutocomplete 
                  value={formData.destination} 
                  onSelect={handleAirportSelect} 
                  placeholder="Where to?" 
                />
              </div>
            </div>
            <div className="w-[24%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">Start Date</span>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none cursor-pointer"
                />
              </div>
            </div>
            <div className="w-[24%] px-4 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">End Date</span>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleInputChange('endDate', e.target.value)}
                  className="w-full bg-transparent text-[16px] font-semibold text-[#2c3e50] outline-none cursor-pointer"
                />
              </div>
            </div>
            <div className="w-[24%] px-4 h-[80px] flex items-center relative">
              <div className="flex flex-col justify-center h-full w-full">
                <span className="text-[13px] text-gray-500 font-medium mb-1">{activeTab === 'Group' ? 'Members' : 'Travellers'}</span>
                <TravellerSelector
                  travellerDetails={formData.travellerDetails}
                  onTravellerCountChange={handleTravellerCountChange}
                  onUpdateTraveller={updateTraveller}
                  showDropdown={showTravellerDropdown}
                  setShowDropdown={setShowTravellerDropdown}
                  label={activeTab === 'Group' ? 'Members' : 'Travellers'}
                />
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col mt-4 relative">
      {/* MOBILE VIEW */}
      <div className="flex flex-col relative md:hidden mt-2">
        <div className="flex items-center gap-4 mb-4 overflow-x-auto pb-2">
          {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
            <label key={tab} className="flex items-center gap-2 cursor-pointer group whitespace-nowrap">
              <div className="relative flex items-center justify-center">
                <input
                  type="radio"
                  checked={activeTab === tab}
                  onChange={() => setActiveTab(tab)}
                  className="w-5 h-5 appearance-none border-2 border-gray-300 rounded-full checked:border-red-500 transition-all cursor-pointer"
                />
                {activeTab === tab && (
                  <div className="absolute w-2.5 h-2.5 bg-red-500 rounded-full" />
                )}
              </div>
              <span className={`text-sm font-medium transition-colors ${activeTab === tab ? 'text-gray-900' : 'text-gray-500'}`}>
                {tab}
              </span>
            </label>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            {renderForm()}
            <button
                onClick={handleSearch}
                disabled={isSubmitting}
                className="w-full mt-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-70 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all active:scale-95"
            >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
                Search Insurance
            </button>
        </div>
      </div>

      {/* DESKTOP VIEW */}
      <div className="hidden md:flex flex-col items-center relative w-full h-full">
        {/* Insurance Mode Selection */}
        <div className="flex items-center gap-6 mb-2 w-[1050px] mx-auto mt-4">
            {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
                <label key={tab} className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative flex items-center justify-center">
                        <input
                            type="radio"
                            checked={activeTab === tab}
                            onChange={() => setActiveTab(tab)}
                            className="w-4 h-4 appearance-none border border-gray-400 rounded-full checked:border-blue-600 transition-all cursor-pointer"
                        />
                        {activeTab === tab && (
                            <div className="absolute w-2 h-2 bg-blue-600 rounded-full" />
                        )}
                    </div>
                    <span className={`text-[13px] font-semibold transition-colors ${activeTab === tab ? 'text-[#2c3e50]' : 'text-gray-500 hover:text-gray-800'}`}>
                        {tab}
                    </span>
                </label>
            ))}
        </div>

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
            <div className="w-full flex items-center h-[80px]">
                {renderDesktopForm()}
            </div>
        </div>

        {/* Search Button */}
        <button
            onClick={handleSearch}
            disabled={isSubmitting}
            className="bg-[#7A1315] hover:bg-[#5a0e10] text-white font-semibold flex items-center justify-center gap-2 rounded-[12px] shadow-lg transition-all duration-200 mx-auto disabled:opacity-70 disabled:cursor-not-allowed"
            style={{ width: '220px', height: '48px', marginTop: '-24px', position: 'relative', zIndex: 10 }}
        >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
            <span className="text-[16px]">Search Insurance</span>
        </button>
      </div>
    </div>
  );
};

// --- UI Sub-components ---

const DateInput = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="relative group">
    <div className="absolute left-4 top-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider z-10">
      {label}
    </div>
    <Calendar className="absolute left-4 top-[65%] -translate-y-1/2 text-gray-400" size={18} />
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#F3F5F7] p-4 pl-12 pt-7 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all font-medium"
    />
  </div>
);

const CustomRadioGroup = ({ options, active, onChange }: any) => (
  <div className="flex flex-wrap gap-8 mt-3 mb-6">
    {options.map((opt: string) => (
      <label key={opt} className="flex items-center gap-3 cursor-pointer group">
        <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center transition-all group-hover:border-white">
          <div
            className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${active === opt ? 'scale-100' : 'scale-0'}`}
          />
        </div>
        <span className="text-white text-base font-medium">{opt}</span>
        <input
          type="radio"
          className="hidden"
          checked={active === opt}
          onChange={() => onChange(opt)}
        />
      </label>
    ))}
  </div>
);

// --- New Traveller Selector Component ---
const TravellerSelector: React.FC<{
  travellerDetails: Traveller[];
  onTravellerCountChange: (count: number) => void;
  onUpdateTraveller: (index: number, field: keyof Traveller, value: string) => void;
  showDropdown: boolean;
  setShowDropdown: (show: boolean) => void;
  label?: string;
}> = ({ 
  travellerDetails, 
  onTravellerCountChange, 
  onUpdateTraveller, 
  showDropdown, 
  setShowDropdown,
  label = "Travellers"
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setShowDropdown]);

  const handlePassportUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // TODO: Implement passport OCR/parsing logic
      alert('Passport upload feature coming soon!');
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div 
        onClick={() => setShowDropdown(!showDropdown)}
        className="w-full bg-[#F3F5F7] p-4 rounded-2xl flex items-center justify-between cursor-pointer border-2 border-transparent hover:border-blue-400 transition-all"
      >
        <div className="flex items-center gap-3">
          <Users className="text-gray-400" size={20} />
          <span className="text-gray-700 font-medium">
            {travellerDetails.length} {label}
          </span>
        </div>
        <Search size={18} className="text-gray-400" />
      </div>

      {showDropdown && (
        <div className="absolute z-[110] left-0 right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 animate-in slide-in-from-top-2 duration-200">
          <div className="flex justify-between items-center mb-6">
            <span className="font-bold text-gray-800 text-lg flex items-center gap-2">
              <Users size={20}/> Select {label}
            </span>
            <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-gray-50">
              <button 
                onClick={() => onTravellerCountChange(Math.max(1, travellerDetails.length - 1))} 
                className="text-gray-500 hover:text-red-600 transition-colors"
              >
                <Minus size={18}/>
              </button>
              <span className="font-bold w-6 text-center">{travellerDetails.length}</span>
              <button 
                onClick={() => onTravellerCountChange(travellerDetails.length + 1)} 
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                <Plus size={18}/>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[400px] overflow-y-auto pr-2">
            {travellerDetails.map((traveller, index) => (
              <div key={index} className="space-y-3 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                <p className="text-xs font-bold text-blue-600 uppercase">
                  {label.slice(0, -1)} {index + 1}
                </p>
                
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  {/* Option 1: Date of Birth Picker */}
                  <div className="flex-1">
                    <input 
                      type="date" 
                      value={traveller.dob}
                      onChange={(e) => onUpdateTraveller(index, 'dob', e.target.value)}
                      className="w-full bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="Date of Birth"
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-gray-400">OR</span>
                  </div>

                  {/* Option 2: Age Dropdown */}
                  <div className="flex-1">
                    <select 
                      value={traveller.age}
                      onChange={(e) => onUpdateTraveller(index, 'age', e.target.value)}
                      className="w-full bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Select Age</option>
                      {[...Array(120)].map((_, i) => (
                        <option key={i} value={i + 1}>{i + 1} years</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Show calculated age if DOB is provided */}
                {traveller.dob && traveller.age && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Age calculated: {traveller.age} years
                  </p>
                )}
              </div>
            ))}

            {/* Passport Upload Section */}
            <div 
              className="border-2 border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:bg-blue-50 transition-colors cursor-pointer group"
              onClick={() => document.getElementById('passport-upload-input')?.click()}
            >
              <div className="bg-gray-100 p-3 rounded-full text-gray-500 group-hover:bg-blue-600 group-hover:text-white transition-all mb-2">
                <Upload size={20} />
              </div>
              <p className="text-sm font-bold text-gray-700">Prefer to upload passports?</p>
              <p className="text-[10px] text-gray-400">This will auto-fill traveller info</p>
              <input 
                type="file" 
                id="passport-upload-input"
                className="hidden" 
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handlePassportUpload}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button 
              onClick={() => setShowDropdown(false)}
              className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsuranceSearchSection;