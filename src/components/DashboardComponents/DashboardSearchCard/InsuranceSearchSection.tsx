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
} from 'lucide-react';
import airportData from 'airport-codes/airports.json';
import { searchInsurancePackages } from '@/api/insuranceService.api';

// --- ISO Country Setup ---
import countries from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';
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
  travellers: number;
  region: string;
  duration: string;
  coverageDuration: string;
  travellerDetails: Traveller[];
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
      // Ensure we have valid data to check against
      const cityName = (a.city || '').toLowerCase();
      const airportName = (a.name || '').toLowerCase();
      const iataCode = (a.iata || '').toLowerCase();

      return (
        iataCode.includes(lowerQuery) ||
        cityName.includes(lowerQuery) ||
        airportName.includes(lowerQuery)
      );
    })
    .slice(0, 15) // Slightly more results for better variety
    .map((a) => {
      // Determine the ISO-2 code (e.g., 'US', 'GB', 'FR')
      // If the library fails to find a code, it defaults to a generic placeholder or empty
      const iso2 = countries.getAlpha2Code(a.country, 'en');

      return {
        city: a.city || '',
        code: a.iata || '',
        country: a.country || '',
        countryIso: iso2 || 'UN', // Fallback to 'UN' (Unknown) if not found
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
    travellers: 1,
    // age: 24,
    region: 'Worldwide excl US & Canada',
    duration: '45 Days',
    coverageDuration: '180',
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

  const calculateAge = (dob: string): string => {
  if (!dob) return "";
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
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
    newDetails[index].age = calculateAge(value);
  }
  setFormData({ ...formData, travellerDetails: newDetails });
};

  // const buildIsqPayload = () => {
  //   let ictValue = activeTab;
  //   if (activeTab === 'Students') ictValue = 'STUDENT' as any;

  //   const baseIsq: any = {
  //     sd: formData.startDate,
  //     cd: formData.coverageDuration || '180',
  //     ict: ictValue,
  //     isc: {
  //       iri: [{ rkey: formData.destinationCode || 'US', rt: 'COUNTRY' }],
  //     },
  //     iti: Array.from({ length: formData.travellers }).map(() => ({ age: Number(formData.age) })),
  //   };

  //   if (activeTab !== 'Students') {
  //     baseIsq.ed = formData.endDate;
  //   }

  //   return { isq: baseIsq };
  // };


  const buildIsqPayload = () => {
  let ictValue = activeTab === 'Students' ? 'STUDENT' : activeTab;

  const baseIsq: any = {
    sd: formData.startDate,
    cd: formData.coverageDuration || '180',
    ict: ictValue,
    isc: {
      iri: [{ rkey: formData.destinationCode || 'US', rt: 'COUNTRY' }],
    },
    // Map the dynamic array to the API format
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




{/* <div className="md:col-span-2 relative">
  {/* The Trigger Button */}
  <div 
    onClick={() => setShowTravellerDropdown(!showTravellerDropdown)}
    className="w-full bg-[#F3F5F7] p-4 rounded-2xl flex items-center justify-between cursor-pointer border-2 border-transparent hover:border-blue-400 transition-all"
  >
    <div className="flex items-center gap-3">
      <Users className="text-gray-400" size={20} />
      <span className="text-gray-700 font-medium">{formData.travellerDetails.length} Traveller(s)</span>
    </div>
    <Search size={18} className="text-gray-400" />
  </div>

  {/* The Dropdown Menu */}
  {showTravellerDropdown && (
    <div className="absolute z-[110] left-0 right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <span className="font-bold text-gray-800 text-lg">Select Travellers</span>
        <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-gray-50">
          <button onClick={() => handleTravellerCountChange(Math.max(1, formData.travellerDetails.length - 1))} className="text-gray-500 hover:text-red-600"><Minus size={18}/></button>
          <span className="font-bold">{formData.travellerDetails.length}</span>
          <button onClick={() => handleTravellerCountChange(formData.travellerDetails.length + 1)} className="text-gray-500 hover:text-blue-600"><Plus size={18}/></button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 max-h-[350px] overflow-y-auto pr-2">
        {formData.travellerDetails.map((traveller, index) => (
          <div key={index} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm flex flex-col md:flex-row md:items-center gap-4">
            <div className="min-w-[100px]">
              <p className="text-xs font-bold text-blue-600 uppercase">Traveller {index + 1}</p>
            </div>
            
            <div className="flex-1 flex items-center gap-3">
              {/* Option 1: Calendar */}
              <input 
                type="date" 
                value={traveller.dob}
                onChange={(e) => updateTraveller(index, 'dob', e.target.value)}
                className="flex-1 bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500"
              />
              
              <span className="text-[10px] font-bold text-gray-400">OR</span>

              {/* Option 2: Dropdown */}
              <select 
                value={traveller.age}
                onChange={(e) => updateTraveller(index, 'age', e.target.value)}
                className="flex-1 bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500"
              >
                {[...Array(80)].map((_, i) => (
                  <option key={i} value={i + 1}>{i + 1} years</option>
                ))}
              </select>
            </div>
          </div>
        ))}

        {/* Passport Upload Section */}
        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 flex items-center gap-4 hover:bg-blue-50 transition-colors cursor-pointer group">
          <div className="bg-gray-100 p-2 rounded-full text-gray-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
            <Upload size={20} />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-gray-700">Prefer to upload passports?</p>
            <p className="text-[10px] text-gray-400">This will auto-fill traveller info</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={() => setShowTravellerDropdown(false)} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm">Done</button>
      </div>
    </div>
  )}
{/* </div> */} 













 <div className="relative">
          <div 
            onClick={() => setShowTravellerDropdown(!showTravellerDropdown)}
            className="w-full bg-[#F3F5F7] p-4 rounded-2xl flex items-center gap-3 cursor-pointer border-2 border-transparent hover:border-blue-400 transition-all"
          >
            <Users className="text-gray-400" size={20} />
            <span className="text-gray-700 font-medium">
                {formData.travellerDetails.length} Traveller(s)
            </span>
          </div>

          {showTravellerDropdown && (
            <div className="absolute z-[110] w-full mt-2 bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 animate-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-6">
                <span className="font-bold text-gray-800 text-lg flex items-center gap-2">
                    <Users size={20}/> {formData.travellerDetails.length} Travellers
                </span>
                <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-gray-50">
                  <button onClick={() => handleTravellerCountChange(Math.max(1, formData.travellerDetails.length - 1))} className="text-gray-500 hover:text-red-600"><Minus size={18}/></button>
                  <span className="font-bold w-6 text-center">{formData.travellerDetails.length}</span>
                  <button onClick={() => handleTravellerCountChange(formData.travellerDetails.length + 1)} className="text-gray-500 hover:text-blue-600"><Plus size={18}/></button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[300px] overflow-y-auto pr-2">
                {formData.travellerDetails.map((traveller, index) => (
                  <div key={index} className="space-y-3 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
                    <p className="text-xs font-bold text-blue-600 uppercase">Traveller {index + 1}</p>
                    
                    <div className="flex items-center gap-3">
                      {/* Option 1: Calendar */}
                      <input 
                        type="date" 
                        value={traveller.dob}
                        onChange={(e) => updateTraveller(index, 'dob', e.target.value)}
                        className="flex-1 bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                      />
                      
                      <span className="text-[10px] font-bold text-gray-400">OR</span>

                      {/* Option 2: Dropdown */}
                      <select 
                        value={traveller.age}
                        onChange={(e) => updateTraveller(index, 'age', e.target.value)}
                        className="flex-1 bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                      >
                        {[...Array(80)].map((_, i) => (
                          <option key={i} value={i + 1}>{i + 1} years</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}

                {/* Passport Upload Form Section */}
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:bg-blue-50 transition-colors cursor-pointer group">
                    <div className="bg-gray-100 p-3 rounded-full text-gray-500 group-hover:bg-blue-600 group-hover:text-white transition-all mb-2">
                        <Upload size={20} />
                    </div>
                    <p className="text-sm font-bold text-gray-700">Prefer to upload passports?</p>
                    <p className="text-[10px] text-gray-400">This will auto-fill traveller info</p>
                    <input type="file" className="hidden" id="passport-upload" />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => setShowTravellerDropdown(false)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>





                {/* <CounterInput label="No. of Travelers" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} /> */}
                {/* <div className="flex gap-4 items-center bg-[#F3F5F7] p-4 rounded-2xl">
                  <span className="text-sm font-medium text-gray-500">Traveller 1 Age</span>
                  <select
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    className="bg-white border rounded-lg p-2 outline-none focus:border-blue-500"
                  >
                    {[...Array(80)].map((_, i) => (
                      <option key={i} value={i + 18}>
                        {i + 18} years
                      </option>
                    ))}
                  </select>
                </div> */}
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
                <CounterInput
                  label="No. of Students"
                  value={formData.travellers}
                  onUpdate={(val) => handleInputChange('travellers', val)}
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
              <CounterInput
                label={activeTab === 'Group' ? 'No. of Members' : 'No. of Travelers'}
                value={formData.travellers}
                onUpdate={(val) => handleInputChange('travellers', val)}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
      <div className="flex flex-wrap items-center gap-8 mb-10">
        {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
          <label key={tab} className="flex items-center gap-3 cursor-pointer group">
            <input
              type="radio"
              className="hidden peer"
              checked={activeTab === tab}
              onChange={() => setActiveTab(tab)}
            />
            <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center peer-checked:border-red-500 transition-all group-hover:border-white">
              <div
                className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${activeTab === tab ? 'scale-100' : 'scale-0'}`}
              />
            </div>
            <span
              className={`text-lg transition-colors ${activeTab === tab ? 'text-white font-bold' : 'text-white/60 font-medium'}`}
            >
              {tab}
            </span>
          </label>
        ))}
      </div>

      {renderForm()}

      <div className="flex flex-col md:flex-row items-center justify-between mt-12 gap-4 border-t border-white/10 pt-8">
        <div className="flex items-center gap-2 text-white/80 text-sm">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live prices • Best deals guaranteed
        </div>
        <button
          onClick={handleSearch}
          disabled={isSubmitting}
          className="bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white font-bold py-4 px-12 rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95"
        >
          {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
          View Packages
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

const CounterInput = ({
  label,
  value,
  onUpdate,
}: {
  label: string;
  value: number;
  onUpdate: (v: number) => void;
}) => (
  <div className="relative w-full">
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2 pointer-events-none font-medium">
      <Users size={20} /> <span className="text-sm">{label}</span>
    </div>
    <div className="w-full bg-[#F3F5F7] py-4 pl-44 pr-4 rounded-2xl flex justify-end items-center">
      <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-white/80 shadow-inner">
        <button
          type="button"
          onClick={() => onUpdate(Math.max(1, value - 1))}
          className="hover:text-red-600 transition-colors"
        >
          <Minus size={18} />
        </button>
        <span className="font-bold text-gray-800 text-lg min-w-[20px] text-center">{value}</span>
        <button
          type="button"
          onClick={() => onUpdate(value + 1)}
          className="hover:text-red-600 transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  </div>
);

export default InsuranceSearchSection;




















// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { MapPin, Users, Search, Info, Clock, Minus, Plus, Loader2, X, Calendar } from 'lucide-react';
// import airportData from "airport-codes/airports.json";
// import { searchInsurancePackages } from '@/api/insuranceService.api';

// // --- ISO Country Setup ---
// import countries from "i18n-iso-countries";
// import enLocale from "i18n-iso-countries/langs/en.json";
// countries.registerLocale(enLocale);

// // --- Types ---
// export interface Airport {
//   city: string;
//   code: string;
//   country: string;
//   countryIso: string;
//   name: string;
// }

// type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

// interface FormData {
//   destination: string;
//   destinationCode: string;
//   startDate: string;
//   endDate: string;
//   travellers: number;
//   age: number; // Added age to state
//   region: string;
//   duration: string;
//   coverageDuration: string;
// }

// const searchAirports = async (query: string): Promise<Airport[]> => {
//   if (!query) return [];
//   const lowerQuery = query.toLowerCase();

//   const results = (airportData as any[])
//     .filter((a) => {
//       const cityName = (a.city || "").toLowerCase();
//       const airportName = (a.name || "").toLowerCase();
//       const iataCode = (a.iata || "").toLowerCase();

//       return iataCode.includes(lowerQuery) ||
//              cityName.includes(lowerQuery) ||
//              airportName.includes(lowerQuery);
//     })
//     .slice(0, 15)
//     .map((a) => {
//       const iso2 = countries.getAlpha2Code(a.country, "en");
//       return {
//         city: a.city || "",
//         code: a.iata || "",
//         country: a.country || "",
//         countryIso: iso2 || "UN",
//         name: a.name || "",
//       };
//     });

//   return results;
// };

// // --- Autocomplete Component ---
// const AirportAutocomplete: React.FC<{
//   value: string;
//   onSelect: (airport: Airport) => void;
//   placeholder?: string;
// }> = ({ value, onSelect, placeholder = "Destination" }) => {
//   const [query, setQuery] = useState(value);
//   const [suggestions, setSuggestions] = useState<Airport[]>([]);
//   const [isOpen, setIsOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const wrapperRef = useRef<HTMLDivElement>(null);

//   useEffect(() => setQuery(value), [value]);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setIsOpen(false);
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleSearch = async (text: string) => {
//     setQuery(text);
//     if (text.length > 1) {
//       setLoading(true);
//       const data = await searchAirports(text);
//       setSuggestions(data);
//       setIsOpen(true);
//       setLoading(false);
//     } else {
//       setIsOpen(false);
//     }
//   };

//   return (
//     <div ref={wrapperRef} className="relative w-full">
//       <div className="relative group">
//         <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
//           <MapPin size={20} />
//         </div>
//         <input
//           type="text"
//           placeholder={placeholder}
//           value={query}
//           onChange={(e) => handleSearch(e.target.value)}
//           className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all shadow-sm"
//         />
//         <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//       </div>

//       {isOpen && (
//         <div className="absolute z-[100] w-full mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-in slide-in-from-top-2 duration-200">
//           <div className="bg-[#1A2B3D] text-white px-5 py-2 flex justify-between items-center text-xs font-medium">
//             <span>Search international cities or airports</span>
//             <X size={14} className="cursor-pointer opacity-70 hover:opacity-100" onClick={() => setIsOpen(false)} />
//           </div>
//           <div className="max-h-[400px] overflow-y-auto">
//             {loading ? (
//               <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>
//             ) : suggestions.length > 0 ? (
//               suggestions.map((airport) => (
//                 <div
//                   key={`${airport.code}-${airport.countryIso}`}
//                   onClick={() => {
//                     onSelect(airport);
//                     setIsOpen(false);
//                   }}
//                   className="px-5 py-4 hover:bg-blue-50 cursor-pointer flex items-start gap-4 transition-colors group border-b border-gray-50 last:border-0"
//                 >
//                   <div className="mt-1 bg-blue-100 p-2 rounded-full text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
//                     <MapPin size={16} fill="currentColor" fillOpacity={0.2} />
//                   </div>
//                   <div className="flex-1">
//                     <div className="flex items-center gap-2">
//                       <span className="font-bold text-gray-900">{airport.city}</span>
//                       <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
//                         {airport.code}
//                       </span>
//                       <span className="ml-auto text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold">
//                         {airport.countryIso}
//                       </span>
//                     </div>
//                     <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{airport.name}</p>
//                     <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight mt-1">{airport.country}</p>
//                   </div>
//                 </div>
//               ))
//             ) : (
//               <div className="p-8 text-center text-gray-400 text-sm italic">No matching results found</div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// // --- Main Form Component ---
// const InsuranceSearchSection: React.FC = () => {
//   const navigate = useNavigate();
//   const [activeTab, setActiveTab] = useState<TabType>('International');
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [formData, setFormData] = useState<FormData>({
//     destination: '',
//     destinationCode: '',
//     startDate: '',
//     endDate: '',
//     travellers: 1,
//     age: 24, // Default age matching your previous booking attempt
//     region: 'Worldwide excl US & Canada',
//     duration: '45 Days',
//     coverageDuration: '180',
//   });

//   const handleInputChange = (field: keyof FormData, value: string | number) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleAirportSelect = (airport: Airport) => {
//     setFormData(prev => ({
//       ...prev,
//       destination: `${airport.city} (${airport.code})`,
//       destinationCode: airport.countryIso
//     }));
//   };

//   const buildIsqPayload = () => {
//     let ictValue: string = activeTab;
//     if (activeTab === 'Students') ictValue = 'STUDENT';

//     const baseIsq: any = {
//         sd: formData.startDate,
//         cd: formData.coverageDuration || "180",
//         ict: ictValue,
//         isc: {
//             iri: [{ rkey: formData.destinationCode || "US", rt: "COUNTRY" }]
//         },
//         // Updated to use the selected age instead of hardcoded 20
//         iti: Array.from({ length: formData.travellers }).map(() => ({ age: Number(formData.age) }))
//     };

//     if (activeTab !== 'Students') {
//         baseIsq.ed = formData.endDate;
//     }

//     return { isq: baseIsq };
//   };

//   const handleSearch = async () => {
//     if (!formData.startDate) {
//         alert("Please select a start date.");
//         return;
//     }

//     setIsSubmitting(true);

//     try {
//       const payload = buildIsqPayload();
//       const response = await searchInsurancePackages(payload);

//       if (response) {
//         navigate('/insurance/search', { state: response });
//       }
//     } catch (error) {
//       console.error("Search failed:", error);
//       alert("Search failed. Please check your data and try again.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const renderForm = () => {
//     // Shared Age/Traveller row to reduce repetition
//     const TravellerRow = () => (
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:col-span-2">
//         <CounterInput
//           label={activeTab === 'Group' ? "No. of Members" : "No. of Travelers"}
//           value={formData.travellers}
//           onUpdate={(val) => handleInputChange('travellers', val)}
//         />
//         {/* New Age Selection UI from your image */}
//         <div className="relative group">
//           <div className="absolute left-4 top-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider z-10">Traveller 1 Age</div>
//           <Users className="absolute left-4 top-[65%] -translate-y-1/2 text-gray-400" size={18} />
//           <select
//             value={formData.age}
//             onChange={(e) => handleInputChange('age', e.target.value)}
//             className="w-full bg-[#F3F5F7] p-4 pl-12 pt-7 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all font-medium appearance-none"
//           >
//             {[...Array(80)].map((_, i) => (
//               <option key={i} value={i + 1}>{i + 1} years</option>
//             ))}
//           </select>
//         </div>
//       </div>
//     );

//     switch (activeTab) {
//       case 'Annual Multi Trip':
//         return (
//           <div className="space-y-6 animate-in fade-in duration-300">
//             <div>
//               <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">Where are you travelling?</p>
//               <CustomRadioGroup
//                 options={['Worldwide', 'Worldwide excl US & Canada']}
//                 active={formData.region}
//                 onChange={(val: string) => handleInputChange('region', val)}
//               />
//             </div>
//             <div>
//               <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">Max trip duration <Info size={16}/></p>
//               <CustomRadioGroup
//                 options={['30 Days', '45 Days', '60 Days', '90 Days']}
//                 active={formData.duration}
//                 onChange={(val: string) => handleInputChange('duration', val)}
//               />
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <DateInput label="Start Date" value={formData.startDate} onChange={(val) => handleInputChange('startDate', val)} />
//               <DateInput label="End Date" value={formData.endDate} onChange={(val) => handleInputChange('endDate', val)} />
//               <TravellerRow />
//             </div>
//           </div>
//         );

//       case 'Students':
//         return (
//           <div className="space-y-6 animate-in fade-in duration-300">
//             <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <DateInput label="Start Date" value={formData.startDate} onChange={(val) => handleInputChange('startDate', val)} />
//               <div className="relative">
//                 <div className="absolute left-4 top-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider z-10">Coverage Period</div>
//                 <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                 <select
//                     value={formData.coverageDuration}
//                     onChange={(e) => handleInputChange('coverageDuration', e.target.value)}
//                     className="w-full bg-[#F3F5F7] p-4 pl-12 pt-7 rounded-2xl outline-none appearance-none font-medium text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white"
//                 >
//                   <option value="30">1 Month</option>
//                   <option value="180">6 Months</option>
//                   <option value="365">1 Year</option>
//                 </select>
//               </div>
//               <TravellerRow />
//             </div>
//           </div>
//         );

//       default:
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
//             <div className="md:col-span-2">
//               <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
//             </div>
//             <DateInput label="Start Date" value={formData.startDate} onChange={(val) => handleInputChange('startDate', val)} />
//             <DateInput label="End Date" value={formData.endDate} onChange={(val) => handleInputChange('endDate', val)} />
//             <TravellerRow />
//           </div>
//         );
//     }
//   };

//   return (
//     <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
//       <div className="flex flex-wrap items-center gap-8 mb-10">
//         {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
//           <label key={tab} className="flex items-center gap-3 cursor-pointer group">
//             <input type="radio" className="hidden peer" checked={activeTab === tab} onChange={() => setActiveTab(tab)} />
//             <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center peer-checked:border-red-500 transition-all group-hover:border-white">
//               <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${activeTab === tab ? 'scale-100' : 'scale-0'}`} />
//             </div>
//             <span className={`text-lg transition-colors ${activeTab === tab ? 'text-white font-bold' : 'text-white/60 font-medium'}`}>{tab}</span>
//           </label>
//         ))}
//       </div>

//       {renderForm()}

//       <div className="flex flex-col md:flex-row items-center justify-between mt-12 gap-4 border-t border-white/10 pt-8">
//         <div className="flex items-center gap-2 text-white/80 text-sm">
//             <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
//             Live prices • Best deals guaranteed
//         </div>
//         <button
//             onClick={handleSearch}
//             disabled={isSubmitting}
//             className="bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white font-bold py-4 px-12 rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95"
//         >
//           {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
//           View Packages
//         </button>
//       </div>
//     </div>
//   );
// };

// // --- UI Sub-components ---

// const DateInput = ({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) => (
//   <div className="relative group">
//     <div className="absolute left-4 top-3 text-[10px] font-bold text-blue-600 uppercase tracking-wider z-10">{label}</div>
//     <Calendar className="absolute left-4 top-[65%] -translate-y-1/2 text-gray-400" size={18} />
//     <input
//       type="date"
//       value={value}
//       onChange={(e) => onChange(e.target.value)}
//       className="w-full bg-[#F3F5F7] p-4 pl-12 pt-7 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all font-medium"
//     />
//   </div>
// );

// const CustomRadioGroup = ({ options, active, onChange }: any) => (
//   <div className="flex flex-wrap gap-8 mt-3 mb-6">
//     {options.map((opt: string) => (
//       <label key={opt} className="flex items-center gap-3 cursor-pointer group">
//         <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center transition-all group-hover:border-white">
//           <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${active === opt ? 'scale-100' : 'scale-0'}`} />
//         </div>
//         <span className="text-white text-base font-medium">{opt}</span>
//         <input type="radio" className="hidden" checked={active === opt} onChange={() => onChange(opt)} />
//       </label>
//     ))}
//   </div>
// );

// const CounterInput = ({ label, value, onUpdate }: { label: string, value: number, onUpdate: (v: number) => void }) => (
//   <div className="relative w-full">
//     <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2 pointer-events-none font-medium">
//       <Users size={20} /> <span className="text-sm">{label}</span>
//     </div>
//     <div className="w-full bg-[#F3F5F7] py-4 pl-36 pr-4 rounded-2xl flex justify-end items-center">
//       <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-white/80 shadow-inner">
//         <button type="button" onClick={() => onUpdate(Math.max(1, value - 1))} className="hover:text-red-600 transition-colors"><Minus size={18}/></button>
//         <span className="font-bold text-gray-800 text-lg min-w-[20px] text-center">{value}</span>
//         <button type="button" onClick={() => onUpdate(value + 1)} className="hover:text-red-600 transition-colors"><Plus size={18}/></button>
//       </div>
//     </div>
//   </div>
// );

// export default InsuranceSearchSection;































// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { MapPin, Users, Search, Info, Clock, Minus, Plus, Loader2, X, Calendar, Upload } from 'lucide-react';
// import airportData from "airport-codes/airports.json";
// import { searchInsurancePackages } from '@/api/insuranceService.api';

// // --- ISO Country Setup ---
// import countries from "i18n-iso-countries";
// import enLocale from "i18n-iso-countries/langs/en.json";
// countries.registerLocale(enLocale);

// export interface Airport {
//   city: string;
//   code: string;
//   country: string;
//   countryIso: string;
//   name: string;
// }

// type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

// interface Traveller {
//   dob: string;
//   age: string;
// }

// interface FormData {
//   destination: string;
//   destinationCode: string;
//   startDate: string;
//   endDate: string;
//   travellerDetails: Traveller[]; // Dynamic Array
//   region: string;
//   duration: string;
//   coverageDuration: string;
// }

// const InsuranceSearchSection: React.FC = () => {
//   const navigate = useNavigate();
//   const [activeTab, setActiveTab] = useState<TabType>('International');
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);

//   const [formData, setFormData] = useState<FormData>({
//     destination: '',
//     destinationCode: '',
//     startDate: '',
//     endDate: '',
//     travellerDetails: [{ dob: '', age: '22' }], 
//     region: 'Worldwide excl US & Canada',
//     duration: '45 Days',
//     coverageDuration: '180',
//   });

//   const calculateAge = (dob: string): string => {
//     if (!dob) return "";
//     const birthDate = new Date(dob);
//     const today = new Date();
//     let age = today.getFullYear() - birthDate.getFullYear();
//     const m = today.getMonth() - birthDate.getMonth();
//     if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
//       age--;
//     }
//     return age.toString();
//   };

//   const handleTravellerCountChange = (count: number) => {
//     let newDetails = [...formData.travellerDetails];
//     if (count > newDetails.length) {
//       for (let i = newDetails.length; i < count; i++) {
//         newDetails.push({ dob: '', age: '22' });
//       }
//     } else {
//       newDetails = newDetails.slice(0, count);
//     }
//     setFormData({ ...formData, travellerDetails: newDetails });
//   };

//   const updateTraveller = (index: number, field: keyof Traveller, value: string) => {
//     const newDetails = [...formData.travellerDetails];
//     newDetails[index][field] = value;
    
//     // If DOB is changed, auto-update the age field
//     if (field === 'dob' && value) {
//         newDetails[index].age = calculateAge(value);
//     }
//     setFormData({ ...formData, travellerDetails: newDetails });
//   };

//   const buildIsqPayload = () => {
//     let ictValue: string = activeTab === 'Students' ? 'STUDENT' : activeTab;
    
//     return {
//       isq: {
//         sd: formData.startDate,
//         ed: activeTab !== 'Students' ? formData.endDate : undefined,
//         cd: formData.coverageDuration || "180",
//         ict: ictValue,
//         isc: { iri: [{ rkey: formData.destinationCode || "US", rt: "COUNTRY" }] },
//         // Map the dynamic array to the API format
//         iti: formData.travellerDetails.map(t => ({ age: parseInt(t.age || "22") }))
//       }
//     };
//   };

//   const handleSearch = async () => {
//     setIsSubmitting(true);
//     try {
//       const payload = buildIsqPayload();
//       const response = await searchInsurancePackages(payload);
//       if (response) navigate('/insurance/search', { state: response });
//     } catch (error) {
//       alert("Search failed.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
//       {/* Tab Switcher omitted for brevity - keep your existing tab UI here */}
      

//       <div className="space-y-4">
//         {/* Destination & Dates omitted for brevity - keep your existing inputs here */}

        {/* Dynamic Traveller Selector */}
      //   <div className="relative">
      //     <div 
      //       onClick={() => setShowTravellerDropdown(!showTravellerDropdown)}
      //       className="w-full bg-[#F3F5F7] p-4 rounded-2xl flex items-center gap-3 cursor-pointer border-2 border-transparent hover:border-blue-400 transition-all"
      //     >
      //       <Users className="text-gray-400" size={20} />
      //       <span className="text-gray-700 font-medium">
      //           {formData.travellerDetails.length} Traveller(s)
      //       </span>
      //     </div>

      //     {showTravellerDropdown && (
      //       <div className="absolute z-[110] w-full mt-2 bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 animate-in slide-in-from-top-2">
      //         <div className="flex justify-between items-center mb-6">
      //           <span className="font-bold text-gray-800 text-lg flex items-center gap-2">
      //               <Users size={20}/> {formData.travellerDetails.length} Travellers
      //           </span>
      //           <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-gray-50">
      //             <button onClick={() => handleTravellerCountChange(Math.max(1, formData.travellerDetails.length - 1))} className="text-gray-500 hover:text-red-600"><Minus size={18}/></button>
      //             <span className="font-bold w-6 text-center">{formData.travellerDetails.length}</span>
      //             <button onClick={() => handleTravellerCountChange(formData.travellerDetails.length + 1)} className="text-gray-500 hover:text-blue-600"><Plus size={18}/></button>
      //           </div>
      //         </div>

      //         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[300px] overflow-y-auto pr-2">
      //           {formData.travellerDetails.map((traveller, index) => (
      //             <div key={index} className="space-y-3 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
      //               <p className="text-xs font-bold text-blue-600 uppercase">Traveller {index + 1}</p>
                    
      //               <div className="flex items-center gap-3">
      //                 {/* Option 1: Calendar */}
      //                 <input 
      //                   type="date" 
      //                   value={traveller.dob}
      //                   onChange={(e) => updateTraveller(index, 'dob', e.target.value)}
      //                   className="flex-1 bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500"
      //                 />
                      
      //                 <span className="text-[10px] font-bold text-gray-400">OR</span>

      //                 {/* Option 2: Dropdown */}
      //                 <select 
      //                   value={traveller.age}
      //                   onChange={(e) => updateTraveller(index, 'age', e.target.value)}
      //                   className="flex-1 bg-gray-50 border rounded-xl p-2 text-sm outline-none focus:border-blue-500"
      //                 >
      //                   {[...Array(80)].map((_, i) => (
      //                     <option key={i} value={i + 1}>{i + 1} years</option>
      //                   ))}
      //                 </select>
      //               </div>
      //             </div>
      //           ))}

      //           {/* Passport Upload Form Section */}
      //           <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:bg-blue-50 transition-colors cursor-pointer group">
      //               <div className="bg-gray-100 p-3 rounded-full text-gray-500 group-hover:bg-blue-600 group-hover:text-white transition-all mb-2">
      //                   <Upload size={20} />
      //               </div>
      //               <p className="text-sm font-bold text-gray-700">Prefer to upload passports?</p>
      //               <p className="text-[10px] text-gray-400">This will auto-fill traveller info</p>
      //               <input type="file" className="hidden" id="passport-upload" />
      //           </div>
      //         </div>

      //         <div className="mt-6 flex justify-end">
      //           <button 
      //             onClick={() => setShowTravellerDropdown(false)}
      //             className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
      //           >
      //             Done
      //           </button>
      //         </div>
      //       </div>
      //     )}
      //   </div>
      // </div>

      // <div className="flex flex-col md:flex-row items-center justify-between mt-12 gap-4 border-t border-white/10 pt-8">
      //   <div className="flex items-center gap-2 text-white/80 text-sm">
      //       <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
      //       Live prices • Best deals guaranteed
      //   </div>
      //   <button onClick={handleSearch} disabled={isSubmitting} className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-12 rounded-2xl flex items-center gap-3 shadow-2xl transition-all">
      //     {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />} View Packages
      //   </button>
      // </div>
    // </div>
//   );
// };

// export default InsuranceSearchSection;