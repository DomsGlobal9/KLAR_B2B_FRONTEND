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
import { getSeatDetails, getMealsAndBaggages } from '@/api/flightService.api';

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
    sessionId: string;
    mappedData: {
      bookingId: string;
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
  };
}

interface AncillaryItem {
  code: string;
  description: string;
  price: number;
  isWCAG?: boolean;
}

interface AncillarySegment {
  segments: Array<{
    segmentId: string;
    flightNumber: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    meals: AncillaryItem[];
    baggage: AncillaryItem[];
  }>;
}

interface AncillaryResponse {
  success: boolean;
  data: AncillarySegment[];
}

interface SeatInfo {
  seatNo: string;
  seatPosition: { row: number; column: number };
  isBooked: boolean;
  isLegroom: boolean;
  isAisle: boolean;
  isExitRow?: boolean;
  AirlineCode: string;
  amount: number;
  isEmdResynced: boolean;
  iswca: boolean;
}

interface SeatSegmentData {
  sData: any;
  sInfo: SeatInfo[];
}

interface SeatResponse {
  success: boolean;
  data: {
    tripSeatMap: {
      tripSeat: {
        [segmentId: string]: SeatSegmentData;
      };
    };
    bookingId: string;
    status: {
      success: boolean;
      httpStatus: number;
    };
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

  const [seatData, setSeatData] = useState<SeatResponse | null>(null);
  const [ancillaryData, setAncillaryData] = useState<AncillaryResponse | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [seatList, setSeatList] = useState<SeatInfo[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const reviewDataStr = sessionStorage.getItem('reviewData');
        if (reviewDataStr) {
          const data = JSON.parse(reviewDataStr);
          setReviewData(data);

          const sessionId = data?.data?.sessionId;
          const bookingId = data?.data?.mappedData?.bookingId;

          console.log('📦 Review Data Loaded:', data);
          console.log('🔑 Session ID:', sessionId);
          console.log('🎫 Booking ID:', bookingId);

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

          if (sessionId && bookingId) {
            setApiLoading(true);
            setApiError(null);

            try {
              console.log('🚀 Calling APIs in parallel...');
              console.log('📤 Payload for getSeatDetails:', { bookingId });
              console.log('📤 Payload for getMealsAndBaggages:', sessionId);

              const [seatResponse, ancillaryResponse] = await Promise.all([
                getSeatDetails({ bookingId }),
                getMealsAndBaggages(sessionId)
              ]);

              console.log('========================================');
              console.log('💺 SEAT API FULL RESPONSE:');
              console.log('========================================');
              console.log(JSON.stringify(seatResponse, null, 2));
              console.log('========================================');

              console.log('========================================');
              console.log('🍽️ ANCILLARY API FULL RESPONSE:');
              console.log('========================================');
              console.log(JSON.stringify(ancillaryResponse, null, 2));
              console.log('========================================');

              setSeatData(seatResponse);
              setAncillaryData(ancillaryResponse);

              if (ancillaryResponse?.data && Array.isArray(ancillaryResponse.data) && ancillaryResponse.data.length > 0) {
                const firstSegmentData = ancillaryResponse.data[0];

                if (firstSegmentData?.segments && Array.isArray(firstSegmentData.segments) && firstSegmentData.segments.length > 0) {
                  const firstSegment = firstSegmentData.segments[0];

                  console.log('📊 First Segment Data:', firstSegment);
                  console.log('🍽️ Meals from first segment:', firstSegment.meals);
                  console.log('🧳 Baggage from first segment:', firstSegment.baggage);

                  if (firstSegment.meals && Array.isArray(firstSegment.meals) && firstSegment.meals.length > 0) {
                    const transformedMeals: SSRItem[] = firstSegment.meals.map((meal: AncillaryItem) => ({
                      AirlineCode: meal.code,
                      amount: meal.price,
                      Description: meal.description,
                      iswca: meal.isWCAG || false,
                      isEmdResynced: false
                    }));
                    setMealOptions(transformedMeals);
                    console.log('✅ Transformed Meals:', transformedMeals);
                  } else {
                    console.log('⚠️ No meals found in first segment');
                  }

                  if (firstSegment.baggage && Array.isArray(firstSegment.baggage) && firstSegment.baggage.length > 0) {
                    const transformedBaggage: SSRItem[] = firstSegment.baggage.map((bag: AncillaryItem) => ({
                      AirlineCode: bag.code,
                      amount: bag.price,
                      Description: bag.description,
                      iswca: false,
                      isEmdResynced: false
                    }));
                    setBaggageOptions(transformedBaggage);
                    console.log('✅ Transformed Baggage:', transformedBaggage);
                  } else {
                    console.log('⚠️ No baggage found in first segment');
                  }
                } else {
                  console.log('⚠️ No segments found in first segment data');
                }
              } else {
                console.log('⚠️ No ancillary data found');
              }

              if (seatResponse?.data?.tripSeatMap?.tripSeat) {
                const tripSeat = seatResponse.data.tripSeatMap.tripSeat;
                const segmentIds = Object.keys(tripSeat);

                console.log('💺 Seat Data for segments:', segmentIds);

                segmentIds.forEach(segmentId => {
                  const segmentSeats = tripSeat[segmentId];
                  console.log(`💺 Segment ${segmentId} Seat Info:`, segmentSeats.sInfo);
                  console.log(`💺 Segment ${segmentId} Seat Data:`, segmentSeats.sData);

                  const totalSeats = segmentSeats.sInfo?.length || 0;
                  const bookedSeats = segmentSeats.sInfo?.filter((seat: SeatInfo) => seat.isBooked).length || 0;
                  const availableSeats = totalSeats - bookedSeats;

                  console.log(`📊 Segment ${segmentId}: Total: ${totalSeats}, Booked: ${bookedSeats}, Available: ${availableSeats}`);

                  if (segmentSeats.sInfo && segmentSeats.sInfo.length > 0) {
                    setSeatList(segmentSeats.sInfo);
                  }
                });
              }

              console.log('✅ Both APIs completed successfully!');
              console.log('📊 Final Meal Options:', mealOptions);
              console.log('📊 Final Baggage Options:', baggageOptions);

            } catch (error: any) {
              console.error('❌ Error calling APIs:', error);
              setApiError(error?.message || 'Failed to fetch ancillary data');

              if (error?.response) {
                console.error('Error Response:', error.response);
                console.error('Error Status:', error.response.status);
                console.error('Error Data:', error.response.data);
              }
            } finally {
              setApiLoading(false);
            }
          } else {
            console.warn('⚠️ Missing sessionId or bookingId:', { sessionId, bookingId });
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
      if (seatData) {
        sessionStorage.setItem('seatData', JSON.stringify(seatData));
      }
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

        {apiLoading && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700 flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Fetching seat and meal data...
            </p>
          </div>
        )}

        {apiError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">⚠️ Error: {apiError}</p>
          </div>
        )}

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
          <MobileSeatSelection
            seats={seatList}
            onSelect={() => console.log('Select seat')}
          />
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