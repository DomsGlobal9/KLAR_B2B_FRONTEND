// VisaContent.tsx - WITH MAINNAVBAR (Only shows on Visa page)
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
import MainNavbar from '@/components/layout/Navbar/MainNavbar';

// ─── SEARCH COMPONENT (Always Visible) ─────────────────────────────────────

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

const SearchComponent: React.FC<SearchComponentProps> = ({ 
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
    
    // ✅ Redirect to Visa Plans page
    sessionStorage.setItem('redirectAfterLogin', '/visa/plans');
    sessionStorage.setItem('searchData', JSON.stringify(searchData));
    sessionStorage.setItem('visaCountry', searchData.destination);
    
    navigate('/visa/plans', {
      state: {
        destinationCountry: searchData.destination || '',
        visaType: searchData.visaType || 'Tourist Visa',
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
    id: 'tourist',
    title: 'Tourist Visa',
    subtitle: 'Leisure & Holidays',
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
    subtitle: 'Study Abroad',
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
    id: 'travel',
    title: 'Travel Visa',
    subtitle: 'Luxury Travel',
    icon: Plane,
    visaType: 'Tourist Visa',
    color: 'bg-yellow-50 text-yellow-600',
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
  const location = useLocation();
  
  // ─── State for active category ───
  const [activeCategory, setActiveCategory] = useState<string>('tourist');

  // Clear flight session data when Visa page loads
  useEffect(() => {
    sessionStorage.removeItem('flightSearchParams');
    sessionStorage.removeItem('onewayFlightSessionId');
    sessionStorage.removeItem('onewaysearchpayload');
    sessionStorage.removeItem('cabSearchParams');
  }, []);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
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

  const handleCategoryClick = (categoryId: string, visaType: string, title: string) => {
    console.log('🔑 Category clicked:', title, '→', visaType);
    
    // ─── Set active category ───
    setActiveCategory(categoryId);
    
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

  // ✅ Check if we're on the Visa page
  const isVisaPage = location.pathname === '/visa';

  return (
    <>
      {/* ─── MAIN NAVBAR - Only show on Visa page ─── */}
      {isVisaPage && <MainNavbar activeService="visa" />}

      {/* ─── MOBILE ONLY: HERO SECTION (Hidden on md and above) ─── */}
      <div className="block md:hidden relative w-full overflow-hidden" style={{ height: '220px' }}>
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: `url('/images/visa_bg.jpeg')`,
            backgroundColor: '#1a1a2e',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        ></div>
        
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/30"></div>
        
        <button
          onClick={handleBack}
          className="absolute top-4 left-4 z-20 p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        
        <div className="absolute inset-0 flex flex-col justify-center px-6">
          <div className="text-white">
            <p className="text-[10px] font-semibold text-white/70 tracking-[0.2em] uppercase mb-1">
              VISA SERVICES
            </p>
            <h1 className="text-2xl font-bold text-white leading-tight">
              Your journey begins
            </h1>
            <p className="text-sm text-white/80">
              with the right visa.
            </p>
          </div>
        </div>
      </div>

      {/* ─── PAGE CONTENT ─── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 bg-gray-50 min-h-screen pt-20">
        
        {/* ─── SEARCH FORM - Mobile only (Hidden on md and above) ─── */}
        <div className="block md:hidden mt-3">
          <SearchComponent />
        </div>
        
        {/* ─── VISA HEADING ─── */}
        <div className="text-center mb-6 mt-6">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2">
            <span className="text-[#1F2A6B]">VISA</span>
          </h1>
          <div className="text-lg md:text-2xl lg:text-3xl font-bold text-gray-800 mb-1">
            Extraordinary Journeys, <span className="text-[#1F2A6B]">Unforgettable Journeys.</span>
          </div>
          <p className="text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
            Your journey starts with the <span className="font-semibold text-[#1F2A6B]">Right Visa</span>
          </p>
          <div className="mt-3 inline-block bg-[#1F2A6B]/10 text-[#1F2A6B] px-4 py-1.5 rounded-full text-xs font-semibold">
            VISAS AVAILABLE FOR ANY COUNTRY
          </div>
        </div>

        {/* ─── POPULAR VISA DESTINATIONS ─── */}
        <div className="mb-8">
          <h2 className="text-lg md:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-yellow-500 text-lg"></span>
            POPULAR VISA DESTINATIONS
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularDestinations.map((dest) => (
              <div
                key={dest.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                <div className="h-32 md:h-40 w-full bg-gray-200 relative overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.country}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className={`absolute top-2 left-2 bg-gradient-to-r ${dest.badgeColor} text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md`}>
                    {dest.country}
                  </div>
                </div>
                
                <div className="p-3 md:p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600">
                    <span className="text-gray-400">📅</span>
                    <span className="font-medium">Processing Time</span>
                    <span className="text-[#1F2A6B] font-bold ml-auto">{dest.processingTime}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600">
                    <span className="text-gray-400">🛒</span>
                    <span className="font-medium">Types</span>
                    <span className="text-gray-700 font-medium ml-auto">
                      {dest.types.join(' - ')}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => handleApplyNow(dest.visaType, dest.country)}
                    className="w-full mt-1 bg-[#1F2A6B] hover:bg-[#162055] text-white text-xs md:text-sm font-semibold py-2 md:py-2.5 rounded-lg transition-colors duration-200"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── VISA CATEGORIES ─── */}
        <div className="mb-8">
          <div className="text-center">
            <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-1 flex items-center justify-center gap-2">
              <Shield className="w-4 h-4 md:w-5 md:h-5 text-[#1F2A6B]" />
              VISA CATEGORIES
            </h2>
            <p className="text-xs md:text-sm text-gray-500 mb-4">Visa by Category • Find the right visa for your travel purpose</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 md:gap-4 justify-items-center">
            {visaCategories.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;
              return (
                <div
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id, category.visaType, category.title)}
                  className={`w-full max-w-[180px] bg-white border-2 rounded-xl p-3 md:p-5 text-center cursor-pointer transition-all duration-200 active:scale-95 ${
                    isActive 
                      ? 'border-[#1F2A6B] shadow-md' 
                      : 'border-gray-100 hover:border-[#1F2A6B] hover:shadow-md'
                  }`}
                >
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full ${category.color} flex items-center justify-center mx-auto mb-2`}>
                    <Icon className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-xs md:text-sm">{category.title}</h3>
                  <p className="text-[10px] md:text-xs text-gray-400 mt-0.5">{category.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── PLAN MY JOURNEY ─── */}
        <div className="rounded-2xl p-6 md:p-8 text-center" style={{ backgroundColor: '#E5E7EB' }}>
          <h3 className="text-lg md:text-xl font-bold mb-2" style={{ color: '#1F262E' }}>Not sure where to go?</h3>
          <p className="text-[#4B5563] text-xs md:text-sm mb-4">
            Let our travel experts curate the perfect destination based on your preferences.
          </p>
          <button
            onClick={handlePlanMyJourney}
            className="bg-white hover:bg-gray-100 font-semibold px-6 md:px-8 py-2 md:py-2.5 rounded-lg transition-colors duration-200 inline-flex items-center gap-2 text-sm md:text-base"
            style={{ color: '#1F262E' }}
          >
            Plan My Journey
            <span>→</span>
          </button>
        </div>
      </div>
    </>
  );
}