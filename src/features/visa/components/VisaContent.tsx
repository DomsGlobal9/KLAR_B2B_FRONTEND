// VisaContent.tsx - WORKING VERSION WITH MOBILE SUPPORT
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  Hotel,
  Package,
  Car,
  Shield,
  ChevronDown,
  Calendar,
  Search,
  MapPin,
} from 'lucide-react';

// ─── MOBILE SEARCH FORM ──────────────────────────────────────────────────────
function MobileSearchForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    destination: '',
    visaType: 'Tourist Visa',
    travelDate: '',
    returnDate: '',
    travelers: 1,
  });
  const [isVisaTypeOpen, setIsVisaTypeOpen] = useState(false);

  const visaTypes = [
    'Tourist Visa',
    'Business Visa',
    'Student Visa',
    'Family/Group Visa',
    'Work Visa',
    'Transit Visa',
  ];

  const tabs = [
    { id: 'flights', label: 'Flights', icon: Plane },
    { id: 'hotels', label: 'Hotels', icon: Hotel },
    { id: 'tours', label: 'Tours & Packages', icon: Package },
    { id: 'cabs', label: 'Cabs', icon: Car },
    { id: 'visa', label: 'Visa', icon: Shield },
    { id: 'insurance', label: 'Insurance', icon: Shield },
  ];

  const handleSearch = () => {
    navigate('/visa/form', {
      state: {
        visaType: formData.visaType,
        destinationCountry: formData.destination,
        travelDate: formData.travelDate,
        returnDate: formData.returnDate,
        travelers: formData.travelers,
      },
    });
  };

  return (
    <div className="bg-gray-50 px-4 py-4 border-b border-gray-200">
      {/* Tabs */}
      <div
        className="overflow-x-auto mb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === 'visa';
            return (
              <button
                key={tab.id}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isActive ? 'bg-[#1F2A6B] text-white shadow-md' : 'bg-gray-100 text-gray-700'
                }`}
              >
                <Icon size={15} className={isActive ? 'text-white' : 'text-current'} />
                <span>{tab.label}</span>
                {isActive && (
                  <span className="ml-1 w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <div>
          <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
            <MapPin size={14} className="text-[#1F2A6B]" />
            DESTINATION
          </label>
          <input
            type="text"
            placeholder="Where are you going?"
            value={formData.destination}
            onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
            className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
            <Shield size={14} className="text-[#1F2A6B]" />
            VISA TYPE
          </label>
          <button
            onClick={() => setIsVisaTypeOpen(!isVisaTypeOpen)}
            className="w-full flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900"
          >
            <span>{formData.visaType}</span>
            <ChevronDown
              size={16}
              className={`text-gray-400 transition-transform ${isVisaTypeOpen ? 'rotate-180' : ''}`}
            />
          </button>
          {isVisaTypeOpen && (
            <div className="relative">
              <div className="absolute left-0 right-0 top-1 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10">
                {visaTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setFormData({ ...formData, visaType: type });
                      setIsVisaTypeOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 ${
                      formData.visaType === type
                        ? 'bg-[#1F2A6B]/5 text-[#1F2A6B] font-medium'
                        : 'text-gray-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
              <Calendar size={14} className="text-[#1F2A6B]" />
              TRAVEL DATE
            </label>
            <input
              type="date"
              value={formData.travelDate}
              onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
              className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
              <Calendar size={14} className="text-[#1F2A6B]" />
              RETURN DATE
            </label>
            <input
              type="date"
              value={formData.returnDate}
              onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
              className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20"
            />
          </div>
        </div>

        <button
          onClick={handleSearch}
          className="w-full bg-[#1F2A6B] text-white text-sm font-bold py-3.5 rounded-xl hover:bg-[#162055] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#1F2A6B]/25"
        >
          <Search size={18} />
          Search Visa
        </button>
      </div>
    </div>
  );
}

// ─── DESKTOP VIEW ──────────────────────────────────────────────────────────
function DesktopVisaContent() {
  return (
    <div className="bg-white p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Visa Services</h2>
      <p className="text-gray-600">Select a visa type to get started.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        {['Individual Travel', 'Family/Group', 'Business', 'Student'].map((type) => (
          <div
            key={type}
            className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <h3 className="font-semibold text-gray-900">{type}</h3>
            <p className="text-sm text-gray-500">Click to apply</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MOBILE DETECTION ──────────────────────────────────────────────────────
const useMobile = (breakpoint: number = 768): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < breakpoint : false,
  );

  useEffect(() => {
    const handleResize = (): void => {
      setIsMobile(window.innerWidth < breakpoint);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);

  return isMobile;
};

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────
export default function VisaContent(): React.ReactElement {
  const isMobile = useMobile();

  console.log('🔴🔴🔴 VisaContent - Component is rendering!');
  console.log('📱 Is Mobile?', isMobile);

  return (
    <>
      {isMobile && <MobileSearchForm />}
      <DesktopVisaContent />
    </>
  );
}
