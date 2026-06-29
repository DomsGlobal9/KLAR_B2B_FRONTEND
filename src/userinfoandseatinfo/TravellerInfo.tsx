import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ProgressSteps from './TravellerInfo/ProgressSteps';
import TimerBanner from './TravellerInfo/TimerBanner';
import TravellerFormCard from './TravellerInfo/TravellerFormCard';
import ContactDetailsForm from './TravellerInfo/ContactDetailsForm';
import ActionButtons from './TravellerInfo/ActionButtons';
import Loader from './TravellerInfo/Loader';
import GSTInfoForm from './TravellerInfo/GSTInfoForm';
import EmergencyContactForm from './TravellerInfo/EmergencyContactForm';
import { initLocalBooking } from '@/api/flightService.api';
import TravellerInfoCard from './TravellerInfo/TravellerInfoCard';
import PriceInfoCard from './TravellerInfo/PriceInfoCard';
import MainNavbar from '@/components/layout/Navbar/MainNavbar';
import { useAuth } from '@/features/authentication/hooks/useAuth';

interface TravellerInfoProps {
  onBack?: () => void;
  onContinue?: () => void;
}

interface TravelerFormData {
  type: 'ADULT' | 'CHILD' | 'INFANT';
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  passportNumber?: string;
  passportNationality?: string;
  passportIssueDate?: string;
  passportExpiryDate?: string;
}

interface GSTInfo {
  gstNumber: string;
  registeredName: string;
  email: string;
  mobile: string;
  address: string;
}

interface EmergencyContact {
  name: string;
  email: string;
  phone: string;
}

interface DateRange {
  min: string;
  max: string;
}

interface FlightSegment {
  origin: string;
  destination: string;
  originAirport: string;
  destinationAirport: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  airline: string;
  flightNumber: string;
  refundableType?: number;
  baggage: {
    checkIn: string;
    cabin: string;
  };
  segmentType?: 'outbound' | 'return' | 'multicity';
  tripNumber?: number;
  segmentNumber?: number;
  totalSegmentsInTrip?: number;
  priceDetails?: any;
}

// Helper function to get the auth token correctly
const getAuthToken = (): string | null => {
  try {
    let token = localStorage.getItem('token') ||
      sessionStorage.getItem('token') ||
      localStorage.getItem('token_raw') ||
      sessionStorage.getItem('token_raw');

    if (!token) return null;

    if (token.startsWith('{')) {
      try {
        const parsed = JSON.parse(token);
        token = parsed.value || parsed.token || token;
      } catch (e) {
        // If parsing fails, use it as is
      }
    }

    return token || null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

export default function TravellerInfo({ onContinue }: TravellerInfoProps) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [activeTab] = useState('flights');
  const [currentStep] = useState(2);
  const [travelerCounts, setTravelerCounts] = useState({ ADULT: 1, CHILD: 0, INFANT: 0 });
  const [flightDetailsRouting, setFlightDetails] = useState(null);
  const [fareRuleData, setFareRuleData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [travelers, setTravelers] = useState<TravelerFormData[]>([]);
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [nameErrors, setNameErrors] = useState<{ [key: string]: string }>({});
  const [hasTimerExpired, setHasTimerExpired] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);
  const [flightSegments, setFlightSegments] = useState<FlightSegment[]>([]);
  const [tripType, setTripType] = useState<string>('oneway');
  const [isDataRestored, setIsDataRestored] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [priceDetails, setPriceDetails] = useState<any>(null);

  const [gstInfo, setGstInfo] = useState<GSTInfo>({
    gstNumber: '',
    registeredName: '',
    email: '',
    mobile: '',
    address: '',
  });
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>({
    name: '',
    email: '',
    phone: '',
  });
  const [showGST, setShowGST] = useState(false);
  const [bookingId, setBookingId] = useState('');

  // Use ref to prevent multiple initializations
  const hasInitialized = useRef(false);

  const getDateRangeForType = (type: 'ADULT' | 'CHILD' | 'INFANT'): DateRange => {
    const today = new Date();
    const formatDate = (date: Date): string => date.toISOString().split('T')[0] as string;

    switch (type) {
      case 'ADULT':
        const maxDate = new Date(today);
        maxDate.setFullYear(today.getFullYear() - 12);
        return { max: formatDate(maxDate), min: '1900-01-01' };
      case 'CHILD':
        const childMaxDate = new Date(today);
        childMaxDate.setFullYear(today.getFullYear() - 2);
        childMaxDate.setDate(childMaxDate.getDate() + 1);
        const childMinDate = new Date(today);
        childMinDate.setFullYear(today.getFullYear() - 12);
        return { max: formatDate(childMaxDate), min: formatDate(childMinDate) };
      case 'INFANT':
        const infantMinDate = new Date(today);
        infantMinDate.setFullYear(today.getFullYear() - 2);
        return { max: formatDate(today), min: formatDate(infantMinDate) };
      default:
        return { max: formatDate(today), min: '1900-01-01' };
    }
  };

  const isDateValidForType = (dateStr: string, type: 'ADULT' | 'CHILD' | 'INFANT'): boolean => {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    const today = new Date();
    date.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    let age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    const dayDiff = today.getDate() - date.getDate();
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) age--;

    switch (type) {
      case 'ADULT':
        return age >= 12;
      case 'CHILD':
        return age >= 2 && age < 12;
      case 'INFANT':
        return age >= 0 && age < 2;
      default:
        return false;
    }
  };

  const validateNameInput = (value: string, field: string): string => {
    let cleaned = value.replace(/[^a-zA-Z.\s]/g, '');
    cleaned = cleaned.replace(/\s+/g, ' ');
    cleaned = cleaned.trim();
    if (field === 'lastName') cleaned = cleaned.replace(/\s/g, '');
    return cleaned;
  };

  const getFlightDetails = () => {
    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    const selectedFareIndex = sessionStorage.getItem('selectedFareIndex') || '0';

    let from = 'BOM',
      to = 'DEL',
      departureDate = '2025-05-12';

    if (flightSearchParams) {
      try {
        const searchParams = JSON.parse(flightSearchParams);
        if (searchParams.from) {
          const fromMatch = searchParams.from.match(/\(([^)]+)\)/);
          from = fromMatch ? fromMatch[1] : searchParams.from.split(',')[0];
        }
        if (searchParams.to) {
          const toMatch = searchParams.to.match(/\(([^)]+)\)/);
          to = toMatch ? toMatch[1] : searchParams.to.split(',')[0];
        }
        departureDate = searchParams.departureDate || departureDate;
      } catch (error) {
        console.error('Error parsing flightSearchParams:', error);
      }
    }

    if (fullFlightDetails) {
      try {
        const parsedData = JSON.parse(fullFlightDetails);
        const flightData = parsedData.data;
        const selectedFare = flightData.fareOptions[parseInt(selectedFareIndex)];
        const baggageInfo = selectedFare?.bI || { cB: '7 Kg', iB: '15 kg' };
        const firstSegment = flightData.tripInfo?.sI?.[0];
        const lastSegment = flightData.tripInfo?.sI?.[flightData.tripInfo.sI.length - 1];

        const formatDate = (dateTimeStr: string) => {
          if (!dateTimeStr) return departureDate;
          const date = new Date(dateTimeStr);
          return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
        };

        const formatTime = (dateTimeStr: string) => {
          if (!dateTimeStr) return '';
          const date = new Date(dateTimeStr);
          return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
        };

        const totalDuration = flightData.totalDuration || 290;
        const hours = Math.floor(totalDuration / 60);
        const minutes = totalDuration % 60;
        const totalStops = flightData.totalStops || 0;

        return {
          airline: flightData.airlines?.[0]?.name || 'Air India',
          flightNumber: flightData.flightNumbers?.join(', ') || 'AI-640',
          from: firstSegment?.da?.cityCode || from,
          to: lastSegment?.aa?.cityCode || to,
          departureDate: formatDate(firstSegment?.dt),
          departureTime: formatTime(firstSegment?.dt),
          arrivalDate: formatDate(lastSegment?.at),
          arrivalTime: formatTime(lastSegment?.at),
          duration: `${hours}h ${minutes}m`,
          stops:
            totalStops === 0 ? 'Non-stop' : totalStops === 1 ? '1 Stop' : `${totalStops} Stops`,
          baggage: { cabin: baggageInfo.cB || '7 Kg', checkin: baggageInfo.iB || '15 kg' },
        };
      } catch (error) {
        console.error('Error parsing fullFlightDetails:', error);
      }
    }

    return {
      airline: 'Air India',
      flightNumber: 'AI-640',
      from,
      to,
      departureDate,
      departureTime: '06:00 PM',
      arrivalDate: departureDate,
      arrivalTime: '01:10 AM',
      duration: '4h 50m',
      stops: '1 Stop',
      baggage: { cabin: '7 Kg', checkin: '15 kg' },
    };
  };


  const steps = [
    { id: 1, name: 'Flights' },
    { id: 2, name: 'Traveller Information' },
    { id: 3, name: 'Seat & Meal' },
    { id: 4, name: 'Payment method' },
    { id: 5, name: 'Booking Confirmed' },
  ];

  // Function to extract price details from onewayReviewData
  const extractPriceDetails = (data: any) => {
    try {
      // Get the mappedData from the response
      const mappedData = data?.data?.mappedData || data?.mappedData || data;

      if (!mappedData) {
        console.log('No mappedData found');
        return null;
      }

      // Get total price info
      const totalPriceInfo = mappedData.totalPriceInfo;
      let fareComponents: any = {};
      let additionalFareComponents: any = {};

      if (totalPriceInfo?.totalFareDetail) {
        fareComponents = totalPriceInfo.totalFareDetail.FareComponents || {};
        additionalFareComponents = totalPriceInfo.totalFareDetail.AdditionalFareComponents?.TotalAdditionalFare || {};
      }

      // If no totalPriceInfo, try to get from TripInformation
      if (!totalPriceInfo && mappedData.TripInformation?.[0]?.TotalPriceList?.[0]?.FareDetails?.AdultFare) {
        const adultFare = mappedData.TripInformation[0].TotalPriceList[0].FareDetails.AdultFare;
        fareComponents = adultFare.FareComponents || {};
        additionalFareComponents = adultFare.AdditionalFareComponents?.TotalAdditionalFare || {};
      }

      // Now safely access properties with optional chaining and fallbacks
      const baseFare = fareComponents?.BaseFare || 0;
      const totalFare = fareComponents?.TotalFare || 0;

      const airlineGSTComponent = additionalFareComponents?.AirlineGSTComponent || 0;
      const fuelSurcharge = additionalFareComponents?.FuelSurcharge || 0;
      const otherTaxes = additionalFareComponents?.OtherTaxes || 0;
      const managementFee = additionalFareComponents?.ManagementFee || 0;
      const managementFeeTax = additionalFareComponents?.ManagementFeeTax || 0;

      const priceDetails = {
        baseFare: baseFare,
        airlineGSTComponent: airlineGSTComponent,
        fuelSurcharge: fuelSurcharge,
        otherTaxes: otherTaxes,
        managementFee: managementFee,
        managementFeeTax: managementFeeTax,
        totalFare: totalFare,
        addOnsTotal: 0,
        totalAmount: totalFare
      };

      console.log('💰 Extracted price details:', priceDetails);
      return priceDetails;
    } catch (error) {
      console.error('Error extracting price details:', error);
      return null;
    }
  };

  // Function to extract flight details from onewayReviewData
  const extractFlightDetailsFromOnewayReview = (
    data: any,
    tripIndex: number = 0,
    segmentIndex: number = 0,
  ) => {
    try {
      const mappedData = data?.data?.mappedData || data?.mappedData || data;
      const tripInfo = mappedData?.TripInformation?.[tripIndex];
      if (!tripInfo) {
        return null;
      }

      const segmentInfo = tripInfo?.SegmentInformation?.[segmentIndex];
      if (!segmentInfo) {
        return null;
      }

      const departureAirport = segmentInfo.DepartureAirport;
      const arrivalAirport = segmentInfo.ArrivalAirport;
      const flightDetailsData = segmentInfo.FlightDetails;
      const departureTime = segmentInfo.DepartureTime;
      const arrivalTime = segmentInfo.ArrivalTime;
      const duration = segmentInfo.Duration;
      const paxInfo = mappedData?.searchQuery?.paxInfo || data?.searchQuery?.paxInfo;

      const totalPriceList = tripInfo?.TotalPriceList;
      const fareDetails = totalPriceList?.[0]?.FareDetails?.AdultFare;
      const baggage = fareDetails?.BaggageInfo || {};

      const fareComponents: any = fareDetails?.FareComponents || {};
      const additionalFareComponents: any = fareDetails?.AdditionalFareComponents?.TotalAdditionalFare || {};

      const baseFare = fareComponents?.BaseFare || 0;
      const totalFare = fareComponents?.TotalFare || 0;
      const totalAdditionalFare = fareComponents?.TotalAdditionalFare || 0;

      const airlineGSTComponent = additionalFareComponents?.AirlineGSTComponent || 0;
      const fuelSurcharge = additionalFareComponents?.FuelSurcharge || 0;
      const otherTaxes = additionalFareComponents?.OtherTaxes || 0;
      const managementFee = additionalFareComponents?.ManagementFee || 0;
      const managementFeeTax = additionalFareComponents?.ManagementFeeTax || 0;

      const hours = Math.floor(duration / 60);
      const minutes = duration % 60;
      const formattedDuration = `${hours}h ${minutes}m`;

      const formatDateTime = (dateTimeStr: string) => {
        if (!dateTimeStr) return { date: '', time: '' };
        const date = new Date(dateTimeStr);
        return {
          date: date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }),
          time: date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }),
        };
      };

      const formatDateFull = (dateTimeStr: string) => {
        if (!dateTimeStr) return '';
        const date = new Date(dateTimeStr);
        return date.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        });
      };

      const departure = formatDateTime(departureTime);
      const arrival = formatDateTime(arrivalTime);

      const refundableType = fareDetails?.RefundableType;

      let checkInBaggage = baggage.CheckInBaggage || '';
      if (checkInBaggage) {
        checkInBaggage = checkInBaggage.replace('Kilograms', 'Kg').trim();
      }

      return {
        origin: departureAirport?.city || '',
        destination: arrivalAirport?.city || '',
        originAirport: departureAirport?.AirlineName || '',
        destinationAirport: arrivalAirport?.AirlineName || '',
        departureDate: departure.date || '',
        departureTime: departure.time || '',
        arrivalDate: formatDateFull(arrivalTime),
        arrivalTime: arrival.time || '',
        duration: formattedDuration,
        stops: segmentInfo.NumberOfStops || 0,
        airline: flightDetailsData?.AirlineInfo?.AirlineName || '',
        flightNumber: flightDetailsData?.FlightNumber || '',
        refundableType: refundableType,
        baggage: {
          checkIn: checkInBaggage || '',
          cabin: baggage.ClassCode || '',
        },
        passengerCount: (paxInfo?.AdultFare || 0) + (paxInfo?.ChildFare || 0) + (paxInfo?.INFANT || 0),
        adultCount: paxInfo?.AdultFare || 0,
        childCount: paxInfo?.ChildFare || 0,
        infantCount: paxInfo?.INFANT || 0,
        priceDetails: {
          baseFare: baseFare,
          airlineGSTComponent: airlineGSTComponent,
          fuelSurcharge: fuelSurcharge,
          otherTaxes: otherTaxes,
          managementFee: managementFee,
          managementFeeTax: managementFeeTax,
          totalFare: totalFare,
          addOnsTotal: 0,
          totalAmount: totalFare
        },
      };
    } catch (error) {
      console.error('Error extracting flight details from onewayReviewData:', error);
      return null;
    }
  };

  // Function to save current state before redirecting to login
  const saveCurrentStateForRedirect = () => {
    const currentState = {
      travellers: travelers,
      contactDetails: {
        email: email,
        phone: `${countryCode}${mobileNumber}`,
        countryCode: countryCode,
      },
      gstInfo: showGST ? gstInfo : null,
      emergencyContact: emergencyContact,
      passengerCounts: {
        adult: travelerCounts.ADULT,
        child: travelerCounts.CHILD,
        infant: travelerCounts.INFANT,
      },
      showGST: showGST,
      bookingId: bookingId,
      timestamp: new Date().toISOString(),
    };

    sessionStorage.setItem('pendingTravellerData', JSON.stringify(currentState));
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
  };

  // Function to restore state after login
  const restoreStateAfterLogin = () => {
    try {
      const pendingData = sessionStorage.getItem('pendingTravellerData');
      if (pendingData) {
        const parsedData = JSON.parse(pendingData);

        // Check if data is recent (less than 5 minutes old)
        const timestamp = new Date(parsedData.timestamp);
        const now = new Date();
        const timeDiff = (now.getTime() - timestamp.getTime()) / 1000 / 60;

        if (timeDiff > 5) {
          sessionStorage.removeItem('pendingTravellerData');
          return false;
        }

        console.log('🔄 Restoring data:', parsedData);

        // CRITICAL: Restore passenger counts FIRST
        if (parsedData.passengerCounts) {
          setTravelerCounts({
            ADULT: parsedData.passengerCounts.adult || 1,
            CHILD: parsedData.passengerCounts.child || 0,
            INFANT: parsedData.passengerCounts.infant || 0,
          });
        }

        // Restore travellers with proper structure
        if (parsedData.travellers && parsedData.travellers.length > 0) {
          const restoredTravelers = parsedData.travellers.map((traveler: any) => ({
            type: traveler.type || 'ADULT',
            title: traveler.title || (traveler.type === 'ADULT' ? 'Mr' : 'Master'),
            firstName: traveler.firstName || '',
            lastName: traveler.lastName || '',
            dateOfBirth: traveler.dateOfBirth || '',
            passportNumber: traveler.passportNumber || '',
            passportNationality: traveler.passportNationality || '',
            passportIssueDate: traveler.passportIssueDate || '',
            passportExpiryDate: traveler.passportExpiryDate || '',
          }));
          console.log('👥 Restored travelers:', restoredTravelers);
          setTravelers(restoredTravelers);
        }

        // Restore contact details
        if (parsedData.contactDetails) {
          setEmail(parsedData.contactDetails.email || '');
          setCountryCode(parsedData.contactDetails.countryCode || '+91');
          setMobileNumber(parsedData.contactDetails.phone?.replace(/^\+\d{1,3}/, '') || '');
        }

        // Restore GST info
        if (parsedData.gstInfo) {
          setGstInfo(parsedData.gstInfo);
          setShowGST(true);
        }

        // Restore emergency contact
        if (parsedData.emergencyContact) {
          setEmergencyContact(parsedData.emergencyContact);
        }

        // Restore booking ID
        if (parsedData.bookingId) {
          setBookingId(parsedData.bookingId);
        }

        // Clear the pending data after restoration
        sessionStorage.removeItem('pendingTravellerData');
        sessionStorage.removeItem('redirectAfterLogin');

        setIsDataRestored(true);
        setIsInitialized(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error restoring state after login:', error);
      return false;
    }
  };

  // Check for pending data after login
  useEffect(() => {
    if (isAuthenticated && user) {
      const pendingData = sessionStorage.getItem('pendingTravellerData');
      if (pendingData && !isDataRestored) {
        console.log('Restoring traveller data after login...');
        restoreStateAfterLogin();
      }
    }
  }, [isAuthenticated, user, isDataRestored]);

  // Initialize travelers only once when counts change and not restored
  useEffect(() => {
    if (isDataRestored || isInitialized) {
      console.log('⏭️ Skipping initialization - already restored or initialized');
      return;
    }

    const totalTravelers = travelerCounts.ADULT + travelerCounts.CHILD + travelerCounts.INFANT;
    if (totalTravelers > 0 && travelers.length === 0) {
      console.log('🆕 Initializing travelers from counts:', travelerCounts);
      const initialTravelers: TravelerFormData[] = [];
      for (let i = 0; i < travelerCounts.ADULT; i++) {
        initialTravelers.push({
          type: 'ADULT',
          title: 'Mr',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          passportNumber: '',
          passportNationality: '',
          passportIssueDate: '',
          passportExpiryDate: '',
        });
      }
      for (let i = 0; i < travelerCounts.CHILD; i++) {
        initialTravelers.push({
          type: 'CHILD',
          title: 'Master',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          passportNumber: '',
          passportNationality: '',
          passportIssueDate: '',
          passportExpiryDate: '',
        });
      }
      for (let i = 0; i < travelerCounts.INFANT; i++) {
        initialTravelers.push({
          type: 'INFANT',
          title: 'Master',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          passportNumber: '',
          passportNationality: '',
          passportIssueDate: '',
          passportExpiryDate: '',
        });
      }
      setTravelers(initialTravelers);
      setIsInitialized(true);
    }
  }, [travelerCounts, isDataRestored, isInitialized, travelers.length]);

  // Debug effect to verify data restoration
  useEffect(() => {
    if (isDataRestored && travelers.length > 0 && email) {
      console.log('✅ Data restored successfully:', {
        travelerCount: travelers.length,
        travelers: travelers,
        email,
        mobileNumber,
        hasGST: showGST,
        hasEmergency: !!emergencyContact.name
      });
    }
  }, [isDataRestored, travelers, email, mobileNumber, showGST, emergencyContact]);

  // Load and process onewayReviewData
  useEffect(() => {
    const onewayReviewData = sessionStorage.getItem('onewayReviewData');
    const tripTypeFromStorage = sessionStorage.getItem('tripType') || 'oneway';

    if (onewayReviewData) {
      try {
        const parsedData = JSON.parse(onewayReviewData);
        console.log('📦 onewayReviewData loaded:', parsedData);

        // Extract price details
        const extractedPriceDetails = extractPriceDetails(parsedData);
        if (extractedPriceDetails) {
          console.log('💰 Setting price details:', extractedPriceDetails);
          setPriceDetails(extractedPriceDetails);
        }

        // Extract flight segments
        const mappedData = parsedData?.data?.mappedData || parsedData?.mappedData || parsedData;
        const tripInfoArray = mappedData?.TripInformation || [];

        const searchType = mappedData?.searchQuery?.searchType || tripTypeFromStorage;

        let allSegments: FlightSegment[] = [];

        tripInfoArray.forEach((trip: any, tripIndex: number) => {
          const segmentInfoArray = trip?.SegmentInformation || [];

          segmentInfoArray.forEach((segmentIndex: number) => {
            const extractedData = extractFlightDetailsFromOnewayReview(
              parsedData,
              tripIndex,
              segmentIndex,
            );

            if (extractedData) {
              let segmentType: 'outbound' | 'return' | 'multicity' = 'multicity';

              if (searchType === 'RETURN') {
                segmentType = tripIndex === 0 ? 'outbound' : 'return';
              } else if (searchType === 'MULTICITY') {
                segmentType = 'multicity';
              }

              allSegments.push({
                ...extractedData,
                segmentType: segmentType,
                tripNumber: tripIndex + 1,
                segmentNumber: segmentIndex + 1,
                totalSegmentsInTrip: segmentInfoArray.length,
              });
            }
          });
        });

        let finalTripType = 'oneway';
        if (searchType === 'RETURN') {
          finalTripType = 'roundtrip';
        } else if (searchType === 'MULTICITY') {
          finalTripType = 'multicity';
        }

        setTripType(finalTripType);
        setFlightSegments(allSegments);
        console.log('✈️ Flight segments extracted:', allSegments.length);
      } catch (error) {
        console.error('Error parsing onewayReviewData:', error);
      }
    }
  }, []);

  useEffect(() => {
    const storedReviewData = sessionStorage.getItem('reviewData');
    if (storedReviewData) {
      try {
        const parsedReviewData = JSON.parse(storedReviewData);
        setReviewData(parsedReviewData);
      } catch (error) {
        console.error('Error parsing review data:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) {
      setHasTimerExpired(true);
      sessionStorage.removeItem('travelerInfo');
      sessionStorage.removeItem('currentBooking');
      sessionStorage.removeItem('currentTravelers');
      sessionStorage.removeItem('currentContactDetails');
      sessionStorage.removeItem('travellerInfoValidated');
      navigate('/', { replace: true });
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, navigate]);

  useEffect(() => {
    const storedTimer = sessionStorage.getItem('bookingTimer');
    const timerStartTime = sessionStorage.getItem('timerStartTime');

    if (storedTimer && timerStartTime) {
      const elapsedSeconds = Math.floor((Date.now() - parseInt(timerStartTime)) / 1000);
      const remainingTime = Math.max(0, parseInt(storedTimer) - elapsedSeconds);
      if (remainingTime <= 0) {
        setTimeLeft(0);
        setHasTimerExpired(true);
        sessionStorage.removeItem('bookingTimer');
        sessionStorage.removeItem('timerStartTime');
        navigate('/', { replace: true });
      } else {
        setTimeLeft(remainingTime);
      }
    } else {
      setTimeLeft(15 * 60);
      sessionStorage.setItem('bookingTimer', (15 * 60).toString());
      sessionStorage.setItem('timerStartTime', Date.now().toString());
    }
  }, [navigate]);

  useEffect(() => {
    if (timeLeft > 0) {
      sessionStorage.setItem('bookingTimer', timeLeft.toString());
      sessionStorage.setItem('timerStartTime', Date.now().toString());
    }
  }, [timeLeft]);

  // Main initialization - only run once
  useEffect(() => {
    if (hasInitialized.current) {
      return;
    }
    hasInitialized.current = true;

    // Check for stored traveller data first
    const pendingData = sessionStorage.getItem('pendingTravellerData');
    if (pendingData && isAuthenticated) {
      console.log('Loading stored traveller data...');
      restoreStateAfterLogin();
      return;
    }

    // Only initialize if no pending data
    const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');
    if (priceAvailabilityResponse) {
      try {
        const parsedPriceResponse = JSON.parse(priceAvailabilityResponse);
        if (parsedPriceResponse.data?.passengerSummary) {
          setTravelerCounts({
            ADULT: parsedPriceResponse.data.passengerSummary.adult || 1,
            CHILD: parsedPriceResponse.data.passengerSummary.child || 0,
            INFANT: parsedPriceResponse.data.passengerSummary.infant || 0,
          });
        }
        if (parsedPriceResponse.data?.bookingId) {
          setBookingId(parsedPriceResponse.data.bookingId);
        }
      } catch (error) {
        console.error('Error parsing price availability response:', error);
      }
    }

    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    if (flightSearchParams) {
      try {
        const parsedData = JSON.parse(flightSearchParams);
        if (parsedData.travelerDetails) {
          const counts = {
            ADULT: parsedData.travelerDetails.adults || 1,
            CHILD: parsedData.travelerDetails.children || 0,
            INFANT: parsedData.travelerDetails.infants || 0,
          };
          setTravelerCounts(counts);
        }
      } catch (error) {
        console.error('Error parsing flight search params:', error);
      }
    }

    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    if (fullFlightDetails) {
      try {
        const parsedFlightDetails = JSON.parse(fullFlightDetails);
        setFlightDetails(parsedFlightDetails);
      } catch (error) {
        console.error('Error parsing full flight details:', error);
      }
    }

    const fareRuleData = sessionStorage.getItem('fareRuleData');
    if (fareRuleData) {
      try {
        const parsedFareRule = JSON.parse(fareRuleData);
        setFareRuleData(parsedFareRule);
      } catch (error) {
        console.error('Error parsing fare rule data:', error);
      }
    }
  }, []);

  const updateTraveler = (index: number, field: keyof TravelerFormData, value: string) => {
    const updatedTravelers = [...travelers];
    updatedTravelers[index] = {
      ...updatedTravelers[index],
      [field]: value
    } as TravelerFormData;
    setTravelers(updatedTravelers);
  };

  const validatePassportDates = (issueDate: string, expiryDate: string): boolean => {
    if (!issueDate || !expiryDate) return true;
    const issue = new Date(issueDate);
    const expiry = new Date(expiryDate);
    return expiry > issue;
  };

  const handleContinue = async () => {
    if (timeLeft <= 0) {
      navigate('/', { replace: true });
      return;
    }

    // ===== VALIDATE FORM FIRST =====
    let hasErrors = false;
    const newErrors: { [key: string]: string } = {};

    travelers.forEach((traveler, index) => {
      if (!traveler.firstName.trim()) {
        newErrors[`firstName_${index}`] = 'First name is required';
        hasErrors = true;
      } else if (traveler.firstName.length < 2) {
        newErrors[`firstName_${index}`] = 'First name must be at least 2 characters';
        hasErrors = true;
      }

      if (!traveler.lastName.trim()) {
        newErrors[`lastName_${index}`] = 'Last name is required';
        hasErrors = true;
      } else if (traveler.lastName.length < 2) {
        newErrors[`lastName_${index}`] = 'Last name must be at least 2 characters';
        hasErrors = true;
      }

      if (!traveler.dateOfBirth) {
        newErrors[`dob_${index}`] = 'Date of birth is required';
        hasErrors = true;
      } else if (!isDateValidForType(traveler.dateOfBirth, traveler.type)) {
        newErrors[`dob_${index}`] = `Invalid date of birth for ${traveler.type.toLowerCase()}`;
        hasErrors = true;
      }

      const hasAnyPassportField =
        traveler.passportNumber || traveler.passportIssueDate || traveler.passportExpiryDate;

      if (hasAnyPassportField) {
        if (!traveler.passportNumber) {
          newErrors[`passport_${index}`] =
            'Passport number is required when filling passport details';
          hasErrors = true;
        } else if (traveler.passportNumber.length < 6 || traveler.passportNumber.length > 9) {
          newErrors[`passport_${index}`] = 'Passport number must be between 6-9 characters';
          hasErrors = true;
        }

        if (!traveler.passportIssueDate) {
          newErrors[`passport_issue_${index}`] = 'Passport issue date is required';
          hasErrors = true;
        }

        if (!traveler.passportExpiryDate) {
          newErrors[`passport_expiry_${index}`] = 'Passport expiry date is required';
          hasErrors = true;
        }

        if (traveler.passportIssueDate && traveler.passportExpiryDate) {
          if (!validatePassportDates(traveler.passportIssueDate, traveler.passportExpiryDate)) {
            newErrors[`passport_dates_${index}`] = 'Passport expiry date must be after issue date';
            hasErrors = true;
          }
        }
      }
    });

    if (!email) {
      newErrors['email'] = 'Email is required';
      hasErrors = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors['email'] = 'Please enter a valid email address';
      hasErrors = true;
    }

    if (!mobileNumber) {
      newErrors['mobileNumber'] = 'Mobile number is required';
      hasErrors = true;
    } else if (!/^\d{10}$/.test(mobileNumber.replace(/\s/g, ''))) {
      newErrors['mobileNumber'] = 'Please enter a valid 10-digit mobile number';
      hasErrors = true;
    }

    const hasAnyEmergencyField =
      emergencyContact.name || emergencyContact.email || emergencyContact.phone;

    if (hasAnyEmergencyField) {
      if (emergencyContact.name && !emergencyContact.name.trim()) {
        newErrors['emergency_name'] = 'Emergency contact name is required if provided';
        hasErrors = true;
      }
      if (emergencyContact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emergencyContact.email)) {
        newErrors['emergency_email'] = 'Please enter a valid emergency contact email';
        hasErrors = true;
      }
      if (emergencyContact.phone && !/^\d{10}$/.test(emergencyContact.phone.replace(/\s/g, ''))) {
        newErrors['emergency_phone'] = 'Please enter a valid 10-digit emergency contact number';
        hasErrors = true;
      }
    }

    if (showGST && gstInfo.gstNumber) {
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstInfo.gstNumber)) {
        newErrors['gst_number'] = 'Please enter a valid GST number';
        hasErrors = true;
      }
      if (!gstInfo.registeredName) {
        newErrors['gst_name'] = 'Registered name is required for GST';
        hasErrors = true;
      }
    }

    if (hasErrors) {
      setNameErrors(newErrors);
      const firstErrorField = Object.keys(newErrors)[0];
      const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
      if (errorElement) errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // ===== STORE DATA IN SESSION STORAGE FIRST =====
    const storedBookingId = sessionStorage.getItem('bookingId');
    const finalBookingId = storedBookingId || bookingId;

    const payload = {
      bookingId: finalBookingId,
      email: email.trim().toLowerCase(),
      phone: `${countryCode}${mobileNumber.replace(/\s/g, '')}`,
      isHold: false,
      travellers: travelers.map((traveler) => {
        const hasPassportData =
          traveler.passportNumber || traveler.passportIssueDate || traveler.passportExpiryDate;

        return {
          title: traveler.title,
          paxType: traveler.type,
          firstName: traveler.firstName.trim().replace(/\s+/g, ' '),
          lastName: traveler.lastName.trim(),
          dob: traveler.dateOfBirth,
          ...(hasPassportData && {
            passportNumber: traveler.passportNumber?.toUpperCase(),
            passportNationality: traveler.passportNationality || 'IN',
            passportIssueDate: traveler.passportIssueDate,
            passportExpiryDate: traveler.passportExpiryDate,
          }),
          ssrSeatInfos: [],
          ssrMealInfos: [],
          ssrBaggageInfos: [],
        };
      }),
      ...(showGST &&
        gstInfo.gstNumber && {
        gstInfo: {
          gstNumber: gstInfo.gstNumber,
          registeredName: gstInfo.registeredName,
          email: gstInfo.email || email,
          mobile: gstInfo.mobile || `${countryCode}${mobileNumber}`,
          address: gstInfo.address,
        },
      }),
      emergencyContact: {
        name: emergencyContact.name || `${travelers[0]?.firstName} ${travelers[0]?.lastName}`,
        email: emergencyContact.email || email,
        phone: emergencyContact.phone || `${countryCode}${mobileNumber}`,
      },
    };

    const allTravellerDetails = {
      travellers: payload.travellers,
      contactDetails: {
        email: payload.email,
        phone: payload.phone,
        countryCode: countryCode,
      },
      gstInfo: payload.gstInfo || null,
      emergencyContact: payload.emergencyContact,
      totalPassengers: travelers.length,
      passengerCounts: {
        adult: travelerCounts.ADULT,
        child: travelerCounts.CHILD,
        infant: travelerCounts.INFANT,
      },
      timestamp: new Date().toISOString(),
      bookingId: finalBookingId,
    };

    sessionStorage.setItem('allTravellerDetails', JSON.stringify(allTravellerDetails));
    sessionStorage.setItem('bookingPayload', JSON.stringify(payload));
    sessionStorage.setItem('travelerInfo', JSON.stringify(payload.travellers));
    sessionStorage.setItem(
      'currentContactDetails',
      JSON.stringify({
        email: payload.email,
        phone: payload.phone,
      }),
    );
    sessionStorage.setItem('travellerInfoValidated', 'true');

    const currentPath = window.location.pathname;
    sessionStorage.setItem('redirectAfterLogin', currentPath);

    if (!isAuthenticated) {
      saveCurrentStateForRedirect();
      navigate('/b2b', {
        state: {
          from: currentPath,
          message: 'Please login to continue with your booking',
        },
      });
      return;
    }

    setIsLoading(true);

    try {
      const token = getAuthToken();
      const bookingResponse = await initLocalBooking(payload as any);

      if (bookingResponse.success && bookingResponse.data.travellers) {
        const travellerIds = bookingResponse.data.travellers.map((t: any) => t.travellerId);
        sessionStorage.setItem('travellerIds', JSON.stringify(travellerIds));
      }

      sessionStorage.setItem('bookingInitResponse', JSON.stringify(bookingResponse));

      const responseBookingId = bookingResponse.data?.bookingId || finalBookingId;
      if (responseBookingId) {
        sessionStorage.setItem('bookingId', responseBookingId);
        const updatedDetails = {
          ...allTravellerDetails,
          bookingId: responseBookingId,
        };
        sessionStorage.setItem('allTravellerDetails', JSON.stringify(updatedDetails));
      }

      sessionStorage.removeItem('bookingTimer');
      sessionStorage.removeItem('timerStartTime');

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (onContinue) {
        onContinue();
      } else {
        navigate('/seat-selection', {
          state: {
            reviewData: reviewData,
            bookingId: responseBookingId,
            travelerInfo: payload.travellers,
            contactDetails: {
              email: payload.email,
              phone: payload.phone,
            },
          },
        });
      }
    } catch (error: any) {
      console.error('Error in handleContinue:', error);

      if (error.response?.status === 401) {
        alert('Your session has expired. Please login again.');
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        localStorage.removeItem('token_raw');
        sessionStorage.removeItem('token_raw');

        navigate('/b2b', {
          state: {
            from: window.location.pathname,
            message: 'Your session has expired. Please login again.',
          },
        });
      } else {
        alert('An error occurred while processing your request. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoading && <Loader />}
      <MainNavbar activeService={activeTab as 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday' | 'cabs'} />
      <div className="mt-20">
        <ProgressSteps steps={steps} currentStep={currentStep} />
      </div>
      <TimerBanner timeLeft={timeLeft} formatTime={formatTime} />

      <div className="w-full max-w-[1800px] mx-auto px-6 py-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Fill Traveller Details</h2>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-[70%]">
            <TravellerInfoCard
              flightSegments={flightSegments}
              tripType={tripType}
              passengerCount={{
                adult: travelerCounts.ADULT,
                child: travelerCounts.CHILD,
                infant: travelerCounts.INFANT,
                ADULT: travelerCounts.ADULT,
                CHILD: travelerCounts.CHILD,
                INFANT: travelerCounts.INFANT
              }}
              onContinue={() => { }}
            />

            <div className="mt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Traveller Information</h2>

              <div className="space-y-4">
                {travelers.map((traveler, index) => (
                  <TravellerFormCard
                    key={index}
                    traveler={traveler}
                    index={index}
                    travelers={travelers}
                    updateTraveler={updateTraveler}
                    getDateRangeForType={getDateRangeForType}
                    isDateValidForType={isDateValidForType}
                    validateNameInput={validateNameInput}
                    nameErrors={nameErrors}
                    setNameErrors={setNameErrors}
                  />
                ))}

                <ContactDetailsForm
                  email={email}
                  setEmail={setEmail}
                  countryCode={countryCode}
                  setCountryCode={setCountryCode}
                  mobileNumber={mobileNumber}
                  setMobileNumber={setMobileNumber}
                  nameErrors={nameErrors}
                  setNameErrors={setNameErrors}
                />

                <GSTInfoForm
                  showGST={showGST}
                  setShowGST={setShowGST}
                  gstInfo={gstInfo}
                  setGstInfo={setGstInfo}
                  nameErrors={nameErrors}
                  setNameErrors={setNameErrors}
                />

                <EmergencyContactForm
                  emergencyContact={emergencyContact}
                  setEmergencyContact={setEmergencyContact}
                  nameErrors={nameErrors}
                  setNameErrors={setNameErrors}
                />
              </div>
            </div>
          </div>

          <div className="w-full lg:w-[30%] flex flex-col gap-4">
            <PriceInfoCard priceDetails={priceDetails} />

            <ActionButtons
              onCancel={() => {
                const tripType = sessionStorage.getItem('tripType') || 'oneway';
                if (tripType === 'oneway') {
                  navigate('/flights/oneway');
                } else if (tripType === 'return') {
                  navigate('/flights/return');
                } else if (tripType === 'multicity') {
                  navigate('/flights/multicity');
                } else {
                  navigate('/');
                }
              }}
              onContinue={handleContinue}
            />
          </div>
        </div>
      </div>
    </div>
  );
}