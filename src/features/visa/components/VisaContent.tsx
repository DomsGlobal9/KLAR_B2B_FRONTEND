// VisaContent.tsx - MOBILE COMPACT FORM ONLY ON MOBILE
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  Hotel,
  Package,
  Car,
  Shield,
  MapPin,
  Calendar,
  ChevronDown,
  ArrowLeft,
} from 'lucide-react';

// ─── DESKTOP SEARCH COMPONENT (Original) ─────────────────────────────────────

interface SearchComponentProps {
  onSearch?: (data: SearchData) => void;
  className?: string;
}

interface SearchData {
  destination: string;
  visaType: string;
  travelDate: string;
  returnDate: string;
}

// ─── DESKTOP SEARCH COMPONENT ─────────────────────────────────────────────

const DesktopSearchComponent: React.FC<SearchComponentProps> = ({ 
  onSearch,
  className = ""
}) => {
  const navigate = useNavigate();
  const [showVisaDropdown, setShowVisaDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [searchData, setSearchData] = useState<SearchData>({
    destination: '',
    visaType: 'Tourist Visa',
    travelDate: '',
    returnDate: '',
  });

  const visaOptions = ['Tourist Visa', 'Business Visa', 'Student Visa', 'Work Visa', 'Family Visa'];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowVisaDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = () => {
    console.log('🔍 Search data:', searchData);
    if (onSearch) {
      onSearch(searchData);
    }
    
    sessionStorage.setItem('redirectAfterLogin', '/visa/form');
    sessionStorage.setItem('searchData', JSON.stringify(searchData));
    
    navigate('/visa/form', {
      state: {
        visaType: searchData.visaType || 'Tourist Visa',
        destinationCountry: searchData.destination || '',
        searchData: searchData,
      },
    });
  };

  const handleVisaSelect = (type: string) => {
    setSearchData(prev => ({ ...prev, visaType: type }));
    setShowVisaDropdown(false);
  };

  const today = new Date().toISOString().split('T')[0];

  const handleDepartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchData(prev => ({ ...prev, travelDate: value }));
    if (searchData.returnDate && value >= searchData.returnDate) {
      setSearchData(prev => ({ ...prev, returnDate: '' }));
    }
  };

  const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (searchData.travelDate && value > searchData.travelDate) {
      setSearchData(prev => ({ ...prev, returnDate: value }));
    } else if (!searchData.travelDate) {
      setSearchData(prev => ({ ...prev, returnDate: value }));
    } else {
      alert('Return date must be after departure date');
      setSearchData(prev => ({ ...prev, returnDate: '' }));
    }
  };

  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 p-4 md:p-6 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* DESTINATION */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            DESTINATION
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchData.destination}
              onChange={(e) => setSearchData(prev => ({ ...prev, destination: e.target.value }))}
              placeholder="Where are you going?"
              className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B]"
            />
          </div>
        </div>

        {/* VISA TYPE */}
        <div ref={dropdownRef}>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            VISA TYPE
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowVisaDropdown(!showVisaDropdown)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B]"
            >
              <span className="text-gray-800">
                {searchData.visaType}
              </span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showVisaDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showVisaDropdown && (
              <div className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                {visaOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleVisaSelect(option)}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TRAVEL DATE */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            TRAVEL DATE
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={searchData.travelDate}
              onChange={handleDepartDateChange}
              min={today}
              className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B]"
            />
          </div>
        </div>

        {/* RETURN DATE + BUTTON */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            RETURN DATE
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={searchData.returnDate}
                onChange={handleReturnDateChange}
                min={searchData.travelDate || today}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B]"
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-[#1F2A6B] hover:bg-[#162055] text-white font-semibold px-6 py-2.5 rounded-lg transition-all duration-200 whitespace-nowrap text-sm"
            >
              Search Visa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── MOBILE SEARCH COMPONENT (Compact) ─────────────────────────────────────

const MobileSearchComponent: React.FC<SearchComponentProps> = ({ 
  onSearch,
  className = ""
}) => {
  const navigate = useNavigate();
  const [showVisaDropdown, setShowVisaDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [searchData, setSearchData] = useState<SearchData>({
    destination: '',
    visaType: 'Tourist Visa',
    travelDate: '',
    returnDate: '',
  });

  const visaOptions = ['Tourist Visa', 'Business Visa', 'Student Visa', 'Work Visa', 'Family Visa'];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowVisaDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = () => {
    console.log('🔍 Search data:', searchData);
    if (onSearch) {
      onSearch(searchData);
    }
    
    sessionStorage.setItem('redirectAfterLogin', '/visa/form');
    sessionStorage.setItem('searchData', JSON.stringify(searchData));
    
    navigate('/visa/form', {
      state: {
        visaType: searchData.visaType || 'Tourist Visa',
        destinationCountry: searchData.destination || '',
        searchData: searchData,
      },
    });
  };

  const handleVisaSelect = (type: string) => {
    setSearchData(prev => ({ ...prev, visaType: type }));
    setShowVisaDropdown(false);
  };

  const today = new Date().toISOString().split('T')[0];

  const handleDepartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchData(prev => ({ ...prev, travelDate: value }));
    if (searchData.returnDate && value >= searchData.returnDate) {
      setSearchData(prev => ({ ...prev, returnDate: '' }));
    }
  };

  const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (searchData.travelDate && value > searchData.travelDate) {
      setSearchData(prev => ({ ...prev, returnDate: value }));
    } else if (!searchData.travelDate) {
      setSearchData(prev => ({ ...prev, returnDate: value }));
    } else {
      alert('Return date must be after departure date');
      setSearchData(prev => ({ ...prev, returnDate: '' }));
    }
  };

  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 p-2.5 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
        {/* DESTINATION */}
        <div>
          <label className="block text-[9px] font-semibold text-gray-600 uppercase tracking-wider mb-0.5">
            DESTINATION
          </label>
          <div className="relative">
            <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
            <input
              type="text"
              value={searchData.destination}
              onChange={(e) => setSearchData(prev => ({ ...prev, destination: e.target.value }))}
              placeholder="Where are you going?"
              className="w-full pl-6 pr-2 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] h-[34px]"
            />
          </div>
        </div>

        {/* VISA TYPE */}
        <div ref={dropdownRef}>
          <label className="block text-[9px] font-semibold text-gray-600 uppercase tracking-wider mb-0.5">
            VISA TYPE
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowVisaDropdown(!showVisaDropdown)}
              className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] h-[34px]"
            >
              <span className="text-gray-800 text-xs truncate">
                {searchData.visaType}
              </span>
              <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${showVisaDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showVisaDropdown && (
              <div className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                {visaOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleVisaSelect(option)}
                    className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TRAVEL DATE */}
        <div>
          <label className="block text-[9px] font-semibold text-gray-600 uppercase tracking-wider mb-0.5">
            TRAVEL DATE
          </label>
          <div className="relative">
            <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
            <input
              type="date"
              value={searchData.travelDate}
              onChange={handleDepartDateChange}
              min={today}
              className="w-full pl-6 pr-2 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] h-[34px]"
            />
          </div>
        </div>

        {/* RETURN DATE + BUTTON */}
        <div>
          <label className="block text-[9px] font-semibold text-gray-600 uppercase tracking-wider mb-0.5">
            RETURN DATE
          </label>
          <div className="flex flex-col sm:flex-row gap-1">
            <div className="relative flex-1">
              <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
              <input
                type="date"
                value={searchData.returnDate}
                onChange={handleReturnDateChange}
                min={searchData.travelDate || today}
                className="w-full pl-6 pr-2 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20 focus:border-[#1F2A6B] h-[34px]"
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-[#1F2A6B] hover:bg-[#162055] text-white font-semibold px-3 py-1 rounded-lg transition-all duration-200 whitespace-nowrap text-xs h-[34px]"
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── POPULAR DESTINATIONS ────────────────────────────────────────────────────

const popularDestinations = [
  {
    id: 'usa',
    country: 'USA',
    image: 'https://wallpapercave.com/wp/wp3228275.jpg',
    processingTime: '7-15 Days',
    types: ['Tourist', 'Business'],
    visaType: 'Tourist Visa',
    badgeColor: 'from-yellow-400 to-yellow-600',
  },
  {
    id: 'uk',
    country: 'UNITED KINGDOM',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&h=250&fit=crop',
    processingTime: '7-15 Days',
    types: ['Tourist', 'Business'],
    visaType: 'Tourist Visa',
    badgeColor: 'from-yellow-400 to-yellow-600',
  },
  {
    id: 'canada',
    country: 'CANADA',
    image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?w=400&h=250&fit=crop',
    processingTime: '7-15 Days',
    types: ['Tourist', 'Business'],
    visaType: 'Tourist Visa',
    badgeColor: 'from-yellow-400 to-yellow-600',
  },
  {
    id: 'australia',
    country: 'AUSTRALIA',
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=400&h=250&fit=crop',
    processingTime: '7-15 Days',
    types: ['Tourist', 'Business'],
    visaType: 'Tourist Visa',
    badgeColor: 'from-yellow-400 to-yellow-600',
  },
];

// ─── VISA CATEGORIES ─────────────────────────────────────────────────────────

const visaCategories = [
  {
    id: 'travel',
    title: 'Travel Visa',
    subtitle: 'Lifetime 1 Year',
    icon: Plane,
    visaType: 'Tourist Visa',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    id: 'business',
    title: 'Business Visa',
    subtitle: 'Business & Events',
    icon: Shield,
    visaType: 'Business Visa',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    id: 'student',
    title: 'Student Visa',
    subtitle: 'Study abroad',
    icon: Package,
    visaType: 'Student Visa',
    color: 'bg-green-50 text-green-600',
  },
  {
    id: 'work',
    title: 'Work Visa',
    subtitle: 'Employment',
    icon: Shield,
    visaType: 'Work Visa',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    id: 'family',
    title: 'Family Visa',
    subtitle: 'Family Visit',
    icon: Hotel,
    visaType: 'Family/Group',
    color: 'bg-pink-50 text-pink-600',
  },
  {
    id: 'longterm',
    title: 'Long-term Visa',
    subtitle: 'Extended Stay',
    icon: Car,
    visaType: 'Long-term Visa',
    color: 'bg-indigo-50 text-indigo-600',
  },
];

// ─── MAIN VISA CONTENT ─────────────────────────────────────────────────────

export default function VisaContent(): React.ReactElement {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  const handleApplyNow = (visaType: string, country: string) => {
    console.log('🔑 Applying for:', visaType, 'to', country);
    
    sessionStorage.setItem('redirectAfterLogin', '/visa/form');
    sessionStorage.setItem('selectedVisaType', visaType);
    sessionStorage.setItem('selectedCountry', country);
    
    navigate('/visa/form', {
      state: {
        visaType: visaType,
        destinationCountry: country,
      },
    });
  };

  const handleCategoryClick = (visaType: string, title: string) => {
    console.log('🔑 Category clicked:', title, '→', visaType);
    
    sessionStorage.setItem('redirectAfterLogin', '/visa/form');
    sessionStorage.setItem('selectedVisaType', visaType);
    
    navigate('/visa/form', {
      state: {
        visaType: visaType,
      },
    });
  };

  const handlePlanMyJourney = () => {
    console.log('🔑 Plan My Journey clicked');
    sessionStorage.setItem('redirectAfterLogin', '/visa/form');
    navigate('/visa/form', {
      state: {
        visaType: 'Tourist Visa',
      },
    });
  };

  return (
    <>
      {/* ─── MOBILE ONLY: FULL SCREEN CONTAINER ─── */}
      <div className="lg:hidden flex flex-col h-screen bg-gray-50">
        
        {/* ─── HERO SECTION ─── */}
        <div className="relative w-full overflow-hidden flex-shrink-0" style={{ height: '160px' }}>
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `url('/images/visa_bg.jpeg')`,
              backgroundColor: '#0f172a',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          ></div>
          
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/40"></div>
          
          <button
            onClick={handleBack}
            className="absolute top-2 left-2 z-20 p-1 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-white" />
          </button>
          
          <div className="absolute inset-0 flex flex-col justify-center px-4">
            <div className="text-white">
              <div className="text-xl mb-0">🛂</div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                <span className="bg-gradient-to-r from-[#a78bfa] to-[#60a5fa] bg-clip-text text-transparent">
                  VISA
                </span>
              </h1>
              <p className="text-xs font-medium text-white/90">Where to next?</p>
              <p className="text-[8px] text-white/60">"Your journey begins with the right visa."</p>
            </div>
          </div>
        </div>

        {/* ─── MOBILE SEARCH FORM - Compact ─── */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <MobileSearchComponent />
          
          {/* ─── VISA HEADING ─── */}
          <div className="text-center mb-2 mt-3">
            <h1 className="text-lg font-bold text-gray-900 mb-0.5">
              <span className="text-[#1F2A6B]">VISA</span>
            </h1>
            <div className="text-[10px] font-bold text-gray-800 mb-0.5">
              Extraordinary Journeys, <span className="text-[#1F2A6B]">Unforgettable Journeys.</span>
            </div>
            <p className="text-gray-500 text-[8px]">
              Your journey starts with the <span className="font-semibold text-[#1F2A6B]">Right Visa</span>
            </p>
            <div className="mt-1 inline-block bg-[#1F2A6B]/10 text-[#1F2A6B] px-2 py-0.5 rounded-full text-[7px] font-semibold">
              VISAS AVAILABLE FOR ANY COUNTRY
            </div>
          </div>

          {/* ─── POPULAR VISA DESTINATIONS ─── */}
          <div className="mb-2">
            <h2 className="text-xs font-bold text-gray-900 mb-1 flex items-center gap-1">
              <span className="text-yellow-500 text-xs">⭐</span>
              POPULAR VISA DESTINATIONS
            </h2>
            
            <div className="grid grid-cols-2 gap-1.5">
              {popularDestinations.map((dest) => (
                <div
                  key={dest.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="h-16 w-full bg-gray-200 relative overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.country}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className={`absolute top-1 left-1 bg-gradient-to-r ${dest.badgeColor} text-white text-[6px] font-bold px-1.5 py-0.5 rounded-full shadow-md`}>
                      {dest.country}
                    </div>
                  </div>
                  
                  <div className="p-1.5 space-y-0.5">
                    <div className="flex items-center gap-1 text-[7px] text-gray-600">
                      <span className="text-gray-400">📅</span>
                      <span className="font-medium">Processing Time</span>
                      <span className="text-[#1F2A6B] font-bold ml-auto">{dest.processingTime}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 text-[7px] text-gray-600">
                      <span className="text-gray-400">🛒</span>
                      <span className="font-medium">Types</span>
                      <span className="text-gray-700 font-medium ml-auto">
                        {dest.types.join(' - ')}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => handleApplyNow(dest.visaType, dest.country)}
                      className="w-full mt-0.5 bg-[#1F2A6B] hover:bg-[#162055] text-white text-[7px] font-semibold py-0.5 rounded-lg transition-colors duration-200"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ─── VISA CATEGORIES ─── */}
          <div className="mb-2">
            <h2 className="text-xs font-bold text-gray-900 mb-0.5 flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#1F2A6B]" />
              VISA CATEGORIES
            </h2>
            <p className="text-[6px] text-gray-500 mb-1">Find the right visa for your travel purpose</p>
            
            <div className="grid grid-cols-3 gap-1">
              {visaCategories.slice(0, 6).map((category) => {
                const Icon = category.icon;
                return (
                  <div
                    key={category.id}
                    onClick={() => handleCategoryClick(category.visaType, category.title)}
                    className="bg-white border border-gray-100 rounded-xl p-1 text-center cursor-pointer hover:shadow-md hover:border-[#1F2A6B] transition-all duration-200 active:scale-95"
                  >
                    <div className={`w-6 h-6 rounded-full ${category.color} flex items-center justify-center mx-auto mb-0.5`}>
                      <Icon className="w-2.5 h-2.5" />
                    </div>
                    <h3 className="font-semibold text-gray-900 text-[6px]">{category.title}</h3>
                    <p className="text-[5px] text-gray-400">{category.subtitle}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ─── PLAN MY JOURNEY ─── */}
          <div className="bg-gradient-to-r from-[#1F2A6B] to-[#2A3B8A] rounded-2xl p-2 text-center text-white">
            <h3 className="text-xs font-bold mb-0.5">Not sure where to go?</h3>
            <p className="text-white/80 text-[6px] mb-1">
              Let our experts curate the perfect destination.
            </p>
            <button
              onClick={handlePlanMyJourney}
              className="bg-white text-[#1F2A6B] hover:bg-gray-100 font-semibold px-2.5 py-0.5 rounded-lg transition-colors duration-200 inline-flex items-center gap-1 text-[7px]"
            >
              Plan My Journey
              <span>→</span>
            </button>
          </div>
          
          <div className="h-2"></div>
        </div>
      </div>

      {/* ─── DESKTOP: ORIGINAL LAYOUT ─── */}
      <div className="hidden lg:block max-w-7xl mx-auto px-4 py-8 bg-gray-50 min-h-screen">
        <DesktopSearchComponent />
        
        <div className="text-center mb-12 mt-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            <span className="text-[#1F2A6B]">VISA</span>
          </h1>
          <div className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
            Extraordinary Journeys, <span className="text-[#1F2A6B]">Unforgettable Journeys.</span>
          </div>
          <p className="text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
            Your journey starts with the <span className="font-semibold text-[#1F2A6B]">Right Visa</span>
          </p>
          <div className="mt-4 inline-block bg-[#1F2A6B]/10 text-[#1F2A6B] px-6 py-2 rounded-full text-sm font-semibold">
            VISAS AVAILABLE FOR ANY COUNTRY
          </div>
        </div>

        {/* ─── POPULAR VISA DESTINATIONS ─── */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <span className="text-yellow-500 text-xl">⭐</span>
            POPULAR VISA DESTINATIONS
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularDestinations.map((dest) => (
              <div
                key={dest.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                <div className="h-40 w-full bg-gray-200 relative overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.country}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className={`absolute top-3 left-3 bg-gradient-to-r ${dest.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full shadow-md`}>
                    {dest.country}
                  </div>
                </div>
                
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-gray-400">📅</span>
                    <span className="font-medium">Processing Time</span>
                    <span className="text-[#1F2A6B] font-bold ml-auto">{dest.processingTime}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-gray-400">🛒</span>
                    <span className="font-medium">Types</span>
                    <span className="text-gray-700 font-medium ml-auto">
                      {dest.types.join(' - ')}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => handleApplyNow(dest.visaType, dest.country)}
                    className="w-full mt-2 bg-[#1F2A6B] hover:bg-[#162055] text-white text-sm font-semibold py-2.5 rounded-lg transition-colors duration-200"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── VISA CATEGORIES ─── */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#1F2A6B]" />
            VISA CATEGORIES
          </h2>
          <p className="text-sm text-gray-500 mb-6">Find the right visa for your travel purpose</p>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-4">
            {visaCategories.map((category) => {
              const Icon = category.icon;
              return (
                <div
                  key={category.id}
                  onClick={() => handleCategoryClick(category.visaType, category.title)}
                  className="bg-white border border-gray-100 rounded-xl p-5 text-center cursor-pointer hover:shadow-md hover:border-[#1F2A6B] transition-all duration-200 active:scale-95"
                >
                  <div className={`w-12 h-12 rounded-full ${category.color} flex items-center justify-center mx-auto mb-3`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{category.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{category.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── PLAN MY JOURNEY ─── */}
        <div className="bg-gradient-to-r from-[#1F2A6B] to-[#2A3B8A] rounded-2xl p-8 text-center text-white">
          <h3 className="text-xl font-bold mb-2">Not sure where to go?</h3>
          <p className="text-white/80 text-sm mb-6">
            Let our travel experts curate the perfect destination based on your preferences.
          </p>
          <button
            onClick={handlePlanMyJourney}
            className="bg-white text-[#1F2A6B] hover:bg-gray-100 font-semibold px-8 py-2.5 rounded-lg transition-colors duration-200 inline-flex items-center gap-2"
          >
            Plan My Journey
            <span>→</span>
          </button>
        </div>
      </div>
    </>
  );
}