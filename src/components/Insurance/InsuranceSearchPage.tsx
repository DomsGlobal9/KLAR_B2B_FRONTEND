import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  Loader2,
  AlertCircle,
  Search,
  Calendar,
  MapPin,
  Users,
  Edit2,
  X,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Clock,
  CheckCircle2,
  Shield,
  Info,
  Star,
  ArrowRight,
  Check,
} from 'lucide-react';
import InsuranceNavbar from './InsuranceNavbar';
import { reviewInsurancePlan, searchInsurancePackages, searchCountries } from '@/api/insuranceService.api';
import {
  getInsuranceAgentCommission,
  getInsurancePlanPrice,
  calculateTripDays,
} from '@/utils/insuranceUtils';
import airportData from 'airport-codes/airports.json';
import countries from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';

countries.registerLocale(enLocale);

type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

interface InsurancePlan {
  id: string;
  plid: string;
  name: string;
  tier: string;
  assistance: string;
  travelCoverAmount: string;
  price: number;
  agentCommission: number;
  benefits: string[];
  totalBenefitsCount: number;
  provider: string;
  rawBenefits: any[];
}

interface TravellerDetail {
  dob: string;
  age: string;
}

// --- AIRPORT / COUNTRY AUTOCOMPLETE COMPONENT ---
const AirportAutocomplete: React.FC<{
  value: string;
  onSelect: (cityLabel: string, isoCode: string) => void;
  placeholder?: string;
}> = ({ value, onSelect, placeholder = 'Search Destination (City / Country)' }) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuery(value), [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.trim().length >= 2) {
      try {
        const res = await searchCountries(text.trim());
        if (res && res.status && Array.isArray(res.data) && res.data.length > 0) {
          const results = res.data.map((c: any) => ({
            city: c.name,
            code: c.code,
            iata: c.code,
            country: c.name,
            name: c.keywords || c.name,
          }));
          setSuggestions(results);
          setIsOpen(true);
          return;
        }
      } catch (err) {
        console.error('Error fetching country search:', err);
      }

      const lowerQuery = text.toLowerCase();
      const results = (airportData as any[])
        .filter((a) => {
          const cityName = (a.city || '').toLowerCase();
          const airportName = (a.name || '').toLowerCase();
          const iataCode = (a.iata || '').toLowerCase();
          const countryName = (a.country || '').toLowerCase();
          return (
            iataCode.includes(lowerQuery) ||
            cityName.includes(lowerQuery) ||
            airportName.includes(lowerQuery) ||
            countryName.includes(lowerQuery)
          );
        })
        .slice(0, 10)
        .map((a) => {
          const iso2 = countries.getAlpha2Code(a.country, 'en') || 'AE';
          return {
            city: a.city || a.name,
            code: iso2,
            iata: a.iata || '',
            country: a.country || '',
            name: a.name || '',
          };
        });
      setSuggestions(results);
      setIsOpen(true);
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  };


  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full bg-white border border-gray-300 rounded-lg py-2 pl-9 pr-7 text-xs font-bold text-gray-800 outline-none focus:border-[#1D2B6B] transition-colors"
        />
        {query && (
          <X
            size={13}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-gray-600"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
          />
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-[100] left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden max-h-56 overflow-y-auto text-left">
          {suggestions.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                const label = `${item.city} (${item.code})`;
                setQuery(label);
                onSelect(label, item.code);
                setIsOpen(false);
              }}
              className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0 flex justify-between items-center text-xs"
            >
              <div>
                <span className="font-bold text-gray-900">{item.city}</span>
                {item.country && (
                  <span className="text-[10px] text-gray-400 block">{item.country}</span>
                )}
              </div>
              <span className="bg-[#1D2B6B]/10 text-[#1D2B6B] px-1.5 py-0.5 rounded text-[10px] font-bold">
                {item.code}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const InsuranceSearchPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [plans, setPlans] = useState<InsurancePlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // --- BENEFITS POPUP MODAL STATE ---
  const [selectedBenefitsPlan, setSelectedBenefitsPlan] = useState<InsurancePlan | null>(null);
  const [benefitSearchQuery, setBenefitSearchQuery] = useState('');
  const [benefitFilterTab, setBenefitFilterTab] = useState<'ALL' | 'INSURANCE' | 'ASSISTANCE'>('ALL');

  // --- MODIFY SEARCH FORM STATES ---
  const [isModifyOpen, setIsModifyOpen] = useState(false);
  const [rawIsq, setRawIsq] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<TabType>('International');
  const [destination, setDestination] = useState('');
  const [destinationCode, setDestinationCode] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [coverageDuration, setCoverageDuration] = useState('180');
  const [travellerDetails, setTravellerDetails] = useState<TravellerDetail[]>([{ dob: '', age: '' }]);
  const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const refDateObj = new Date();
  const maxYear = refDateObj.getFullYear() - 18;
  const maxDobStr = `${maxYear}-${String(refDateObj.getMonth() + 1).padStart(2, '0')}-${String(refDateObj.getDate()).padStart(2, '0')}`;

  const parseApiResponse = (apiResponse: any, currentIsq: any) => {
    const isq = apiResponse?.body?.isq || apiResponse?.isq || currentIsq;
    const pliData = apiResponse?.body?.isr?.iinfo?.pli || apiResponse?.isr?.iinfo?.pli;

    if (pliData && Array.isArray(pliData)) {
      const allFormattedPlans: InsurancePlan[] = [];

      pliData.forEach((pliItem: any) => {
        const packageListId = pliItem.plid;

        if (pliItem.pi && Array.isArray(pliItem.pi)) {
          pliItem.pi.forEach((plan: any) => {
            const calculatedPrice = getInsurancePlanPrice(plan, isq?.sd, isq?.ed);

            allFormattedPlans.push({
              id: plan.pid,
              plid: packageListId,
              name: plan.pi || 'Classic Plan',
              tier: (plan.pi || 'SILVER').toUpperCase(),
              assistance: '24/7 Assistance',
              travelCoverAmount: plan.pn || '$50,000',
              price: calculatedPrice,
              agentCommission: getInsuranceAgentCommission(plan, isq?.sd, isq?.ed),
              provider: plan.ip === 'ABHI' ? 'Aditya Birla Health Insurance' : plan.ip,
              totalBenefitsCount: plan.pbft?.length || 0,
              benefits: plan.pbft?.map((b: any) => b.name) || [],
              rawBenefits: plan.pbft || [],
            });
          });
        }
      });

      setPlans(allFormattedPlans);
    } else {
      setPlans([]);
    }
  };

  useEffect(() => {
    const apiResponse = location.state;
    const isq = apiResponse?.body?.isq || apiResponse?.isq;

    if (isq) {
      setRawIsq(isq);
      const sDate = isq.sd || todayStr;
      const eDate = isq.ed || '';
      const cDur = String(isq.cd || '180');
      const dCode = isq.isc?.iri?.[0]?.rkey || 'AE';
      const category: TabType = isq.ict === 'STUDENT' ? 'Students' : (isq.ict || 'International');

      setStartDate(sDate);
      setEndDate(eDate);
      setCoverageDuration(cDur);
      setDestinationCode(dCode);
      setActiveTab(category);

      const countryName = countries.getName(dCode, 'en');
      setDestination(countryName ? `${countryName} (${dCode})` : dCode);

      let initialTravellers: TravellerDetail[] = [];
      try {
        const cached = sessionStorage.getItem('insurance_initial_travellers');
        if (cached) initialTravellers = JSON.parse(cached);
      } catch (e) { }

      if (initialTravellers.length === 0 && isq.iti && Array.isArray(isq.iti)) {
        initialTravellers = isq.iti.map((t: any) => ({
          dob: '',
          age: t.age ? String(t.age) : '',
        }));
      }

      if (initialTravellers.length === 0) {
        initialTravellers = [{ dob: '', age: '' }];
      }
      setTravellerDetails(initialTravellers);
    }

    parseApiResponse(apiResponse, isq);
    setIsLoading(false);
  }, [location.state]);

  const handleTravellerCountChange = (count: number) => {
    let newDetails = [...travellerDetails];
    if (count > newDetails.length) {
      for (let i = newDetails.length; i < count; i++) {
        newDetails.push({ dob: '', age: '' });
      }
    } else {
      newDetails = newDetails.slice(0, count);
    }
    setTravellerDetails(newDetails);
  };

  const updateTraveller = (index: number, field: 'dob' | 'age', value: string) => {
    const updated = [...travellerDetails];
    if (!updated[index]) return;

    if (field === 'dob') {
      updated[index].dob = value;
      if (value) {
        const birthDate = new Date(value);
        const refDate = startDate ? new Date(startDate) : new Date();
        let calculatedAge = refDate.getFullYear() - birthDate.getFullYear();
        const m = refDate.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) {
          calculatedAge--;
        }
        updated[index].age = calculatedAge > 0 ? String(calculatedAge) : '';
      }
    } else if (field === 'age') {
      updated[index].age = value;
      if (value) {
        const ageNum = parseInt(value, 10);
        const refDate = startDate ? new Date(startDate) : new Date();
        const birthYear = refDate.getFullYear() - ageNum;
        const month = String(refDate.getMonth() + 1).padStart(2, '0');
        const day = String(refDate.getDate()).padStart(2, '0');
        updated[index].dob = `${birthYear}-${month}-${day}`;
      }
    }

    setTravellerDetails(updated);
  };

  const updateTravellerAge = (index: number, ageVal: string) => {
    const newDetails = [...travellerDetails];
    const ageNum = parseInt(ageVal || '0');
    if (ageNum < 18 && ageVal !== '') return;

    const traveller = newDetails[index];
    if (!traveller) return;

    traveller.age = ageVal;
    if (ageVal) {
      const refDate = startDate ? new Date(startDate) : new Date();
      const birthYear = refDate.getFullYear() - ageNum;
      const month = String(refDate.getMonth() + 1).padStart(2, '0');
      const day = String(refDate.getDate()).padStart(2, '0');
      traveller.dob = `${birthYear}-${month}-${day}`;
    }
    setTravellerDetails(newDetails);
  };

  const handleModifySearch = async () => {
    if (!startDate) {
      setSearchError('Please select a start date.');
      return;
    }
    if (activeTab !== 'Students' && !endDate) {
      setSearchError('Please select an end date.');
      return;
    }

    // Validate that all travellers have valid age/DOB
    const missingAge = travellerDetails.some((t) => !t.age && !t.dob);
    if (missingAge) {
      setSearchError('Please select Date of Birth or Age for all travellers.');
      setIsSearching(false);
      return;
    }

    setSearchError(null);
    setIsSearching(true);

    const ictValue = activeTab === 'Students' ? 'STUDENT' : activeTab;
    const newIsq: any = {
      sd: startDate,
      cd: coverageDuration || '180',
      ict: ictValue,
      isc: {
        iri: [{ rkey: destinationCode || 'AE', rt: 'COUNTRY' }],
      },
      iti: travellerDetails.map((t) => {
        const parsedAge = parseInt(t.age, 10);
        if (isNaN(parsedAge) || parsedAge <= 0) {
          throw new Error('Please enter Date of Birth or Age for all travellers.');
        }
        return { age: parsedAge };
      }),
    };

    if (activeTab !== 'Students') {
      newIsq.ed = endDate;
    }

    try {
      const response = await searchInsurancePackages({ isq: newIsq });
      if (response) {
        setRawIsq(newIsq);
        parseApiResponse(response, newIsq);
        sessionStorage.setItem('insurance_initial_travellers', JSON.stringify(travellerDetails));
        setIsModifyOpen(false);
      }
    } catch (err: any) {
      setSearchError('Failed to update insurance packages. Please verify parameters.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleProceedToDetails = async () => {
    const selectedPlan = plans.find((p) => p.id === selectedPlanId);
    if (!selectedPlan) return;

    setIsProcessing(true);

    const payload = {
      pli: [
        {
          plid: selectedPlan.plid,
          pi: [{ pid: selectedPlan.id }],
        },
      ],
    };

    try {
      const response = await reviewInsurancePlan(payload);
      if (response.status === true || response.statusCode === 200) {
        navigate('/insurance/dossier', {
          state: {
            reviewData: response.body,
            selectedPlan,
            bookingId: response.bookingId,
          },
        });
      } else {
        alert(response.message || 'Plan no longer available. Please refresh search.');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Plan session expired. Please re-search.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getFigmaHeaderStyle = (tier: string) => {
    const t = tier.toUpperCase();
    if (t.includes('TITANIUM')) {
      return { background: '#FFFFFF' };
    }
    if (t.includes('GOLD PLUS')) {
      return { background: 'linear-gradient(90deg, #FFFFFF 79.49%, #FFCB30 180.29%)' };
    }
    if (t.includes('GOLD') || t.includes('CLASSIC GOLD')) {
      return {
        background:
          'linear-gradient(90deg, rgba(248, 169, 13, 0.7) 0%, rgba(248, 169, 13, 0.7) 42.79%, rgba(239, 194, 105, 0.7) 100%)',
      };
    }
    if (t.includes('PLATINUM')) {
      return {
        background: 'linear-gradient(90deg, #FFFFFF 83.64%, #11B3D8 119.53%, #2F52E0 126.66%)',
      };
    }
    return { background: 'linear-gradient(90deg, #FFFFFF 70%, #9F9F9F 118.4%)' };
  };

  const tripDaysCount = calculateTripDays(startDate, endDate);

  // Dynamic grid column class so 3 or 4 cards fit on a single screen row
  const getGridColsClass = (count: number) => {
    if (count === 1) return 'grid-cols-1 max-w-md mx-auto';
    if (count === 2) return 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto';
    if (count === 3) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
  };

  // Filter benefits inside modal
  const getFilteredModalBenefits = () => {
    if (!selectedBenefitsPlan) return [];
    let list = selectedBenefitsPlan.rawBenefits || [];

    if (benefitFilterTab === 'INSURANCE') {
      list = list.filter((b: any) => b.type === 'INSURANCE_BENEFIT');
    } else if (benefitFilterTab === 'ASSISTANCE') {
      list = list.filter((b: any) => b.type === 'ASSISTANCE_BENEFIT');
    }

    if (benefitSearchQuery.trim()) {
      const q = benefitSearchQuery.toLowerCase();
      list = list.filter(
        (b: any) =>
          (b.name || '').toLowerCase().includes(q) ||
          (b.dsc || '').toLowerCase().includes(q) ||
          (b.ic || '').toLowerCase().includes(q),
      );
    }

    return list;
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F7FA] font-sans">
        <Loader2 className="animate-spin text-[#1D2B6B] mb-4" size={40} />
        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">
          Fetching available packages...
        </p>
      </div>
    );
  }

  const modalBenefitsList = getFilteredModalBenefits();

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-44 sm:pb-28 font-sans antialiased text-[#1A2B3D]">
      <InsuranceNavbar />

      {/* --- BOOKING PROGRESS STEPPER (KLAR+ Brand Palette) --- */}
      <div className="w-full bg-[#152052] text-white/80 py-2 border-b border-[#233177] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-center gap-2 sm:gap-6 flex-wrap">
          <div className="flex items-center gap-1.5 text-gray-400 font-medium">
            <span className="w-4 h-4 rounded-full bg-[#1D2B6B] text-white flex items-center justify-center text-[9px] font-bold border border-white/20">
              ✓
            </span>
            <span>1. Search</span>
          </div>
          <span className="text-gray-600">/</span>
          <div className="flex items-center gap-1.5 text-white font-bold bg-[#1D2B6B] px-3 py-0.5 rounded-full border border-blue-400/30">
            <span className="w-4 h-4 rounded-full bg-[#E31C25] text-white flex items-center justify-center text-[9px] font-black">
              2
            </span>
            <span>Insurance Selection</span>
          </div>
          <span className="text-gray-600">/</span>
          <div className="flex items-center gap-1.5 text-gray-400 font-medium hidden sm:flex">
            <span className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center text-[9px]">
              3
            </span>
            <span>Traveller Details</span>
          </div>
          <span className="text-gray-600 hidden sm:inline">/</span>
          <div className="flex items-center gap-1.5 text-gray-400 font-medium hidden md:flex">
            <span className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center text-[9px]">
              4
            </span>
            <span>Payment</span>
          </div>
        </div>
      </div>

      {/* --- TOP MODIFY SEARCH SUMMARY STRIP SECTION (KLAR+ Navy Theme) --- */}
      <div className="w-full bg-[#1D2B6B] text-white shadow-md border-b border-[#272E7C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {/* Back to Search Button */}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex items-center gap-1.5 bg-[#152052] hover:bg-[#0B153D] text-white font-bold px-3 py-1 rounded-lg text-xs transition border border-white/20 shrink-0 shadow-xs"
                title="Back to Search"
              >
                <ArrowLeft size={13} />
                <span>Back to Search</span>
              </button>

              <span className="bg-[#152052] text-amber-300 font-extrabold px-2.5 py-1 rounded text-[11px] uppercase tracking-wide border border-amber-300/30">
                {activeTab}
              </span>

              <div className="flex items-center gap-1.5 font-bold">
                <MapPin size={14} className="text-amber-400 shrink-0" />
                <span>{destination || destinationCode || 'International'}</span>
              </div>
              <span className="text-gray-400 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5 font-medium">
                <Calendar size={14} className="text-amber-400 shrink-0" />
                <span>
                  {startDate} {endDate ? `to ${endDate}` : ''}{' '}
                  {tripDaysCount > 0 && activeTab !== 'Students' && (
                    <span className="text-amber-300 font-bold">({tripDaysCount} days)</span>
                  )}
                </span>
              </div>
              <span className="text-gray-400 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5 font-medium">
                <Users size={14} className="text-amber-400 shrink-0" />
                <span>
                  {travellerDetails.length}{' '}
                  {travellerDetails.length === 1 ? 'traveller' : 'travellers'} (
                  {travellerDetails.map((t) => `${t.age} yrs`).join(', ')})
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsModifyOpen(!isModifyOpen)}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-[#1D2B6B] font-extrabold px-4 py-1.5 rounded-lg text-xs uppercase tracking-wider transition shadow-xs shrink-0"
            >
              <Edit2 size={13} />
              {isModifyOpen ? 'Close Form' : 'Modify Search'}
              {isModifyOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {/* Collapsible Modify Search Form Drawer */}
          {isModifyOpen && (
            <div className="mt-4 pt-4 border-t border-[#272E7C] bg-white text-gray-800 rounded-xl p-4 sm:p-5 shadow-2xl space-y-4 animate-in slide-in-from-top-2 duration-200 text-left">
              {/* Category Tab Options */}
              <div className="flex flex-wrap items-center gap-4 pb-3 border-b border-gray-100">
                {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map(
                  (tab) => (
                    <label
                      key={tab}
                      className="flex items-center gap-2 cursor-pointer group whitespace-nowrap"
                    >
                      <input
                        type="radio"
                        name="modifyTab"
                        checked={activeTab === tab}
                        onChange={() => setActiveTab(tab)}
                        className="w-4 h-4 text-[#1D2B6B] border-gray-300 focus:ring-0 cursor-pointer"
                      />
                      <span
                        className={`text-xs font-bold ${activeTab === tab ? 'text-[#1D2B6B]' : 'text-gray-500'
                          }`}
                      >
                        {tab}
                      </span>
                    </label>
                  ),
                )}
              </div>

              {/* Form Input Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {/* Field 1: Destination */}
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Destination *
                  </label>
                  <AirportAutocomplete
                    value={destination}
                    onSelect={(label, isoCode) => {
                      setDestination(label);
                      setDestinationCode(isoCode);
                    }}
                  />
                </div>

                {/* Field 2: Start Date */}
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Start Date *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={startDate}
                      min={todayStr}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg py-2 px-3 text-xs font-bold text-gray-800 outline-none focus:border-[#1D2B6B] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Field 3: End Date / Coverage Duration */}
                <div>
                  {activeTab === 'Students' ? (
                    <>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                        Coverage Period *
                      </label>
                      <select
                        value={coverageDuration}
                        onChange={(e) => setCoverageDuration(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg py-2 px-3 text-xs font-bold text-gray-800 outline-none focus:border-[#1D2B6B] cursor-pointer"
                      >
                        <option value="30">1 Month (30 Days)</option>
                        <option value="180">6 Months (180 Days)</option>
                        <option value="365">1 Year (365 Days)</option>
                      </select>
                    </>
                  ) : (
                    <>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                        End Date *
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        min={startDate || todayStr}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg py-2 px-3 text-xs font-bold text-gray-800 outline-none focus:border-[#1D2B6B] cursor-pointer"
                      />
                    </>
                  )}
                </div>

                {/* Field 4: Travellers Controller */}
                <div className="relative">
                  {travellerDetails.length === 1 ? (
                    <div className="flex flex-col justify-center text-left">
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Travellers *
                        </label>
                        <div className="flex items-center gap-1 bg-gray-100 rounded px-1.5 py-0.5 border border-gray-200">
                          <span className="text-[11px] font-bold text-gray-700">1</span>
                          <button
                            type="button"
                            onClick={() => handleTravellerCountChange(2)}
                            className="text-blue-600 hover:text-blue-800 font-black text-xs px-0.5 leading-none transition-colors"
                            title="Add Traveller"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Date of Birth</span>
                          <input
                            type="date"
                            value={travellerDetails[0]?.dob || ''}
                            max={maxDobStr}
                            onChange={(e) => updateTraveller(0, 'dob', e.target.value)}
                            className="bg-white border border-gray-300 rounded-lg px-2 py-1 text-[11px] font-medium text-[#2c3e50] outline-none focus:border-[#1D2B6B] w-[115px]"
                          />
                        </div>
                        <span className="text-[9px] font-bold text-gray-400 uppercase mt-3 select-none">OR</span>
                        <div className="flex flex-col">
                          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Age</span>
                          <select
                            value={travellerDetails[0]?.age || ''}
                            onChange={(e) => updateTraveller(0, 'age', e.target.value)}
                            className="bg-white border border-gray-300 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#2c3e50] outline-none focus:border-[#1D2B6B] cursor-pointer"
                          >
                            <option value="">Age</option>
                            {[...Array(83)].map((_, i) => {
                              const ageOption = i + 18;
                              return (
                                <option key={ageOption} value={ageOption}>
                                  {ageOption} yrs
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                        Travellers *
                      </label>
                      <div
                        onClick={() => setShowTravellerDropdown(!showTravellerDropdown)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg py-2 px-3 text-xs font-bold text-gray-800 outline-none flex justify-between items-center hover:bg-gray-100/60 cursor-pointer select-none"
                      >
                        <span>
                          {travellerDetails.length} Travellers ({travellerDetails.map((t) => `${t.age || '?'}y`).join(', ')})
                        </span>
                        <span className="text-[10px] font-bold text-blue-600 uppercase bg-blue-50 px-1.5 py-0.5 rounded">
                          Edit ages ▼
                        </span>
                      </div>

                      {/* Travellers Age & DOB Popover */}
                      {showTravellerDropdown && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          className="absolute z-[100] right-0 top-full mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 space-y-3 text-left animate-in slide-in-from-top-2 duration-200"
                        >
                          <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                            <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                              <Users size={16} /> Number of Travellers
                            </span>
                            <div className="flex items-center gap-2 border rounded-xl px-2 py-1 bg-gray-50">
                              <button
                                type="button"
                                onClick={() => handleTravellerCountChange(travellerDetails.length - 1)}
                                className="text-gray-500 hover:text-red-600 p-0.5 font-bold"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="text-xs font-bold text-[#1D2B6B] min-w-[16px] text-center select-none">
                                {travellerDetails.length}
                              </span>
                              <button
                                type="button"
                                disabled={travellerDetails.length >= 10}
                                onClick={() => handleTravellerCountChange(travellerDetails.length + 1)}
                                className="text-gray-500 hover:text-blue-600 p-0.5 font-bold disabled:opacity-30"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>

                          <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
                            {travellerDetails.map((t, idx) => (
                              <div key={idx} className="p-2.5 border border-gray-100 rounded-xl bg-white shadow-sm space-y-1.5">
                                <p className="text-[10px] font-bold text-[#1D2B6B] uppercase tracking-wide">
                                  Traveller {idx + 1}
                                </p>
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-medium text-gray-500">Date of Birth</label>
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="date"
                                      value={t.dob}
                                      max={maxDobStr}
                                      onChange={(e) => updateTraveller(idx, 'dob', e.target.value)}
                                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-1.5 text-xs outline-none focus:border-[#1D2B6B]"
                                    />
                                    <span className="text-[9px] font-bold text-gray-400">OR</span>
                                    <select
                                      value={t.age}
                                      onChange={(e) => updateTraveller(idx, 'age', e.target.value)}
                                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-1.5 text-xs outline-none focus:border-[#1D2B6B]"
                                    >
                                      <option value="">Age</option>
                                      {[...Array(83)].map((_, i) => {
                                        const ageOption = i + 18;
                                        return (
                                          <option key={ageOption} value={ageOption}>
                                            {ageOption} yrs
                                          </option>
                                        );
                                      })}
                                    </select>
                                  </div>
                                </div>
                                {t.dob && t.age && (
                                  <p className="text-[10px] text-green-600 font-medium">
                                    ✓ Calculated: {t.age} years
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowTravellerDropdown(false)}
                            className="w-full bg-[#1D2B6B] text-white font-bold py-1.5 rounded-xl text-xs uppercase tracking-wider hover:bg-[#152052] transition-colors"
                          >
                            Done
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {searchError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 font-semibold text-xs rounded">
                  {searchError}
                </div>
              )}

              {/* Action Button Row */}
              <div className="flex justify-end items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModifyOpen(false)}
                  className="px-5 py-2 border border-gray-300 text-gray-600 font-bold rounded-lg text-xs uppercase tracking-wider hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleModifySearch}
                  disabled={isSearching}
                  className="px-7 py-2 bg-[#1D2B6B] hover:bg-[#152052] disabled:opacity-50 text-white font-extrabold rounded-lg text-xs uppercase tracking-wider transition shadow-md flex items-center gap-2"
                >
                  {isSearching ? (
                    <>
                      Updating Results... <Loader2 className="animate-spin" size={14} />
                    </>
                  ) : (
                    <>
                      <Search size={14} /> Search Again
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- PAGE HEADING & MAIN CONTENT AREA --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 space-y-5">
        {/* Page Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-2 border-b border-gray-200/80 text-left">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1A2B3D] tracking-tight">
              Choose your travel insurance
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
              Compare plans and select the coverage that best suits your trip.
            </p>
          </div>
          {plans.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D2B6B] bg-white px-3.5 py-1.5 rounded-lg border border-gray-200 shadow-2xs self-start md:self-auto">
              <Shield size={14} className="text-[#1D2B6B]" />
              <span>{plans.length} plans available</span>
            </div>
          )}
        </div>

        {plans.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center my-8">
            <AlertCircle className="text-red-500 mx-auto mb-3" size={48} />
            <h2 className="text-gray-800 font-bold text-xl">No Plans Found</h2>
            <p className="text-gray-500 text-sm mt-1 mb-6 max-w-sm mx-auto">
              We couldn't find any insurance plans matching your selected criteria. Please modify
              your search dates, destination, or traveller ages using the bar above.
            </p>
            <button
              onClick={() => setIsModifyOpen(true)}
              className="bg-[#1D2B6B] text-white px-8 py-3 rounded-xl font-bold text-xs shadow-md inline-flex items-center gap-2"
            >
              <Edit2 size={14} /> Modify Search Parameters
            </button>
          </div>
        ) : (
          <div className={`grid gap-4 sm:gap-5 items-stretch ${getGridColsClass(plans.length)}`}>
            {plans.map((plan) => {
              const headerStyle = getFigmaHeaderStyle(plan.tier);
              const isSelected = selectedPlanId === plan.id;
              const isPopular =
                plan.tier.includes('TITANIUM') || plan.tier.includes('GOLD PLUS');

              return (
                <div
                  key={plan.id}
                  className={`bg-white rounded-2xl shadow-sm border overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none relative group h-full ${isSelected
                      ? 'border-2 border-[#1D2B6B] bg-[#1D2B6B]/[0.03] ring-4 ring-[#1D2B6B]/15 shadow-xl -translate-y-1'
                      : 'border-gray-200/90 hover:-translate-y-0.5'
                    }`}
                >
                  {/* Top Popular / Selected Ribbon Badge (KLAR+ Brand Colors) */}
                  {isSelected ? (
                    <div className="bg-[#1D2B6B] text-white text-[10px] font-black uppercase tracking-wider py-1 px-3 text-center flex items-center justify-center gap-1 shadow-xs border-b border-[#1D2B6B]">
                      <CheckCircle2 size={12} className="text-amber-300" />
                      <span>SELECTED PLAN</span>
                    </div>
                  ) : isPopular ? (
                    <div className="bg-[#152052] text-amber-300 text-[10px] font-black uppercase tracking-wider py-1 px-3 text-center flex items-center justify-center gap-1 shadow-xs">
                      <Star size={11} className="fill-amber-300 text-amber-300" />
                      <span>MOST POPULAR</span>
                    </div>
                  ) : null}

                  {/* Card Header Banner */}
                  <div>
                    <div
                      style={headerStyle}
                      className="px-4 py-3 border-b border-gray-100 flex justify-between items-center min-h-[52px]"
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-sm font-black tracking-tight text-[#1A1F4D] uppercase">
                          {plan.name}
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium">
                          {plan.assistance}
                        </span>
                      </div>

                      {plan.agentCommission > 0 && (
                        <span className="bg-[#1D2B6B]/10 text-[#1D2B6B] px-2 py-0.5 rounded-md text-[10px] font-bold border border-[#1D2B6B]/20 whitespace-nowrap">
                          Earn ₹
                          {plan.agentCommission.toLocaleString('en-IN', {
                            maximumFractionDigits: 2,
                          })}
                          *
                        </span>
                      )}
                    </div>

                    {/* Content Section with Strict Aligned Heights */}
                    <div className="p-4 space-y-3.5 text-left">
                      {/* 1. Coverage Amount Block (KLAR+ Brand Tint) */}
                      <div className="bg-[#1D2B6B]/5 border border-[#1D2B6B]/15 rounded-xl p-3 flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-bold text-[#1D2B6B]/70 uppercase tracking-wider block">
                            Medical Coverage
                          </span>
                          <span className="text-base font-black text-[#1D2B6B]">
                            {plan.travelCoverAmount}
                          </span>
                        </div>
                        <Shield className="text-[#1D2B6B]/70" size={20} />
                      </div>

                      {/* 2. Price Block (Aligned Level 2 - Visually Dominant) */}
                      <div className="border-b border-gray-100 pb-3">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                          Total Insurance Price
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <p className="text-2xl sm:text-3xl font-black text-[#1A1F4D] tracking-tight">
                            ₹{plan.price.toLocaleString()}
                          </p>
                        </div>
                        <p className="text-[10px] font-semibold text-gray-400 mt-0.5">
                          Including GST
                        </p>
                      </div>

                      {/* 3. Insurer Presentation (Aligned Level 3) */}
                      <div className="min-h-[32px]">
                        <p className="text-[10px] font-medium text-gray-400">Provided by</p>
                        <p className="text-xs font-bold text-gray-700 leading-tight">
                          {plan.provider}
                        </p>
                      </div>

                      {/* 4. Key Benefits Checklist (KLAR+ Brand Checkmarks) */}
                      <div className="space-y-1.5 pt-2 border-t border-gray-100 min-h-[145px]">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Key Benefits
                        </p>
                        <div className="space-y-1.5 text-xs text-gray-700 font-medium">
                          <div className="flex items-start gap-1.5">
                            <CheckCircle2 size={13} className="text-[#1D2B6B] shrink-0 mt-0.5" />
                            <span className="truncate">Emergency Medical Up to {plan.travelCoverAmount}</span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <CheckCircle2 size={13} className="text-[#1D2B6B] shrink-0 mt-0.5" />
                            <span className="truncate">Trip Cancellation & Flight Delay</span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <CheckCircle2 size={13} className="text-[#1D2B6B] shrink-0 mt-0.5" />
                            <span className="truncate">Lost Baggage & Passport Cover</span>
                          </div>
                          {plan.benefits.slice(0, 2).map((benefit, bIdx) => (
                            <div key={bIdx} className="flex items-start gap-1.5 text-[11px] text-gray-600">
                              <CheckCircle2 size={12} className="text-[#1D2B6B] shrink-0 mt-0.5" />
                              <span className="truncate">{benefit}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 5. Interactive Benefits Trigger (Aligned Level 5) */}
                      <div className="pt-1 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBenefitsPlan(plan);
                            setBenefitSearchQuery('');
                            setBenefitFilterTab('ALL');
                          }}
                          className="text-xs font-bold text-[#1D2B6B] hover:text-[#152052] hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>View all {plan.totalBenefitsCount || 57} benefits</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Selection Footer (KLAR+ Brand System) */}
                  <div className="p-4 pt-0 bg-white">
                    <button
                      type="button"
                      onClick={() => setSelectedPlanId(isSelected ? null : plan.id)}
                      className={`w-full py-2.5 rounded-xl text-xs font-extrabold tracking-wider uppercase transition-all duration-200 border-2 flex items-center justify-center gap-1.5 shadow-sm ${isSelected
                          ? 'bg-[#1D2B6B] border-[#1D2B6B] text-white shadow-md'
                          : 'bg-white border-[#1D2B6B] text-[#1D2B6B] hover:bg-[#1D2B6B] hover:text-white'
                        }`}
                    >
                      {isSelected ? (
                        <>
                          <Check size={15} className="text-amber-300" />
                          <span>PLAN SELECTED</span>
                        </>
                      ) : (
                        <>
                          <span>SELECT PLAN</span>
                          <ArrowRight size={13} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* --- BENEFITS POPUP MODAL (KLAR+ Brand Palette) --- */}
      {selectedBenefitsPlan && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden text-left border border-gray-100">
            {/* Modal Header */}
            <div className="bg-[#1D2B6B] text-white p-4 sm:p-5 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black uppercase tracking-wide">
                    {selectedBenefitsPlan.name} Plan
                  </h3>
                  <span className="bg-amber-400 text-[#1D2B6B] font-extrabold text-[10px] px-2 py-0.5 rounded">
                    {selectedBenefitsPlan.travelCoverAmount} Cover
                  </span>
                </div>
                <p className="text-xs text-gray-300 mt-1">
                  Insurance by {selectedBenefitsPlan.provider} | {selectedBenefitsPlan.totalBenefitsCount} Total Policy Benefits
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBenefitsPlan(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Filters & Search Bar */}
            <div className="bg-gray-50 border-b border-gray-200 px-4 sm:px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="flex items-center gap-1 bg-gray-200/70 p-1 rounded-lg text-xs w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setBenefitFilterTab('ALL')}
                  className={`px-3 py-1 rounded-md font-bold transition flex-1 sm:flex-none ${benefitFilterTab === 'ALL'
                      ? 'bg-white text-[#1D2B6B] shadow-xs'
                      : 'text-gray-600 hover:text-black'
                    }`}
                >
                  All ({selectedBenefitsPlan.rawBenefits.length})
                </button>
                <button
                  type="button"
                  onClick={() => setBenefitFilterTab('INSURANCE')}
                  className={`px-3 py-1 rounded-md font-bold transition flex-1 sm:flex-none ${benefitFilterTab === 'INSURANCE'
                      ? 'bg-white text-[#1D2B6B] shadow-xs'
                      : 'text-gray-600 hover:text-black'
                    }`}
                >
                  Insurance
                </button>
                <button
                  type="button"
                  onClick={() => setBenefitFilterTab('ASSISTANCE')}
                  className={`px-3 py-1 rounded-md font-bold transition flex-1 sm:flex-none ${benefitFilterTab === 'ASSISTANCE'
                      ? 'bg-white text-[#1D2B6B] shadow-xs'
                      : 'text-gray-600 hover:text-black'
                    }`}
                >
                  Assistance
                </button>
              </div>

              <div className="relative w-full sm:w-56">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Filter benefits..."
                  value={benefitSearchQuery}
                  onChange={(e) => setBenefitSearchQuery(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#1D2B6B]"
                />
              </div>
            </div>

            {/* Modal Benefits List Container */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 flex-1">
              {modalBenefitsList.length > 0 ? (
                modalBenefitsList.map((b: any, bIdx: number) => (
                  <div
                    key={bIdx}
                    className="p-3 rounded-xl border border-gray-100 bg-[#FAFBFD] space-y-1 hover:border-gray-200 transition"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-[#1D2B6B] shrink-0" />
                        <span className="text-xs font-bold text-gray-900">{b.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {b.ic && (
                          <span className="bg-[#1D2B6B]/10 text-[#1D2B6B] border border-[#1D2B6B]/20 text-[9px] font-bold px-2 py-0.5 rounded">
                            {b.ic}
                          </span>
                        )}
                        {b.sumins && (
                          <span className="bg-[#1D2B6B]/10 text-[#1D2B6B] border border-[#1D2B6B]/20 text-[10px] font-bold px-2 py-0.5 rounded">
                            {b.sumins}
                          </span>
                        )}
                      </div>
                    </div>
                    {b.dsc && <p className="text-[11px] text-gray-500 pl-6 leading-relaxed">{b.dsc}</p>}
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400 text-xs italic">
                  No matching benefits found for your filter query.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 border-t border-gray-200 px-4 sm:px-5 py-3 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setSelectedBenefitsPlan(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-bold rounded-lg text-xs hover:bg-gray-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlanId(selectedBenefitsPlan.id);
                  setSelectedBenefitsPlan(null);
                }}
                className="px-6 py-2 bg-[#1D2B6B] text-white font-bold rounded-lg text-xs uppercase tracking-wider hover:bg-[#152052] transition shadow-xs"
              >
                {selectedPlanId === selectedBenefitsPlan.id ? '✓ Plan Selected' : 'Select This Plan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- STICKY ACTION BOTTOM FOOTER (KLAR+ Brand System) --- */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-3 px-4 sm:px-6 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={() => navigate('/')}
              disabled={isProcessing}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-bold rounded-lg text-xs hover:bg-gray-50 hover:border-gray-400 transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft size={14} />
              <span>Back to Search</span>
            </button>

            {/* Selected Plan Status Indicator (KLAR+ Brand Tint) */}
            {selectedPlan ? (
              <div className="flex items-center gap-2 bg-[#1D2B6B]/10 border border-[#1D2B6B]/20 text-[#1D2B6B] px-3.5 py-1.5 rounded-lg text-xs font-extrabold animate-in fade-in">
                <CheckCircle2 size={15} className="text-[#1D2B6B]" />
                <span>
                  {selectedPlan.name} Selected · ₹{selectedPlan.price.toLocaleString()} (Inc. GST)
                </span>
              </div>
            ) : (
              <span className="text-xs font-medium text-gray-500 hidden md:inline">
                Select a plan above to continue
              </span>
            )}
          </div>

          <button
            onClick={handleProceedToDetails}
            disabled={!selectedPlanId || isProcessing}
            className="w-full sm:w-auto px-8 py-2.5 bg-[#1D2B6B] text-white font-extrabold rounded-lg text-xs tracking-wider uppercase hover:bg-[#152052] disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2 group"
          >
            {isProcessing ? (
              <>
                Processing... <Loader2 className="animate-spin" size={14} />
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default InsuranceSearchPage;
