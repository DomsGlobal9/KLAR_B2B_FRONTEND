// VisaPlans.tsx - Shows visa plans/cards for the searched country
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Shield,
  ArrowLeft,
  CheckCircle,
} from 'lucide-react';
import MainNavbar from '@/components/layout/Navbar/MainNavbar';

// ─── COUNTRY BADGE MAPPING ──────────────────────────────────────────────────

const countryBadgeMapping: Record<string, string> = {
  'Dubai': 'UAE Government',
  'UAE': 'UAE Government',
  'United Arab Emirates': 'UAE Government',
  'USA': 'US Government',
  'United States': 'US Government',
  'United States of America': 'US Government',
  'US': 'US Government',
  'UK': 'UK Government',
  'United Kingdom': 'UK Government',
  'India': 'Indian Government',
  'Canada': 'Canadian Government',
  'Australia': 'Australian Government',
  'Singapore': 'Singapore Government',
  'Thailand': 'Thai Government',
  'Malaysia': 'Malaysian Government',
  'France': 'French Government',
  'Germany': 'German Government',
  'Italy': 'Italian Government',
  'Spain': 'Spanish Government',
  'Japan': 'Japanese Government',
  'South Korea': 'South Korean Government',
  'China': 'Chinese Government',
  'New Zealand': 'New Zealand Government',
  'Brazil': 'Brazilian Government',
};

// ─── VISA DATA ─────────────────────────────────────────────────────────────

interface VisaCard {
  id: string;
  title: string;
  isPopular?: boolean;
  processingTime: string;
  stayPeriod: string;
  validity: string;
  entry: string;
  fees: string;
  country: string;
  countryAliases?: string[];
}

const visaData: VisaCard[] = [
  // ─── DUBAI / UAE ───
  {
    id: 'dubai-1',
    title: '48 Hours Transit Visa',
    processingTime: 'Upto 5 days',
    stayPeriod: '2 days',
    validity: '30 days',
    entry: 'Single',
    fees: 'INR 3,499/-',
    country: 'Dubai',
    countryAliases: ['United Arab Emirates', 'UAE', 'U.A.E.', 'Emirates'],
  },
  {
    id: 'dubai-2',
    title: '30 Days Tourist Visa',
    isPopular: true,
    processingTime: 'Upto 5 days',
    stayPeriod: '30 days',
    validity: '58 days',
    entry: 'Single',
    fees: 'INR 7,899/-',
    country: 'Dubai',
    countryAliases: ['United Arab Emirates', 'UAE', 'U.A.E.', 'Emirates'],
  },
  {
    id: 'dubai-3',
    title: '30 Days Family Tourist Visa (Includes 2 Adults + 1 Child)',
    isPopular: true,
    processingTime: 'Upto 5 days',
    stayPeriod: '30 days',
    validity: '58 days',
    entry: 'Single',
    fees: 'INR 19,999/-',
    country: 'Dubai',
    countryAliases: ['United Arab Emirates', 'UAE', 'U.A.E.', 'Emirates'],
  },
  {
    id: 'dubai-4',
    title: '96 Hours Transit Visa',
    isPopular: true,
    processingTime: 'Upto 5 days',
    stayPeriod: '4 days',
    validity: '30 days',
    entry: 'Single',
    fees: 'INR 5,299/-',
    country: 'Dubai',
    countryAliases: ['United Arab Emirates', 'UAE', 'U.A.E.', 'Emirates'],
  },
  
  // ─── USA ───
  {
    id: 'usa-1',
    title: 'B1/B2 Tourist Visa',
    isPopular: true,
    processingTime: '15-30 days',
    stayPeriod: '180 days',
    validity: '10 years',
    entry: 'Multiple',
    fees: 'USD 160/-',
    country: 'USA',
    countryAliases: ['United States', 'United States of America', 'US', 'U.S.', 'America'],
  },
  {
    id: 'usa-2',
    title: 'ESTA Visa Waiver',
    processingTime: '72 hours',
    stayPeriod: '90 days',
    validity: '2 years',
    entry: 'Multiple',
    fees: 'USD 21/-',
    country: 'USA',
    countryAliases: ['United States', 'United States of America', 'US', 'U.S.', 'America'],
  },
  {
    id: 'usa-3',
    title: 'Student Visa (F1)',
    processingTime: '30-60 days',
    stayPeriod: 'As per course',
    validity: '5 years',
    entry: 'Multiple',
    fees: 'USD 185/-',
    country: 'USA',
    countryAliases: ['United States', 'United States of America', 'US', 'U.S.', 'America'],
  },
  
  // ─── UK ───
  {
    id: 'uk-1',
    title: 'Standard Visitor Visa',
    isPopular: true,
    processingTime: '15 days',
    stayPeriod: '180 days',
    validity: '2 years',
    entry: 'Multiple',
    fees: 'GBP 100/-',
    country: 'UK',
    countryAliases: ['United Kingdom', 'England', 'Britain', 'British'],
  },
  {
    id: 'uk-2',
    title: 'Student Visa',
    processingTime: '30 days',
    stayPeriod: 'As per course',
    validity: '5 years',
    entry: 'Multiple',
    fees: 'GBP 363/-',
    country: 'UK',
    countryAliases: ['United Kingdom', 'England', 'Britain', 'British'],
  },
  {
    id: 'uk-3',
    title: 'Work Visa (Skilled Worker)',
    processingTime: '15-30 days',
    stayPeriod: '5 years',
    validity: '5 years',
    entry: 'Multiple',
    fees: 'GBP 625/-',
    country: 'UK',
    countryAliases: ['United Kingdom', 'England', 'Britain', 'British'],
  },
  
  // ─── CANADA ───
  {
    id: 'canada-1',
    title: 'Visitor Visa (Tourist)',
    isPopular: true,
    processingTime: '15-30 days',
    stayPeriod: '180 days',
    validity: '10 years',
    entry: 'Multiple',
    fees: 'CAD 100/-',
    country: 'Canada',
    countryAliases: ['CAN'],
  },
  {
    id: 'canada-2',
    title: 'Student Visa',
    processingTime: '30-60 days',
    stayPeriod: 'As per course',
    validity: '5 years',
    entry: 'Multiple',
    fees: 'CAD 150/-',
    country: 'Canada',
    countryAliases: ['CAN'],
  },
  {
    id: 'canada-3',
    title: 'Work Visa',
    processingTime: '30-45 days',
    stayPeriod: '3 years',
    validity: '3 years',
    entry: 'Multiple',
    fees: 'CAD 155/-',
    country: 'Canada',
    countryAliases: ['CAN'],
  },
  
  // ─── AUSTRALIA ───
  {
    id: 'australia-1',
    title: 'Tourist Visa (Subclass 600)',
    isPopular: true,
    processingTime: '15-30 days',
    stayPeriod: '90 days',
    validity: '1 year',
    entry: 'Multiple',
    fees: 'AUD 145/-',
    country: 'Australia',
    countryAliases: ['AUS', 'OZ'],
  },
  {
    id: 'australia-2',
    title: 'Student Visa (Subclass 500)',
    processingTime: '30-60 days',
    stayPeriod: 'As per course',
    validity: '5 years',
    entry: 'Multiple',
    fees: 'AUD 630/-',
    country: 'Australia',
    countryAliases: ['AUS', 'OZ'],
  },
  {
    id: 'australia-3',
    title: 'Working Holiday Visa',
    processingTime: '15-30 days',
    stayPeriod: '12 months',
    validity: '1 year',
    entry: 'Multiple',
    fees: 'AUD 510/-',
    country: 'Australia',
    countryAliases: ['AUS', 'OZ'],
  },
  
  // ─── INDIA ───
  {
    id: 'india-1',
    title: 'e-Tourist Visa',
    isPopular: true,
    processingTime: '3-5 days',
    stayPeriod: '30 days',
    validity: '30 days',
    entry: 'Double',
    fees: 'USD 25/-',
    country: 'India',
    countryAliases: ['Bharat', 'Hindustan'],
  },
  {
    id: 'india-2',
    title: 'e-Business Visa',
    processingTime: '3-5 days',
    stayPeriod: '180 days',
    validity: '1 year',
    entry: 'Multiple',
    fees: 'USD 80/-',
    country: 'India',
    countryAliases: ['Bharat', 'Hindustan'],
  },
  {
    id: 'india-3',
    title: 'e-Medical Visa',
    processingTime: '3-5 days',
    stayPeriod: '60 days',
    validity: '60 days',
    entry: 'Triple',
    fees: 'USD 25/-',
    country: 'India',
    countryAliases: ['Bharat', 'Hindustan'],
  },
  
  // ─── SINGAPORE ───
  {
    id: 'singapore-1',
    title: 'Tourist Visa',
    isPopular: true,
    processingTime: '3-5 days',
    stayPeriod: '30 days',
    validity: '2 years',
    entry: 'Multiple',
    fees: 'SGD 30/-',
    country: 'Singapore',
    countryAliases: ['SG', 'Lion City'],
  },
  {
    id: 'singapore-2',
    title: 'Business Visa',
    processingTime: '3-5 days',
    stayPeriod: '30 days',
    validity: '2 years',
    entry: 'Multiple',
    fees: 'SGD 30/-',
    country: 'Singapore',
    countryAliases: ['SG', 'Lion City'],
  },
  
  // ─── THAILAND ───
  {
    id: 'thailand-1',
    title: 'Tourist Visa (TR)',
    isPopular: true,
    processingTime: '5-7 days',
    stayPeriod: '60 days',
    validity: '3 months',
    entry: 'Single',
    fees: 'THB 2,000/-',
    country: 'Thailand',
    countryAliases: ['TH', 'Thai', 'Kingdom of Thailand'],
  },
  {
    id: 'thailand-2',
    title: 'Visa on Arrival',
    processingTime: 'Instant',
    stayPeriod: '15 days',
    validity: '15 days',
    entry: 'Single',
    fees: 'THB 2,000/-',
    country: 'Thailand',
    countryAliases: ['TH', 'Thai', 'Kingdom of Thailand'],
  },
  
  // ─── MALAYSIA ───
  {
    id: 'malaysia-1',
    title: 'Tourist Visa',
    isPopular: true,
    processingTime: '3-5 days',
    stayPeriod: '30 days',
    validity: '3 months',
    entry: 'Single',
    fees: 'USD 50/-',
    country: 'Malaysia',
    countryAliases: ['MY'],
  },
  {
    id: 'malaysia-2',
    title: 'e-Visa',
    processingTime: '24-48 hours',
    stayPeriod: '30 days',
    validity: '3 months',
    entry: 'Single',
    fees: 'USD 25/-',
    country: 'Malaysia',
    countryAliases: ['MY'],
  },
];

// ─── MAIN VISA PLANS ─────────────────────────────────────────────────────

export default function VisaPlans(): React.ReactElement {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [visaCards, setVisaCards] = useState<VisaCard[]>([]);
  const [displayCountry, setDisplayCountry] = useState<string>('');
  const [badgeText, setBadgeText] = useState<string>('');
  
  useEffect(() => {
    // Get country from location state or sessionStorage
    const state = location.state as { destinationCountry?: string } | null;
    let searchedCountry = '';
    
    if (state?.destinationCountry) {
      searchedCountry = state.destinationCountry;
      sessionStorage.setItem('visaCountry', searchedCountry);
    } else {
      const savedCountry = sessionStorage.getItem('visaCountry');
      if (savedCountry) {
        searchedCountry = savedCountry;
      }
    }
    
    // Filter visa cards for the searched country
    if (searchedCountry) {
      const searchLower = searchedCountry.toLowerCase().trim();
      
      const filtered = visaData.filter((card) => {
        if (card.country.toLowerCase() === searchLower) return true;
        if (card.countryAliases) {
          return card.countryAliases.some((alias) => 
            alias.toLowerCase() === searchLower
          );
        }
        return false;
      });
      
      setVisaCards(filtered);
      
      // ✅ FIXED: Check if filtered array has items before accessing
      if (filtered.length > 0 && filtered[0]) {
        setDisplayCountry(filtered[0].country);
      } else {
        setDisplayCountry(searchedCountry);
      }
      
      let govName = countryBadgeMapping[searchedCountry];
      if (!govName) {
        const matchedKey = Object.keys(countryBadgeMapping).find(
          (key) => key.toLowerCase() === searchLower
        );
        if (matchedKey) {
          govName = countryBadgeMapping[matchedKey];
        }
      }
      
      if (govName) {
        setBadgeText(`Authorised Visa Agent - Official Partner of ${govName}`);
      } else {
        setBadgeText('Authorised Visa Agent - Official Partner');
      }
    } else {
      setVisaCards([]);
      setDisplayCountry('');
      setBadgeText('');
    }
  }, [location]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleApplyNow = (card: VisaCard) => {
    console.log('🔑 Applying for:', card.title, 'to', displayCountry);
    
    sessionStorage.setItem('redirectAfterLogin', '/visa/form');
    sessionStorage.setItem('selectedVisa', JSON.stringify(card));
    sessionStorage.setItem('selectedCountry', displayCountry);
    
    navigate('/visa/form', {
      state: {
        visaDetails: card,
        destinationCountry: displayCountry,
      },
    });
  };

  return (
    <>
      {/* ─── MAIN NAVBAR ─── */}
      <MainNavbar activeService="visa" />

      {/* ─── MOBILE ONLY: HERO SECTION ─── */}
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
              VISA PLANS
            </p>
            <h1 className="text-2xl font-bold text-white leading-tight">
              Choose your visa plan
            </h1>
            <p className="text-sm text-white/80">
              Find the perfect visa for your journey.
            </p>
          </div>
        </div>
      </div>

      {/* ─── PAGE CONTENT ─── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 bg-gray-50 min-h-screen pt-20">
        
        {/* ─── VISA PLANS HEADER ─── */}
        {displayCountry && visaCards.length > 0 ? (
          <div className="text-center mb-6 mt-6">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2">
              <span className="text-[#1F2A6B]">{displayCountry}</span> Visa Plans
            </h1>
            
            {/* ─── STATIC BADGE ─── */}
            <div className="mt-4 inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
              <CheckCircle className="w-4 h-4 text-green-600" />
              99.2% Visas Approved before Time
            </div>
            
            {/* ─── DYNAMIC BADGE ─── */}
            {badgeText && (
              <div className="mt-3 text-sm text-gray-600 font-medium">
                {badgeText}
              </div>
            )}
          </div>
        ) : displayCountry && visaCards.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100 mt-6">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No Visas Available</h3>
            <p className="text-gray-500">
              We currently don't have visa options for {displayCountry}.<br />
              Please check back later or contact our support team.
            </p>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100 mt-6">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No Country Selected</h3>
            <p className="text-gray-500">
              Please search for a country to see available visa plans.
            </p>
          </div>
        )}

        {/* ─── VISA CARDS ─── */}
        {displayCountry && visaCards.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 md:w-5 md:h-5 text-[#1F2A6B]" />
              Available Visa Plans for {displayCountry}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visaCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="p-5 md:p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-bold text-gray-900">
                        {card.title}
                      </h3>
                      {card.isPopular && (
                        <span className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md whitespace-nowrap ml-2">
                          POPULAR
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between py-1 border-b border-gray-50">
                        <span className="text-gray-500">Processing time</span>
                        <span className="font-medium text-gray-800">{card.processingTime}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-gray-50">
                        <span className="text-gray-500">Stay period</span>
                        <span className="font-medium text-gray-800">{card.stayPeriod}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-gray-50">
                        <span className="text-gray-500">Validity</span>
                        <span className="font-medium text-gray-800">{card.validity}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-gray-50">
                        <span className="text-gray-500">Entry</span>
                        <span className="font-medium text-gray-800">{card.entry}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-gray-500">Fees</span>
                        <span className="font-bold text-[#1F2A6B]">{card.fees}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleApplyNow(card)}
                      className="w-full mt-4 bg-[#1F2A6B] hover:bg-[#162055] text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 text-sm"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── PLAN MY JOURNEY ─── */}
        <div className="bg-gradient-to-r from-[#1F2A6B] to-[#2A3B8A] rounded-2xl p-6 md:p-8 text-center text-white">
          <h3 className="text-lg md:text-xl font-bold mb-2">Not sure which visa to choose?</h3>
          <p className="text-white/80 text-xs md:text-sm mb-4">
            Let our visa experts guide you through the process and find the best option for your travel needs.
          </p>
          <button
            onClick={() => {
              sessionStorage.setItem('redirectAfterLogin', '/visa/form');
              navigate('/visa/form');
            }}
            className="bg-white text-[#1F2A6B] hover:bg-gray-100 font-semibold px-6 md:px-8 py-2 md:py-2.5 rounded-lg transition-colors duration-200 inline-flex items-center gap-2 text-sm md:text-base"
          >
            Contact Expert
            <span>→</span>
          </button>
        </div>
      </div>
    </>
  );
}