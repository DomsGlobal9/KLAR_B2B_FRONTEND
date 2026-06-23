import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import SectionCard from './SectionCard';
import MobileFlightHeader from './FlightHeader';
import MobileExtraBaggage from './ExtraBaggage';
import MobileSeatSelection from './MobileSeatSelection';
import MobileInflightMeals from './InflightMeals';
import MobileTravellerInfo from './MobileTravellerInfo';
import SeatLogo from '../../../../public/logo/Seat.png';
import MobilePriceInformation from './MobilePriceInformation';

interface FlightDetailsPageProps {
  onBack?: () => void;
  onContinue?: () => void;
}

interface SSRItem {
  AirlineCode: string;
  amount: number;
  Description: string;
  iswca: boolean;
  isEmdResynced: boolean;
}

interface SegmentInfo {
  SegmentID: string;
  FlightDetails: any;
  DepartureAirport: any;
  ArrivalAirport: any;
  DepartureTime: string;
  ArrivalTime: string;
  Duration: number;
  ssrInfo?: {
    MEAL?: SSRItem[];
    BAGGAGE?: SSRItem[];
    FASTFORWARD?: SSRItem[];
  };
}

interface ReviewData {
  data: {
    mappedData: {
      TripInformation: Array<{
        SegmentInformation: SegmentInfo[];
        TotalPriceList: any[];
      }>;
      totalPriceInfo: {
        totalFareDetail: {
          FareComponents: {
            BaseFare: number;
            TotalFare: number;
            TotalAdditionalFare: number;
            NetFare: number;
          };
          AdditionalFareComponents: {
            TotalAdditionalFare: {
              AirlineGSTComponent: number;
              FuelSurcharge: number;
              ManagementFee: number;
              ManagementFeeTax: number;
              OtherTaxes: number;
            };
          };
        };
      };
      searchQuery?: {
        paxInfo?: {
          AdultFare: number;
        };
      };
    };
    sessionId: string;
  };
}

const MobileAncillaryDetailsPage: React.FC<FlightDetailsPageProps> = ({ onBack, onContinue }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mealOptions, setMealOptions] = useState<SSRItem[]>([]);
  const [baggageOptions, setBaggageOptions] = useState<SSRItem[]>([]);
  const [flightDetails, setFlightDetails] = useState<any>(null);
  const [priceInfo, setPriceInfo] = useState<any>(null);
  const [adultCount, setAdultCount] = useState(1);
  const [title, setTitle] = useState('Mr.');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [openSections, setOpenSections] = useState<string[]>(['flight']);

  const [selectedBaggage, setSelectedBaggage] = useState<{ [key: string]: string | null }>({});
  const [selectedMeals, setSelectedMeals] = useState<{ [key: string]: string | null }>({});
  const [activePassenger, setActivePassenger] = useState<number>(0);

  useEffect(() => {
    const loadData = () => {
      try {
        const reviewDataStr = sessionStorage.getItem('reviewData');
        if (reviewDataStr) {
          const data = JSON.parse(reviewDataStr);
          setReviewData(data);
          
          const tripInfo = data?.data?.mappedData?.TripInformation?.[0];
          if (tripInfo) {
            const segmentInfo = tripInfo.SegmentInformation?.[0];
            if (segmentInfo) {
              setFlightDetails({
                fromCity: segmentInfo.DepartureAirport?.city || 'N/A',
                toCity: segmentInfo.ArrivalAirport?.city || 'N/A',
                date: segmentInfo.DepartureTime ? new Date(segmentInfo.DepartureTime).toLocaleDateString('en-US', { 
                  day: 'numeric', 
                  month: 'short', 
                  year: 'numeric' 
                }) : 'N/A',
                departureTime: segmentInfo.DepartureTime ? new Date(segmentInfo.DepartureTime).toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                }) : 'N/A',
                departureDate: segmentInfo.DepartureTime ? new Date(segmentInfo.DepartureTime).toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: '2-digit', 
                  day: '2-digit', 
                  year: 'numeric' 
                }) : 'N/A',
                arrivalTime: segmentInfo.ArrivalTime ? new Date(segmentInfo.ArrivalTime).toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                }) : 'N/A',
                arrivalDate: segmentInfo.ArrivalTime ? new Date(segmentInfo.ArrivalTime).toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: '2-digit', 
                  day: '2-digit', 
                  year: 'numeric' 
                }) : 'N/A',
                airline: segmentInfo.FlightDetails?.AirlineInfo?.AirlineName || 'N/A',
                flightNumber: `${segmentInfo.FlightDetails?.AirlineInfo?.AirlineCode || ''}-${segmentInfo.FlightDetails?.FlightNumber || ''}`,
                cabin: segmentInfo.FlightDetails?.CabinClass || 'Economy',
                isRefundable: segmentInfo.IsRefundableSegment || false,
                baggage: '7 Kg',
                checkIn: '15 Kg'
              });

              const ssrInfo = segmentInfo.ssrInfo;
              if (ssrInfo) {
                if (ssrInfo.MEAL && ssrInfo.MEAL.length > 0) {
                  setMealOptions(ssrInfo.MEAL);
                }
                if (ssrInfo.BAGGAGE && ssrInfo.BAGGAGE.length > 0) {
                  setBaggageOptions(ssrInfo.BAGGAGE);
                }
              }
            }
          }

          const searchQuery = data?.data?.mappedData?.searchQuery;
          if (searchQuery?.paxInfo?.AdultFare) {
            const count = searchQuery.paxInfo.AdultFare;
            setAdultCount(count);
            
            const baggageObj: { [key: string]: string | null } = {};
            const mealsObj: { [key: string]: string | null } = {};
            for (let i = 0; i < count; i++) {
              baggageObj[`P${i + 1}`] = null;
              mealsObj[`P${i + 1}`] = null;
            }
            setSelectedBaggage(baggageObj);
            setSelectedMeals(mealsObj);
          }

          const totalPriceInfo = data?.data?.mappedData?.totalPriceInfo;
          if (totalPriceInfo) {
            const fareComponents = totalPriceInfo.totalFareDetail?.FareComponents;
            const additionalFare = totalPriceInfo.totalFareDetail?.AdditionalFareComponents?.TotalAdditionalFare;
            setPriceInfo({
              baseFare: fareComponents?.BaseFare || 0,
              totalFare: fareComponents?.TotalFare || 0,
              taxesFees: additionalFare?.AirlineGSTComponent + additionalFare?.FuelSurcharge + additionalFare?.OtherTaxes || 0,
              managementFee: additionalFare?.ManagementFee || 0,
              managementFeeTax: additionalFare?.ManagementFeeTax || 0,
              totalAdditionalFare: fareComponents?.TotalAdditionalFare || 0
            });
          }
        }
      } catch (error) {
        console.error('Error loading review data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      sessionStorage.setItem('selectedBaggage', JSON.stringify(selectedBaggage));
      sessionStorage.setItem('selectedMeals', JSON.stringify(selectedMeals));
      navigate('/mobile-oneway-passenger-details');
    }
  };

  const handleBaggageSelect = (passengerKey: string, baggageId: string) => {
    setSelectedBaggage(prev => {
      const current = prev[passengerKey];
      if (current === baggageId) {
        return { ...prev, [passengerKey]: null };
      }
      return { ...prev, [passengerKey]: baggageId };
    });
  };

  const handleMealSelect = (passengerKey: string, mealId: string) => {
    setSelectedMeals(prev => {
      const current = prev[passengerKey];
      if (current === mealId) {
        return { ...prev, [passengerKey]: null };
      }
      return { ...prev, [passengerKey]: mealId };
    });
  };

  const getPassengerLabel = (index: number) => {
    return `P${index + 1}`;
  };

  const isPassengerComplete = (index: number) => {
    const key = `P${index + 1}`;
    return selectedBaggage[key] !== null;
  };

  if (loading) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading flight details...</p>
        </div>
      </div>
    );
  }

  const passengerKeys = Array.from({ length: adultCount }, (_, i) => `P${i + 1}`);

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-50 p-3 sm:p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        <button 
          className="flex items-center text-gray-600 hover:text-gray-800 mb-3 sm:mb-4 transition-colors"
          onClick={handleBack}
        >
          <svg 
            className="w-4 h-4 sm:w-5 sm:h-5 mr-1" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-xs sm:text-sm font-medium">Back</span>
        </button>

        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Flight Details</h1>

        <SectionCard 
          title="Flight Information" 
          isOpen={openSections.includes('flight')}
          onToggle={() => toggleSection('flight')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          }
        >
          <MobileFlightHeader {...flightDetails} />
        </SectionCard>

        <SectionCard 
          title="Extra Baggage" 
          isOpen={openSections.includes('baggage')}
          onToggle={() => toggleSection('baggage')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          }
        >
          <MobileExtraBaggage 
            baggageOptions={baggageOptions}
            selectedBaggage={selectedBaggage}
            onSelect={handleBaggageSelect}
            passengerKeys={passengerKeys}
            activePassenger={activePassenger}
            setActivePassenger={setActivePassenger}
            isPassengerComplete={isPassengerComplete}
          />
        </SectionCard>

        <SectionCard 
          title="Seat Selection" 
          isOpen={openSections.includes('seat')}
          onToggle={() => toggleSection('seat')}
          icon={
            <img 
              src={SeatLogo} 
              alt="Seat" 
              className="w-4 h-4 sm:w-5 sm:h-5 object-contain"
            />
          }
        >
          <MobileSeatSelection onSelect={() => console.log('Select seat')} />
        </SectionCard>

        <SectionCard 
          title="In-flight Meals" 
          isOpen={openSections.includes('meals')}
          onToggle={() => toggleSection('meals')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          }
        >
          <MobileInflightMeals 
            mealOptions={mealOptions}
            selectedMeals={selectedMeals}
            onSelect={handleMealSelect}
            passengerKeys={passengerKeys}
            activePassenger={activePassenger}
            setActivePassenger={setActivePassenger}
            isPassengerComplete={isPassengerComplete}
          />
        </SectionCard>

        <SectionCard 
          title="Traveller Information" 
          isOpen={openSections.includes('traveller')}
          onToggle={() => toggleSection('traveller')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
        >
          <MobileTravellerInfo
            title={title}
            firstName={firstName}
            lastName={lastName}
            onTitleChange={setTitle}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
          />
        </SectionCard>
        
        <MobilePriceInformation priceInfo={priceInfo} />

        <button
          onClick={handleContinue}
          className="w-full bg-[#001B85] hover:bg-blue-900 text-white font-medium py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-colors mt-3 sm:mt-4 text-sm sm:text-base"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default MobileAncillaryDetailsPage;