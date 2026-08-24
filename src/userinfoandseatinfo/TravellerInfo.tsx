import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  resolveFlightBookingRequirements,
  isDobRequired,
} from '@/utils/flightBookingRequirements';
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
import ImportantInformationNotice from './TravellerInfo/ImportantInformationNotice';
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
  /** Student / senior-citizen document id — required when `dc.idm` (H-7). */
  documentId?: string;
  /** PAN — collected when `ipa` is set (H-8). */
  pan?: string;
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

const extractFromAlternativeStructure = (data: any, segmentIndex: number) => {
  try {
    const segments = data.segments || [];
    if (!segments[segmentIndex]) return null;

    const segment = segments[segmentIndex];
    return {
      origin: segment.from || '',
      destination: segment.to || '',
      originAirport: segment.fromAirport || '',
      destinationAirport: segment.toAirport || '',
      departureDate: segment.date || '',
      departureTime: segment.departureTime || '',
      arrivalDate: segment.arrivalDate || '',
      arrivalTime: segment.arrivalTime || '',
      duration: segment.duration || '',
      stops: segment.stops || 0,
      airline: segment.airline || '',
      flightNumber: segment.flightNumber || '',
      refundableType: segment.refundableType || 0,
      baggage: {
        checkIn: segment.checkInBaggage || '',
        cabin: segment.cabinBaggage || '',
      },
      priceDetails: segment.priceDetails || null,
    };
  } catch (error) {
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
  const [activeTravelerTab, setActiveTravelerTab] = useState(0);
  const [showAuthBanner, setShowAuthBanner] = useState(false);
  // Retained for display/telemetry only. It no longer drives GST — that now
  // comes from the Review conditions (C-5).
  const [, setFareIdentifierType] = useState<string>('');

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

  const hasInitialized = useRef(false);

  const isDevelopment = import.meta.env.VITE_ENVIRONMENT === 'development';



  /**
   * Field requirements resolved from the TripJack Review conditions (C-4).
   *
   * This replaces a set of hardcoded rules — GST inferred by substring-matching
   * the fare identifier, emergency contact always mandatory — none of which
   * corresponded to what TripJack actually asks for.
   */
  const bookingRequirements = useMemo(
    () => resolveFlightBookingRequirements(reviewData),
    [reviewData],
  );

  const getFareType = (): string => {
    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    if (flightSearchParams) {
      try {
        const sp = JSON.parse(flightSearchParams);
        const pft = sp?.searchModifiers?.pft || sp?.pft || sp?.fareType;
        if (pft) return String(pft).toUpperCase();
      } catch (e) {}
    }
    const onewayReviewData = sessionStorage.getItem('onewayReviewData');
    if (onewayReviewData) {
      try {
        const rd = JSON.parse(onewayReviewData);
        const mapped = rd?.data?.mappedData || rd?.mappedData || rd;
        const pft = mapped?.searchQuery?.searchModifiers?.pft;
        if (pft) return String(pft).toUpperCase();
      } catch (e) {}
    }
    return 'REGULAR';
  };

  // C-5 — GST is mandatory only when the Review says so (conditions.gst.igm),
  // never because the fare happens to be named "corporate".
  const isGSTMandatory = (): boolean => bookingRequirements.gst.mandatory;

  /** Whether the GST block should be offered at all (conditions.gst.gstappl). */
  const isGSTApplicable = (): boolean => bookingRequirements.gst.applicable;

  useEffect(() => {
    if (!isAuthenticated) {
      setShowAuthBanner(true);
    } else {
      setShowAuthBanner(false);
    }
  }, [isAuthenticated]);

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
    cleaned = cleaned.replace(/^\s+/, '');
    if (field === 'lastName') cleaned = cleaned.replace(/\s/g, '');
    return cleaned;
  };

  const steps = [
    { id: 1, name: 'Flights' },
    { id: 2, name: 'Traveller Information' },
    { id: 3, name: 'Seat & Meal' },
    { id: 4, name: 'Payment method' },
    { id: 5, name: 'Booking Confirmed' },
  ];

  const extractPriceDetails = (data: any) => {
    try {
      const mappedData = data?.data?.mappedData || data?.mappedData || data;

      if (!mappedData) {
        return null;
      }

      const totalPriceInfo = mappedData.totalPriceInfo;
      let fareComponents: any = {};
      let additionalFareComponents: any = {};
      let fareIdentifierType = '';

      if (mappedData.TripInformation?.[0]?.TotalPriceList?.[0]) {
        const priceList = mappedData.TripInformation[0].TotalPriceList[0];
        fareIdentifierType = priceList.FareIdentifierType || '';

        const adultFare = priceList.FareDetails?.AdultFare;
        if (adultFare) {
          fareComponents = adultFare.FareComponents || {};
          additionalFareComponents = adultFare.AdditionalFareComponents?.TotalAdditionalFare || {};
        }
      }

      if (!fareIdentifierType && totalPriceInfo?.totalFareDetail) {
        fareComponents = totalPriceInfo.totalFareDetail.FareComponents || {};
        additionalFareComponents = totalPriceInfo.totalFareDetail.AdditionalFareComponents?.TotalAdditionalFare || {};
      }

      if (!fareIdentifierType && totalPriceInfo?.FareIdentifierType) {
        fareIdentifierType = totalPriceInfo.FareIdentifierType;
      }

      if (!fareIdentifierType && mappedData.FareIdentifierType) {
        fareIdentifierType = mappedData.FareIdentifierType;
      }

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
        totalAmount: totalFare,
        fareIdentifierType: fareIdentifierType
      };

      return priceDetails;
    } catch (error) {
      return null;
    }
  };

  const extractFlightDetailsFromOnewayReview = (
    data: any,
    tripIndex: number = 0,
    segmentIndex: number = 0,
  ) => {
    try {
      const mappedData = data?.data?.mappedData || data?.mappedData || data;

      if (!mappedData?.TripInformation) {
        if (mappedData?.segments) {
          return extractFromAlternativeStructure(mappedData, segmentIndex);
        }
        return null;
      }

      const tripInfo = mappedData?.TripInformation?.[tripIndex];

      if (!tripInfo) {
        return null;
      }

      let segmentInfo = tripInfo?.SegmentInformation?.[segmentIndex];

      if (!segmentInfo && tripInfo?.segments) {
        segmentInfo = tripInfo.segments[segmentIndex];
      }

      if (!segmentInfo) {
        return null;
      }

      const departureAirport = segmentInfo.DepartureAirport ||
        segmentInfo.departureAirport ||
        segmentInfo.from ||
      {};
      const arrivalAirport = segmentInfo.ArrivalAirport ||
        segmentInfo.arrivalAirport ||
        segmentInfo.to ||
      {};
      const flightDetailsData = segmentInfo.FlightDetails ||
        segmentInfo.flightDetails ||
        segmentInfo.airline ||
      {};

      const departureTime = segmentInfo.DepartureTime ||
        segmentInfo.departureTime ||
        segmentInfo.dt ||
        '';
      const arrivalTime = segmentInfo.ArrivalTime ||
        segmentInfo.arrivalTime ||
        segmentInfo.at ||
        '';
      const duration = segmentInfo.Duration ||
        segmentInfo.duration ||
        segmentInfo.durationMinutes ||
        0;

      const paxInfo = mappedData?.searchQuery?.paxInfo ||
        data?.searchQuery?.paxInfo ||
        mappedData?.paxInfo ||
      {};

      const totalPriceList = tripInfo?.TotalPriceList || tripInfo?.priceList || [];
      const fareDetails = totalPriceList?.[0]?.FareDetails?.AdultFare ||
        totalPriceList?.[0]?.adultFare ||
        tripInfo?.fareDetails ||
      {};

      const baggage = fareDetails?.BaggageInfo ||
        fareDetails?.baggageInfo ||
        fareDetails?.baggage ||
      {};

      const fareComponents = fareDetails?.FareComponents ||
        fareDetails?.fareComponents ||
      {};
      const additionalFareComponents = fareDetails?.AdditionalFareComponents?.TotalAdditionalFare ||
        fareDetails?.additionalFareComponents?.totalAdditionalFare ||
      {};

      const baseFare = fareComponents?.BaseFare || fareComponents?.baseFare || 0;
      const totalFare = fareComponents?.TotalFare || fareComponents?.totalFare || 0;

      const airlineGSTComponent = additionalFareComponents?.AirlineGSTComponent ||
        additionalFareComponents?.airlineGSTComponent || 0;
      const fuelSurcharge = additionalFareComponents?.FuelSurcharge ||
        additionalFareComponents?.fuelSurcharge || 0;
      const otherTaxes = additionalFareComponents?.OtherTaxes ||
        additionalFareComponents?.otherTaxes || 0;
      const managementFee = additionalFareComponents?.ManagementFee ||
        additionalFareComponents?.managementFee || 0;
      const managementFeeTax = additionalFareComponents?.ManagementFeeTax ||
        additionalFareComponents?.managementFeeTax || 0;

      const hours = Math.floor(duration / 60);
      const minutes = duration % 60;
      const formattedDuration = `${hours}h ${minutes}m`;

      const formatDateTime = (dateTimeStr: string) => {
        if (!dateTimeStr) return { date: '', time: '' };
        try {
          const date = new Date(dateTimeStr);
          if (isNaN(date.getTime())) {
            return {
              date: dateTimeStr,
              time: ''
            };
          }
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
        } catch (e) {
          return { date: dateTimeStr, time: '' };
        }
      };

      const formatDateFull = (dateTimeStr: string) => {
        if (!dateTimeStr) return '';
        try {
          const date = new Date(dateTimeStr);
          if (isNaN(date.getTime())) return dateTimeStr;
          return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
        } catch (e) {
          return dateTimeStr;
        }
      };

      const departure = formatDateTime(departureTime);
      const arrival = formatDateTime(arrivalTime);

      const refundableType = fareDetails?.RefundableType ||
        fareDetails?.refundableType || 0;

      let checkInBaggage = baggage.CheckInBaggage ||
        baggage.checkInBaggage ||
        baggage.checkIn ||
        baggage.cabin ||
        '';
      if (checkInBaggage) {
        checkInBaggage = checkInBaggage.replace('Kilograms', 'Kg').trim();
      }

      const cabinBaggage = baggage.ClassCode ||
        baggage.classCode ||
        baggage.cabin ||
        '';

      const result = {
        origin: departureAirport?.city || departureAirport?.CityName || departureAirport?.code || '',
        destination: arrivalAirport?.city || arrivalAirport?.CityName || arrivalAirport?.code || '',
        originAirport: departureAirport?.AirlineName || departureAirport?.airportName || departureAirport?.name || '',
        destinationAirport: arrivalAirport?.AirlineName || arrivalAirport?.airportName || arrivalAirport?.name || '',
        departureDate: departure.date || '',
        departureTime: departure.time || '',
        arrivalDate: formatDateFull(arrivalTime),
        arrivalTime: arrival.time || '',
        duration: formattedDuration,
        stops: segmentInfo.NumberOfStops || segmentInfo.numberOfStops || segmentInfo.stops || 0,
        airline: flightDetailsData?.AirlineInfo?.AirlineName ||
          flightDetailsData?.airlineName ||
          flightDetailsData?.name ||
          flightDetailsData?.carrier ||
          '',
        flightNumber: flightDetailsData?.FlightNumber ||
          flightDetailsData?.flightNumber ||
          flightDetailsData?.number ||
          '',
        refundableType: refundableType,
        baggage: {
          checkIn: checkInBaggage,
          cabin: cabinBaggage,
        },
        passengerCount: (parseInt(paxInfo?.ADULT) || 0) +
          (parseInt(paxInfo?.CHILD) || 0) +
          (parseInt(paxInfo?.INFANT) || 0),
        adultCount: parseInt(paxInfo?.ADULT) || 0,
        childCount: parseInt(paxInfo?.CHILD) || 0,
        infantCount: parseInt(paxInfo?.INFANT) || 0,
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

      return result;
    } catch (error) {
      return null;
    }
  };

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

  const restoreStateAfterLogin = () => {
    try {
      const pendingData = sessionStorage.getItem('pendingTravellerData');
      if (pendingData) {
        const parsedData = JSON.parse(pendingData);

        const timestamp = new Date(parsedData.timestamp);
        const now = new Date();
        const timeDiff = (now.getTime() - timestamp.getTime()) / 1000 / 60;

        if (timeDiff > 5) {
          sessionStorage.removeItem('pendingTravellerData');
          return false;
        }

        if (parsedData.passengerCounts) {
          setTravelerCounts({
            ADULT: parsedData.passengerCounts.adult || 1,
            CHILD: parsedData.passengerCounts.child || 0,
            INFANT: parsedData.passengerCounts.infant || 0,
          });
        }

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
            documentId: traveler.documentId || '',
            pan: traveler.pan || '',
          }));
          setTravelers(restoredTravelers);
        }

        if (parsedData.contactDetails) {
          setEmail(parsedData.contactDetails.email || '');
          setCountryCode(parsedData.contactDetails.countryCode || '+91');
          setMobileNumber(parsedData.contactDetails.phone?.replace(/^\+\d{1,3}/, '') || '');
        }

        if (parsedData.gstInfo) {
          setGstInfo(parsedData.gstInfo);
          setShowGST(true);
        }

        if (parsedData.emergencyContact) {
          setEmergencyContact(parsedData.emergencyContact);
        }

        if (parsedData.bookingId) {
          setBookingId(parsedData.bookingId);
        }

        sessionStorage.removeItem('pendingTravellerData');
        sessionStorage.removeItem('redirectAfterLogin');

        setTimeout(() => {
          setIsDataRestored(true);
          setIsInitialized(true);
        }, 0);

        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      const pendingData = sessionStorage.getItem('pendingTravellerData');
      if (pendingData && !isDataRestored) {
        restoreStateAfterLogin();
      }
    }
  }, [isAuthenticated, user, isDataRestored]);

  useEffect(() => {
    if (isDataRestored || isInitialized) {
      return;
    }

    const totalTravelers = travelerCounts.ADULT + travelerCounts.CHILD + travelerCounts.INFANT;
    if (totalTravelers > 0 && travelers.length === 0) {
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
  }, [travelerCounts.ADULT, travelerCounts.CHILD, travelerCounts.INFANT, isDataRestored, isInitialized, travelers.length]);

  useEffect(() => {
    const onewayReviewData = sessionStorage.getItem('onewayReviewData');
    const tripTypeFromStorage = sessionStorage.getItem('tripType') || 'oneway';

    if (onewayReviewData) {
      try {
        const parsedData = JSON.parse(onewayReviewData);

        const extractedPriceDetails = extractPriceDetails(parsedData);
        if (extractedPriceDetails) {
          setPriceDetails(extractedPriceDetails);
          // Store the fare identifier type
          if (extractedPriceDetails.fareIdentifierType) {
            setFareIdentifierType(extractedPriceDetails.fareIdentifierType);
          }
        }

        const mappedData = parsedData?.data?.mappedData || parsedData?.mappedData || parsedData;
        const tripInfoArray = mappedData?.TripInformation || [];

        const searchType = mappedData?.searchQuery?.searchType || tripTypeFromStorage;

        let allSegments: FlightSegment[] = [];

        tripInfoArray.forEach((trip: any, tripIndex: number) => {
          const segmentInfoArray = trip?.SegmentInformation || [];

          if (Array.isArray(segmentInfoArray) && segmentInfoArray.length > 0) {
            if (typeof segmentInfoArray[0] === 'object') {
              segmentInfoArray.forEach((segment: any, segIndex: number) => {
                const extractedData = extractFlightDetailsFromOnewayReview(
                  parsedData,
                  tripIndex,
                  segIndex,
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
                    segmentNumber: segIndex + 1,
                    totalSegmentsInTrip: segmentInfoArray.length,
                  });
                }
              });
            }
            else if (typeof segmentInfoArray[0] === 'number') {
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
            }
          }
        });

        let finalTripType = 'oneway';
        if (searchType === 'RETURN') {
          finalTripType = 'roundtrip';
        } else if (searchType === 'MULTICITY') {
          finalTripType = 'multicity';
        }

        setTripType(finalTripType);
        setFlightSegments(allSegments);
      } catch (error) {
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

  useEffect(() => {
    if (hasInitialized.current) {
      return;
    }
    hasInitialized.current = true;

    const pendingData = sessionStorage.getItem('pendingTravellerData');
    if (pendingData && isAuthenticated) {
      restoreStateAfterLogin();
      return;
    }

    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    let countsFromSearch = null;

    if (flightSearchParams) {
      try {
        const parsedData = JSON.parse(flightSearchParams);

        if (parsedData.travelerDetails) {
          countsFromSearch = {
            ADULT: parseInt(parsedData.travelerDetails.adults) || 1,
            CHILD: parseInt(parsedData.travelerDetails.children) || 0,
            INFANT: parseInt(parsedData.travelerDetails.infants) || 0,
          };
          setTravelerCounts(countsFromSearch);
        }

        if (parsedData.searchQuery?.paxInfo) {
          const paxInfo = parsedData.searchQuery.paxInfo;
          const paxCounts = {
            ADULT: parseInt(paxInfo.ADULT) || 1,
            CHILD: parseInt(paxInfo.CHILD) || 0,
            INFANT: parseInt(paxInfo.INFANT) || 0,
          };

          if (!countsFromSearch) {
            setTravelerCounts(paxCounts);
          }
        }
      } catch (error) {
      }
    }

    const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');
    if (priceAvailabilityResponse && !countsFromSearch) {
      try {
        const parsedPriceResponse = JSON.parse(priceAvailabilityResponse);
        if (parsedPriceResponse.data?.passengerSummary) {
          const passengerSummary = parsedPriceResponse.data.passengerSummary;
          setTravelerCounts({
            ADULT: passengerSummary.adult || 1,
            CHILD: passengerSummary.child || 0,
            INFANT: passengerSummary.infant || 0,
          });
        }
        if (parsedPriceResponse.data?.bookingId) {
          setBookingId(parsedPriceResponse.data.bookingId);
        }
      } catch (error) {
      }
    }

    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    if (fullFlightDetails) {
      try {
        const parsedFlightDetails = JSON.parse(fullFlightDetails);
        setFlightDetails(parsedFlightDetails);
      } catch (error) {
      }
    }

    const fareRuleData = sessionStorage.getItem('fareRuleData');
    if (fareRuleData) {
      try {
        const parsedFareRule = JSON.parse(fareRuleData);
        setFareRuleData(parsedFareRule);
      } catch (error) {
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isDataRestored) return;

    const totalTravelers = travelerCounts.ADULT + travelerCounts.CHILD + travelerCounts.INFANT;
    const currentTotal = travelers.length;

    if (currentTotal !== totalTravelers || totalTravelers === 0) {
      const newTravelers: TravelerFormData[] = [];

      for (let i = 0; i < travelerCounts.ADULT; i++) {
        const existingTraveler = travelers[i]?.type === 'ADULT' ? travelers[i] : null;
        newTravelers.push({
          type: 'ADULT',
          title: existingTraveler?.title || 'Mr',
          firstName: existingTraveler?.firstName || '',
          lastName: existingTraveler?.lastName || '',
          dateOfBirth: existingTraveler?.dateOfBirth || '',
          passportNumber: existingTraveler?.passportNumber || '',
          passportNationality: existingTraveler?.passportNationality || '',
          passportIssueDate: existingTraveler?.passportIssueDate || '',
          passportExpiryDate: existingTraveler?.passportExpiryDate || '',
        });
      }

      const adultCount = travelerCounts.ADULT;
      for (let i = 0; i < travelerCounts.CHILD; i++) {
        const index = adultCount + i;
        const existingTraveler = travelers[index]?.type === 'CHILD' ? travelers[index] : null;
        newTravelers.push({
          type: 'CHILD',
          title: existingTraveler?.title || 'Master',
          firstName: existingTraveler?.firstName || '',
          lastName: existingTraveler?.lastName || '',
          dateOfBirth: existingTraveler?.dateOfBirth || '',
          passportNumber: existingTraveler?.passportNumber || '',
          passportNationality: existingTraveler?.passportNationality || '',
          passportIssueDate: existingTraveler?.passportIssueDate || '',
          passportExpiryDate: existingTraveler?.passportExpiryDate || '',
        });
      }

      const childCount = travelerCounts.CHILD;
      for (let i = 0; i < travelerCounts.INFANT; i++) {
        const index = adultCount + childCount + i;
        const existingTraveler = travelers[index]?.type === 'INFANT' ? travelers[index] : null;
        newTravelers.push({
          type: 'INFANT',
          title: existingTraveler?.title || 'Master',
          firstName: existingTraveler?.firstName || '',
          lastName: existingTraveler?.lastName || '',
          dateOfBirth: existingTraveler?.dateOfBirth || '',
          passportNumber: existingTraveler?.passportNumber || '',
          passportNationality: existingTraveler?.passportNationality || '',
          passportIssueDate: existingTraveler?.passportIssueDate || '',
          passportExpiryDate: existingTraveler?.passportExpiryDate || '',
        });
      }

      setTravelers(newTravelers);
      setIsInitialized(true);
    }
  }, [travelerCounts.ADULT, travelerCounts.CHILD, travelerCounts.INFANT, isDataRestored, travelers]);

  useEffect(() => {
    if (isDataRestored && travelers.length === 0) {
      const totalTravelers = travelerCounts.ADULT + travelerCounts.CHILD + travelerCounts.INFANT;
      if (totalTravelers > 0) {
        const newTravelers: TravelerFormData[] = [];

        for (let i = 0; i < travelerCounts.ADULT; i++) {
          newTravelers.push({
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
          newTravelers.push({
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
          newTravelers.push({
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

        setTravelers(newTravelers);
      }
    }
  }, [isDataRestored, travelerCounts, travelers.length]);

  const updateTraveler = (index: number, field: keyof TravelerFormData, value: string) => {
    if (!isAuthenticated) {
      return;
    }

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

  const handleAutoFill = () => {
    if (!isAuthenticated) {
      setShowAuthBanner(true);
      return;
    }

    const staticData: { [key: string]: any } = {
      ADULT: {
        title: 'Mr',
        firstName: 'RAJ',
        lastName: 'KUMAR',
        dateOfBirth: '1990-05-15',
        passportNumber: 'A1234567',
        passportNationality: 'IN',
        passportIssueDate: '2020-01-01',
        passportExpiryDate: '2030-01-01',
      },
      CHILD: {
        title: 'Master',
        firstName: 'AARAV',
        lastName: 'KUMAR',
        dateOfBirth: '2018-08-20',
        passportNumber: 'B2345678',
        passportNationality: 'IN',
        passportIssueDate: '2022-06-15',
        passportExpiryDate: '2032-06-15',
      },
      INFANT: {
        title: 'Master',
        firstName: 'VIVHAN',
        lastName: 'KUMAR',
        dateOfBirth: '2023-12-01',
        passportNumber: 'C3456789',
        passportNationality: 'IN',
        passportIssueDate: '2023-12-15',
        passportExpiryDate: '2033-12-15',
      }
    };

    const updatedTravelers = travelers.map((traveler) => {
      const staticDataForType = staticData[traveler.type];
      return {
        ...traveler,
        title: staticDataForType.title,
        firstName: staticDataForType.firstName,
        lastName: staticDataForType.lastName,
        dateOfBirth: staticDataForType.dateOfBirth,
        passportNumber: staticDataForType.passportNumber,
        passportNationality: staticDataForType.passportNationality,
        passportIssueDate: staticDataForType.passportIssueDate,
        passportExpiryDate: staticDataForType.passportExpiryDate,
      };
    });

    setTravelers(updatedTravelers);

    setEmail('raj.kumar@example.com');
    setMobileNumber('9876543210');

    setEmergencyContact({
      name: 'PRIYA KUMAR',
      email: 'priya.kumar@example.com',
      phone: '9876543211',
    });

    setGstInfo({
      gstNumber: '36AAYFD1468P1ZH',
      registeredName: 'DOMS GLOBAL LLP',
      email: 'pradnya@domsglobal.co',
      mobile: '7032222707',
      address: 'Prism mall, Kondapur, Gachibowli, Hyderabad, Telangana 500032',
    });
    setShowGST(true);
  };

  const handleContinue = async () => {
    if (!isAuthenticated) {
      setShowAuthBanner(true);
      return;
    }

    if (timeLeft <= 0) {
      navigate('/', { replace: true });
      return;
    }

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

      // C-4 — DOB is demanded only when the Review requires it for this pax
      // type (conditions.dob.adobr/cdobr/idobr, or pcs.dobe for everyone).
      // Anything supplied is still range-checked.
      if (!traveler.dateOfBirth) {
        if (isDobRequired(traveler.type, bookingRequirements)) {
          newErrors[`dob_${index}`] = 'Date of birth is required';
          hasErrors = true;
        }
      } else if (!isDateValidForType(traveler.dateOfBirth, traveler.type)) {
        newErrors[`dob_${index}`] = `Invalid date of birth for ${traveler.type.toLowerCase()}`;
        hasErrors = true;
      }

      // H-6 — each passport field is demanded on its own flag rather than
      // all-or-nothing, so a fare needing only the number no longer forces the
      // customer to invent issue and expiry dates.
      const hasAnyPassportField =
        traveler.passportNumber || traveler.passportIssueDate || traveler.passportExpiryDate;

      if (bookingRequirements.passport.required && !traveler.passportNumber) {
        newErrors[`passport_${index}`] = 'Passport number is required for this fare';
        hasErrors = true;
      }
      if (bookingRequirements.passport.issueDateRequired && !traveler.passportIssueDate) {
        newErrors[`passport_issue_${index}`] = 'Passport issue date is required for this fare';
        hasErrors = true;
      }
      if (bookingRequirements.passport.expiryRequired && !traveler.passportExpiryDate) {
        newErrors[`passport_expiry_${index}`] = 'Passport expiry date is required for this fare';
        hasErrors = true;
      }

      if (hasAnyPassportField) {
        if (
          traveler.passportNumber &&
          (traveler.passportNumber.length < 6 || traveler.passportNumber.length > 9)
        ) {
          newErrors[`passport_${index}`] = 'Passport number must be between 6-9 characters';
          hasErrors = true;
        }

        if (traveler.passportIssueDate && traveler.passportExpiryDate) {
          if (!validatePassportDates(traveler.passportIssueDate, traveler.passportExpiryDate)) {
            newErrors[`passport_dates_${index}`] = 'Passport expiry date must be after issue date';
            hasErrors = true;
          }
        }
      }

      // H-7 — student / senior-citizen document id.
      const currentFareType = getFareType()?.toUpperCase();
      const isDocIdMandatory =
        bookingRequirements.documentId.mandatory ||
        currentFareType === 'STUDENT' ||
        currentFareType === 'SENIOR_CITIZEN';

      const docIdLabel =
        currentFareType === 'STUDENT'
          ? 'Student ID / Document ID'
          : currentFareType === 'SENIOR_CITIZEN'
          ? 'Senior Citizen ID / Document ID'
          : 'Document ID';

      if (isDocIdMandatory && !traveler.documentId?.trim()) {
        newErrors[`documentId_${index}`] = `${docIdLabel} is required`;
        hasErrors = true;
      }

      // H-8 — PAN.
      if (traveler.pan?.trim() && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(traveler.pan.trim().toUpperCase())) {
        newErrors[`pan_${index}`] = 'Please enter a valid PAN (e.g. ABCDE1234F)';
        hasErrors = true;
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
      if (!emergencyContact.name || !emergencyContact.name.trim()) {
        newErrors['emergency_name'] = 'Emergency contact name is required';
        hasErrors = true;
      }

      if (!emergencyContact.email || !emergencyContact.email.trim()) {
        newErrors['emergency_email'] = 'Emergency contact email is required';
        hasErrors = true;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emergencyContact.email)) {
        newErrors['emergency_email'] = 'Please enter a valid emergency contact email';
        hasErrors = true;
      }

      if (!emergencyContact.phone || !emergencyContact.phone.trim()) {
        newErrors['emergency_phone'] = 'Emergency contact phone number is required';
        hasErrors = true;
      } else if (!/^\d{10}$/.test(emergencyContact.phone.replace(/\s/g, ''))) {
        newErrors['emergency_phone'] = 'Please enter a valid 10-digit emergency contact number';
        hasErrors = true;
      }
    }

    // C-5 — mandatory strictly per the Review conditions (gst.igm).
    const isGstRequired = isGSTMandatory();

    const getDepartureDate = (): string => {
      if (flightSegments && flightSegments.length > 0) {
        const firstSegment = flightSegments[0];
        if (firstSegment?.departureDate) {
          return firstSegment.departureDate;
        }
      }
      return '';
    };

    // If GST is mandatory, auto-show the GST section
    if (isGstRequired) {
      setShowGST(true);
    }

    // GST validation - mandatory for corporate/SME fares
    if (isGstRequired || (showGST && gstInfo.gstNumber)) {
      if (isGstRequired) {
        // TripJack marked GST mandatory for this fare, so it wants the whole
        // block — number, name, address and mobile (1.8.2 p. 32).
        if (!gstInfo.gstNumber) {
          newErrors['gst_number'] = 'GST number is required for this fare';
          hasErrors = true;
        } else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstInfo.gstNumber)) {
          newErrors['gst_number'] = 'Please enter a valid GST number';
          hasErrors = true;
        }

        if (!gstInfo.registeredName) {
          newErrors['gst_name'] = 'Registered name is required for this fare';
          hasErrors = true;
        } else if (gstInfo.registeredName.trim().length > 35) {
          // IATA limit, 1.8.2 p. 53
          newErrors['gst_name'] = 'Registered name must be at most 35 characters';
          hasErrors = true;
        }

        if (!gstInfo.email) {
          newErrors['gst_email'] = 'Email is required for this fare';
          hasErrors = true;
        }

        if (!gstInfo.mobile) {
          newErrors['gst_mobile'] = 'Mobile number is required for this fare';
          hasErrors = true;
        }

        if (!gstInfo.address) {
          newErrors['gst_address'] = 'Address is required for this fare';
          hasErrors = true;
        } else if (gstInfo.address.trim().length > 70) {
          // IATA limit, 1.8.2 p. 53
          newErrors['gst_address'] = 'Address must be at most 70 characters';
          hasErrors = true;
        }
      } else if (showGST && gstInfo.gstNumber) {
        // User voluntarily filled GST - validate what they provided
        if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstInfo.gstNumber)) {
          newErrors['gst_number'] = 'Please enter a valid GST number';
          hasErrors = true;
        }
        if (!gstInfo.registeredName) {
          newErrors['gst_name'] = 'Registered name is required for GST';
          hasErrors = true;
        }
      }
    }

    // Emergency contact is mandatory only when the Review sets `iecr`
    // (Flights 1.8.2 p. 50, Case 4). It used to be demanded of every booking,
    // which blocked fares TripJack does not ask it for. Partially-filled
    // details are still validated by the block above.
    if (bookingRequirements.emergencyContact.required) {
      if (!emergencyContact.name || !emergencyContact.name.trim()) {
        newErrors['emergency_name'] = 'Emergency contact name is required for this fare';
        hasErrors = true;
      }

      if (!emergencyContact.email || !emergencyContact.email.trim()) {
        newErrors['emergency_email'] = 'Emergency contact email is required for this fare';
        hasErrors = true;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emergencyContact.email)) {
        newErrors['emergency_email'] = 'Please enter a valid emergency contact email';
        hasErrors = true;
      }

      if (!emergencyContact.phone || !emergencyContact.phone.trim()) {
        newErrors['emergency_phone'] = 'Emergency contact phone number is required for this fare';
        hasErrors = true;
      } else if (!/^\d{10}$/.test(emergencyContact.phone.replace(/\s/g, ''))) {
        newErrors['emergency_phone'] = 'Please enter a valid 10-digit emergency contact number';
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

    const storedBookingId = sessionStorage.getItem('bookingId');
    const finalBookingId = storedBookingId || bookingId;
    const departureDate = getDepartureDate();

    const payload = {
      bookingId: finalBookingId,
      email: email.trim().toLowerCase(),
      phone: `${countryCode}${mobileNumber.replace(/\s/g, '')}`,
      isHold: false,
      departureDate: departureDate,
      travellers: travelers.map((traveler) => {
        const hasPassportData =
          traveler.passportNumber || traveler.passportIssueDate || traveler.passportExpiryDate;

        return {
          title: traveler.title,
          paxType: traveler.type,
          firstName: traveler.firstName.trim(),
          lastName: traveler.lastName.trim(),
          dob: traveler.dateOfBirth,
          ...(hasPassportData && {
            passportNumber: traveler.passportNumber?.toUpperCase(),
            passportNationality: traveler.passportNationality || 'IN',
            passportIssueDate: traveler.passportIssueDate,
            passportExpiryDate: traveler.passportExpiryDate,
          }),
          // H-7 / H-8 — only sent when actually collected, so a fare that does
          // not ask for them is unaffected.
          ...(traveler.documentId?.trim() && { documentId: traveler.documentId.trim() }),
          ...(traveler.pan?.trim() && { pan: traveler.pan.trim().toUpperCase() }),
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
      // contactInfo is Optional in the Book contract (1.8.2 p. 53) and is only
      // meaningful when the airline asked for it. Sent when the customer
      // supplied it, or when the Review requires it (`iecr`) — in which case
      // validation has already ensured it is present. No longer fabricated
      // from the lead passenger's own details for every booking.
      ...((emergencyContact.name || emergencyContact.email || emergencyContact.phone ||
        bookingRequirements.emergencyContact.required) && {
        emergencyContact: {
          name: emergencyContact.name || `${travelers[0]?.firstName} ${travelers[0]?.lastName}`,
          email: emergencyContact.email || email,
          phone: emergencyContact.phone || `${countryCode}${mobileNumber}`,
        },
      }),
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
      if (error.response?.status === 401) {
        navigate('/b2b', {
          state: {
            from: window.location.pathname,
            message: 'Your session has expired. Please login again.',
          },
        });
      } else {
        const errorMessage = error?.response?.data?.message ||
          error?.message ||
          'An error occurred while processing your request. Please try again.';
        alert(errorMessage);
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

  const getTravelerLabel = (index: number, traveler: TravelerFormData) => {
    let typeLabel = '';
    let count = 1;

    for (let i = 0; i < index; i++) {
      if (travelers[i]?.type === traveler.type) {
        count++;
      }
    }

    if (traveler.type === 'ADULT') {
      typeLabel = 'Adult';
    } else if (traveler.type === 'CHILD') {
      typeLabel = 'Child';
    } else {
      typeLabel = 'Infant';
    }

    return `${typeLabel} ${count}`;
  };

  const handleLoginRedirect = () => {
    saveCurrentStateForRedirect();
    navigate('/b2b', {
      state: {
        from: window.location.pathname,
        message: 'Please login to continue with your booking',
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoading && <Loader />}
      <MainNavbar activeService={activeTab as 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday' | 'cabs'} />
      <div className="mt-20">
        <ProgressSteps steps={steps} currentStep={currentStep} />
      </div>
      <TimerBanner timeLeft={timeLeft} formatTime={formatTime} />

      {showAuthBanner && (
        <div className="w-full max-w-[1800px] mx-auto px-6 py-4 mt-4">
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-md shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="text-2xl">🔒</div>
                <div>
                  <h3 className="text-amber-800 font-semibold text-lg">
                    You have not logged in yet
                  </h3>
                  <p className="text-amber-700">
                    Please log in first to proceed with filling traveller details and complete your booking.
                  </p>
                </div>
              </div>
              <button
                onClick={handleLoginRedirect}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-sm whitespace-nowrap"
              >
                Login Now
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-[1800px] mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Fill Traveller Details</h2>
          {isDevelopment && (
            <button
              onClick={handleAutoFill}
              disabled={!isAuthenticated}
              className={`px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-sm flex items-center gap-2 ${!isAuthenticated ? 'opacity-60 cursor-not-allowed' : ''
                }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Auto Fill
            </button>
          )}
        </div>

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
              <ImportantInformationNotice
                fareType={getFareType()}
                isInternational={Boolean(bookingRequirements?.passport?.required)}
              />

              <h2 className="text-xl font-bold text-gray-900 mb-6">Traveller Information</h2>

              <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
                {travelers.map((traveler, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveTravelerTab(index)}
                    disabled={!isAuthenticated}
                    className={`px-4 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${activeTravelerTab === index
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      } ${!isAuthenticated ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    {getTravelerLabel(index, traveler)}
                    {traveler.firstName && traveler.lastName && (
                      <span className="ml-2 text-xs text-gray-400">
                        ({traveler.firstName} {traveler.lastName})
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {travelers.map((traveler, index) => (
                  <div
                    key={index}
                    className={activeTravelerTab === index ? 'block' : 'hidden'}
                  >
                    <TravellerFormCard
                      traveler={traveler}
                      index={index}
                      travelers={travelers}
                      updateTraveler={updateTraveler}
                      getDateRangeForType={getDateRangeForType}
                      isDateValidForType={isDateValidForType}
                      validateNameInput={validateNameInput}
                      nameErrors={nameErrors}
                      setNameErrors={setNameErrors}
                      requirements={bookingRequirements}
                      fareType={getFareType()}
                    />
                  </div>
                ))}

                {/* Show mandatory GST warning if applicable */}
                {isGSTMandatory() && (
                  <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mb-4 rounded-md">
                    <p className="text-sm text-orange-800 font-medium">
                      ⚠️ GST details are mandatory for this fare. Please fill in all required fields.
                    </p>
                  </div>
                )}

                {/*
                  GST is offered when the Review marks it applicable
                  (conditions.gst.gstappl / igm). Agents can still add GST on
                  fares where TripJack reports neither, so the form stays
                  available in that case rather than disappearing.
                */}
                <GSTInfoForm
                  showGST={showGST || isGSTApplicable()}
                  setShowGST={setShowGST}
                  gstInfo={gstInfo}
                  setGstInfo={setGstInfo}
                  nameErrors={nameErrors}
                  setNameErrors={setNameErrors}
                  isGSTMandatory={isGSTMandatory()}
                />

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

                <EmergencyContactForm
                  emergencyContact={emergencyContact}
                  setEmergencyContact={setEmergencyContact}
                  nameErrors={nameErrors}
                  setNameErrors={setNameErrors}
                  isRequired={bookingRequirements.emergencyContact.required}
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
              disabled={!isAuthenticated}
            />
          </div>
        </div>
      </div>
    </div>
  );
}