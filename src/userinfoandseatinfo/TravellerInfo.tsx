import React from 'react';
import { useState, useEffect } from 'react';
import Cookies from "js-cookie";
import {
  Plane,
  Hotel,
  FileText,
  Shield,
  User,
  Calendar as CalendarIcon,
  Clock,
  ChevronRight,
  AlertCircle,
  X
} from 'lucide-react';
import { getSeatMap, getBookingDetails } from '../api/flights.api';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@/features/flights/components/useToast';
import ToastContainer from '@/features/flights/components/ToastContainer';

interface TravellerInfoProps {
  onBack?: () => void;
  onContinue?: () => void;
}

interface FlightDetails {
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  duration: string;
  stops: string;
  basefare: number;
  taxes: number;
  insurance: number;
  baggage?: {
    cabin: string;
    checkin: string;
  };
}

interface TravelerFormData {
  type: 'adult' | 'child' | 'infant';
  title: string;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  aadharNumber?: string;
  passportNumber?: string;
}

interface DateRange {
  min: string;
  max: string;
}

export default function TravellerInfo({ onBack, onContinue }: TravellerInfoProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('flights');
  const [currentStep] = useState(2);
  const [travelerCounts, setTravelerCounts] = useState({ adults: 1, children: 0, infants: 0 });
  const [flightDetailsRouting, setFlightDetails] = useState(null);
  const [fareRuleData, setFareRuleData] = useState(null);
  const location = useLocation();
  const [departureFareId, setDepartureFareId] = useState<string | null>(null);
  const [returnFareId, setReturnFareId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Form state for multiple travelers
  const [travelers, setTravelers] = useState<TravelerFormData[]>([]);

  // Common contact details
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');

  const [withInsurance, setWithInsurance] = useState(true);
  const [additionalMarkup, setAdditionalMarkup] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds
  const [nameErrors, setNameErrors] = useState<{ [key: string]: string }>({});
  const [hasTimerExpired, setHasTimerExpired] = useState(false);
  const { toasts, removeToast, success, error, warning, info } = useToast();
  const [seatApiError, setSeatApiError] = useState(false);

  // Timer redirect effect
  useEffect(() => {
    // Check if timer has expired
    if (timeLeft <= 0) {
      setHasTimerExpired(true);
      // Clear any session storage related to the current booking
      sessionStorage.removeItem('travelerInfo');
      sessionStorage.removeItem('currentBooking');
      sessionStorage.removeItem('currentTravelers');
      sessionStorage.removeItem('currentContactDetails');
      sessionStorage.removeItem('travellerInfoValidated');

      // Redirect to main page
      navigate('/', { replace: true });
      return;
    }

    // Set up timer interval
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(timer);
  }, [timeLeft, navigate]);

  // Store timer in sessionStorage to persist across refreshes
  useEffect(() => {
    // Check if there's a stored timer value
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
      // Initialize timer
      const initialTime = 15 * 60; // 15 minutes
      setTimeLeft(initialTime);
      sessionStorage.setItem('bookingTimer', initialTime.toString());
      sessionStorage.setItem('timerStartTime', Date.now().toString());
    }
  }, [navigate]);

  // Update sessionStorage when timer changes
  useEffect(() => {
    if (timeLeft > 0) {
      sessionStorage.setItem('bookingTimer', timeLeft.toString());
      sessionStorage.setItem('timerStartTime', Date.now().toString());
    }
  }, [timeLeft]);

  const Loader = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 flex flex-col items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mb-4"></div>
        <p className="text-gray-700 font-medium">Processing your booking...</p>
        <p className="text-sm text-gray-500 mt-1">Please wait while we secure your seats</p>
      </div>
    </div>
  );

  // Helper function to get date ranges based on traveler type
  const getDateRangeForType = (type: 'adult' | 'child' | 'infant'): DateRange => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Format date as YYYY-MM-DD for input max/min attributes
    const formatDate = (date: Date): string => {
      return date.toISOString().split('T')[0];
    };

    switch (type) {
      case 'adult': {
        // Adults: Must be 12 years or older
        const maxDate = new Date(today);
        maxDate.setFullYear(today.getFullYear() - 12);
        return {
          max: formatDate(maxDate),
          min: '1900-01-01' // Far past date
        };
      }

      case 'child': {
        // Children: Between 2 and 12 years old (2-11 years)
        const maxDate = new Date(today);
        maxDate.setFullYear(today.getFullYear() - 2);
        maxDate.setDate(maxDate.getDate() + 1); // Add one day to include today's date 2 years ago

        const minDate = new Date(today);
        minDate.setFullYear(today.getFullYear() - 12);
        return {
          max: formatDate(maxDate),
          min: formatDate(minDate)
        };
      }

      case 'infant': {
        // Infants: Under 2 years old (0-23 months)
        const maxDate = new Date(today);
        const minDate = new Date(today);
        minDate.setFullYear(today.getFullYear() - 2);
        return {
          max: formatDate(today),
          min: formatDate(minDate)
        };
      }

      default:
        return {
          max: todayStr,
          min: '1900-01-01'
        };
    }
  };

  // Validate if a date is within acceptable range for the traveler type
  const isDateValidForType = (dateStr: string, type: 'adult' | 'child' | 'infant'): boolean => {
    if (!dateStr) return false;

    const date = new Date(dateStr);
    const today = new Date();

    // Reset time part for accurate age calculation
    date.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    // Calculate age
    let age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    const dayDiff = today.getDate() - date.getDate();

    // Adjust age if birthday hasn't occurred this year
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--;
    }

    switch (type) {
      case 'adult':
        return age >= 12;
      case 'child':
        return age >= 2 && age < 12;
      case 'infant':
        return age >= 0 && age < 2;
      default:
        return false;
    }
  };

  useEffect(() => {
    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    const fareRuleData = sessionStorage.getItem('fareRuleData');
    const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');

    if (priceAvailabilityResponse) {
      try {
        const parsedPriceResponse = JSON.parse(priceAvailabilityResponse);

        if (parsedPriceResponse.data) {
          const { bookingId, flights, passengerSummary, totalPrice } = parsedPriceResponse.data;

          console.log('Booking ID:', bookingId);
          console.log('Flight Details:', flights);
          console.log('Passenger Summary:', passengerSummary);
          console.log('Total Price Breakdown:', totalPrice);

          if (passengerSummary) {
            setTravelerCounts({
              adults: passengerSummary.adult || 1,
              children: passengerSummary.child || 0,
              infants: passengerSummary.infant || 0
            });
          }
        }
      } catch (error) {
        console.error('Error parsing price availability response:', error);
      }
    }

    if (flightSearchParams) {
      try {
        const parsedData = JSON.parse(flightSearchParams);

        if (parsedData.travelerDetails) {
          const counts = {
            adults: parsedData.travelerDetails.adults || 1,
            children: parsedData.travelerDetails.children || 0,
            infants: parsedData.travelerDetails.infants || 0
          };
          setTravelerCounts(counts);

          const initialTravelers: TravelerFormData[] = [];

          for (let i = 0; i < counts.adults; i++) {
            initialTravelers.push({
              type: 'adult',
              title: 'Mr.',
              firstName: '',
              lastName: '',
              gender: '',
              dateOfBirth: '',
              aadharNumber: '',
              passportNumber: ''
            });
          }

          for (let i = 0; i < counts.children; i++) {
            initialTravelers.push({
              type: 'child',
              title: 'Master',
              firstName: '',
              lastName: '',
              gender: '',
              dateOfBirth: '',
              aadharNumber: '',
              passportNumber: ''
            });
          }

          for (let i = 0; i < counts.infants; i++) {
            initialTravelers.push({
              type: 'infant',
              title: 'Master',
              firstName: '',
              lastName: '',
              gender: '',
              dateOfBirth: '',
              aadharNumber: '',
              passportNumber: ''
            });
          }

          setTravelers(initialTravelers);
        }
      } catch (error) {
        console.error('Error parsing flight search params:', error);
      }
    }

    if (fullFlightDetails) {
      try {
        const parsedFlightDetails = JSON.parse(fullFlightDetails);
        console.log('Full Flight Details from sessionStorage:', parsedFlightDetails);

        if (setFlightDetails) {
          setFlightDetails(parsedFlightDetails);
        }

        if (parsedFlightDetails.flightSegments) {
          console.log('Flight Segments:', parsedFlightDetails.flightSegments);
        }

        if (parsedFlightDetails.price) {
          console.log('Flight Price:', parsedFlightDetails.price);
        }
      } catch (error) {
        console.error('Error parsing full flight details:', error);
      }
    }

    if (fareRuleData) {
      try {
        const parsedFareRule = JSON.parse(fareRuleData);
        console.log('Fare Rule Data from sessionStorage:', parsedFareRule);

        if (setFareRuleData) {
          setFareRuleData(parsedFareRule);
        }

        if (parsedFareRule.fareRules) {
          console.log('Fare Rules:', parsedFareRule.fareRules);
        }

        if (parsedFareRule.cancellationPolicy) {
          console.log('Cancellation Policy:', parsedFareRule.cancellationPolicy);
        }

        if (parsedFareRule.baggageAllowance) {
          console.log('Baggage Allowance:', parsedFareRule.baggageAllowance);
        }
      } catch (error) {
        console.error('Error parsing fare rule data:', error);
      }
    }

    const departureFareId = sessionStorage.getItem('selectedDepartureFareId');
    const returnFareId = sessionStorage.getItem('selectedReturnFareId');
    const roundTripData = sessionStorage.getItem('roundTripBookingData');

    if (departureFareId && returnFareId) {
      console.log('=== ROUND TRIP FARE IDs ===');
      console.log('Departure Fare ID:', departureFareId);
      console.log('Return Fare ID:', returnFareId);
    }

    if (roundTripData) {
      try {
        const parsedRoundTripData = JSON.parse(roundTripData);
        console.log('Round Trip Booking Data:', parsedRoundTripData);
      } catch (error) {
        console.error('Error parsing round trip data:', error);
      }
    }

    const totalFare = sessionStorage.getItem('totalRoundTripFare');
    const currency = sessionStorage.getItem('currency');

    if (totalFare && currency) {
      console.log('Total Round Trip Fare:',
        new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: currency,
          minimumFractionDigits: 0,
        }).format(parseFloat(totalFare))
      );
    }
  }, []);

  const getFlightDetails = (): FlightDetails => {
    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    const selectedFareIndex = sessionStorage.getItem('selectedFareIndex') || '0';

    let from = 'BOM';
    let to = 'DEL';
    let departureDate = '2025-05-12';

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
            year: 'numeric'
          });
        };

        const formatTime = (dateTimeStr: string) => {
          if (!dateTimeStr) return '';
          const date = new Date(dateTimeStr);
          return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          });
        };

        const totalDuration = flightData.totalDuration || 290;
        const hours = Math.floor(totalDuration / 60);
        const minutes = totalDuration % 60;
        const formattedDuration = `${hours}h ${minutes}m`;

        const totalStops = flightData.totalStops || 0;
        const stopText = totalStops === 0 ? 'Non-stop' :
          totalStops === 1 ? '1 Stop' :
            `${totalStops} Stops`;

        const airlineName = flightData.airlines?.[0]?.name || 'Air India';
        const flightNumbers = flightData.flightNumbers?.join(', ') || 'AI-640';
        const baseFare = selectedFare?.fC?.BF || 16186;
        const taxes = selectedFare?.fC?.TAF || 2041.5;

        return {
          airline: airlineName,
          flightNumber: flightNumbers,
          from: firstSegment?.da?.cityCode || from,
          to: lastSegment?.aa?.cityCode || to,
          departureDate: formatDate(firstSegment?.dt),
          departureTime: formatTime(firstSegment?.dt),
          arrivalDate: formatDate(lastSegment?.at),
          arrivalTime: formatTime(lastSegment?.at),
          duration: formattedDuration,
          stops: stopText,
          basefare: baseFare,
          taxes: taxes,
          insurance: 360,
          baggage: {
            cabin: baggageInfo.cB || '7 Kg',
            checkin: baggageInfo.iB || '15 kg'
          }
        };
      } catch (error) {
        console.error('Error parsing fullFlightDetails:', error);
      }
    }

    return {
      airline: 'Air India',
      flightNumber: 'AI-640',
      from: from,
      to: to,
      departureDate: departureDate,
      departureTime: '06:00 PM',
      arrivalDate: departureDate,
      arrivalTime: '01:10 AM',
      duration: '4h 50m',
      stops: '1 Stop',
      basefare: 16186,
      taxes: 2041.5,
      insurance: 360,
      baggage: {
        cabin: '7 Kg',
        checkin: '15 kg'
      }
    };
  };

  const validateNameInput = (value: string, field: string): string => {
    let cleaned = value.replace(/[^a-zA-Z.\s]/g, '');
    cleaned = cleaned.replace(/\s+/g, ' ');
    cleaned = cleaned.trim();
    if (field === 'lastName') {
      cleaned = cleaned.replace(/\s/g, '');
    }
    return cleaned;
  };

  const flightDetails = getFlightDetails();

  const calculateTotal = () => {
    return flightDetails.basefare + flightDetails.taxes + 210.67 + 4.21 + additionalMarkup;
  };

  const steps = [
    { id: 1, name: 'Flights' },
    { id: 2, name: 'Traveller Information' },
    { id: 3, name: 'Seat & Meal' },
    { id: 4, name: 'Payment method' },
    { id: 5, name: 'Booking Confirmed' },
  ];

  const updateTraveler = (index: number, field: keyof TravelerFormData, value: string) => {
    const updatedTravelers = [...travelers];

    if (field === 'title') {
      value = value.replace(/\./g, '');
    }

    updatedTravelers[index] = { ...updatedTravelers[index], [field]: value };
    setTravelers(updatedTravelers);
  };

  const getTokenFromCookies = (): string | null => {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'token')
        return value;
    }
    return null;
  };

  const handleContinue = async () => {
    // Check if timer has expired
    if (timeLeft <= 0) {
      navigate('/', { replace: true });
      return;
    }

    console.log("Clicked continue button!!!!!!!!!!!!!!!!");

    // ========== VALIDATION SECTION ==========
    let hasErrors = false;
    const newErrors: { [key: string]: string } = {};

    travelers.forEach((traveler, index) => {
      // First Name validation
      if (!traveler.firstName.trim()) {
        newErrors[`firstName_${index}`] = 'First name is required';
        hasErrors = true;
      } else if (traveler.firstName.length < 2) {
        newErrors[`firstName_${index}`] = 'First name must be at least 2 characters';
        hasErrors = true;
      } else if (!/^[a-zA-Z.]+(\s[a-zA-Z.]+)*$/.test(traveler.firstName)) {
        newErrors[`firstName_${index}`] = 'First name can only contain letters, dots, and single spaces';
        hasErrors = true;
      }

      // Last Name validation
      if (!traveler.lastName.trim()) {
        newErrors[`lastName_${index}`] = 'Last name is required';
        hasErrors = true;
      } else if (traveler.lastName.length < 2) {
        newErrors[`lastName_${index}`] = 'Last name must be at least 2 characters';
        hasErrors = true;
      } else if (!/^[a-zA-Z.]+$/.test(traveler.lastName)) {
        newErrors[`lastName_${index}`] = 'Last name can only contain letters and dots (no spaces)';
        hasErrors = true;
      }

      // Gender validation
      if (!traveler.gender) {
        newErrors[`gender_${index}`] = 'Please select a gender';
        hasErrors = true;
      }

      // Date of Birth validation with age requirements
      if (!traveler.dateOfBirth) {
        newErrors[`dob_${index}`] = 'Date of birth is required';
        hasErrors = true;
      } else if (!isDateValidForType(traveler.dateOfBirth, traveler.type)) {
        const range = getDateRangeForType(traveler.type);
        const today = new Date();
        const minDate = new Date(range.min);
        const maxDate = new Date(range.max);

        if (traveler.type === 'adult') {
          newErrors[`dob_${index}`] = `Adult must be at least 12 years old (born on or before ${maxDate.toLocaleDateString()})`;
        } else if (traveler.type === 'child') {
          newErrors[`dob_${index}`] = `Child must be between 2-11 years old (born between ${minDate.toLocaleDateString()} and ${maxDate.toLocaleDateString()})`;
        } else if (traveler.type === 'infant') {
          newErrors[`dob_${index}`] = `Infant must be under 2 years old (born between ${minDate.toLocaleDateString()} and ${maxDate.toLocaleDateString()})`;
        }
        hasErrors = true;
      }

      // Title validation
      if (!traveler.title) {
        newErrors[`title_${index}`] = 'Please select a title';
        hasErrors = true;
      }

      if (traveler.aadharNumber && traveler.aadharNumber.length !== 12) {
        newErrors[`aadhar_${index}`] = 'Aadhar number must be exactly 12 digits';
        hasErrors = true;
      } else if (traveler.aadharNumber && !/^\d{12}$/.test(traveler.aadharNumber)) {
        newErrors[`aadhar_${index}`] = 'Aadhar number must contain only numbers';
        hasErrors = true;
      }

      if (traveler.passportNumber) {
        const passportValue = traveler.passportNumber;

        if (passportValue.length < 6 || passportValue.length > 9) {
          newErrors[`passport_${index}`] = 'Passport number must be between 6-9 characters';
          hasErrors = true;
        } else if (!/^[A-Z][A-Z0-9]{5,8}$/.test(passportValue)) {
          newErrors[`passport_${index}`] = 'Passport number must start with a letter and contain only letters and numbers';
          hasErrors = true;
        } else if (!/[0-9]/.test(passportValue)) {
          newErrors[`passport_${index}`] = 'Passport number must contain at least one number';
          hasErrors = true;
        }
      }

      // Optional field validation
      if (traveler.aadharNumber && !/^\d{12}$/.test(traveler.aadharNumber.replace(/\s/g, ''))) {
        newErrors[`aadhar_${index}`] = 'Aadhar number must be 12 digits';
        hasErrors = true;
      }

      if (traveler.passportNumber && !/^[A-Z0-9]{6,9}$/.test(traveler.passportNumber)) {
        newErrors[`passport_${index}`] = 'Please enter a valid passport number';
        hasErrors = true;
      }
    });

    // Validate contact details
    if (!email) {
      newErrors['email'] = 'Email is required';
      hasErrors = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors['email'] = 'Please enter a valid email address';
      hasErrors = true;
    }

    if (!countryCode) {
      newErrors['countryCode'] = 'Country code is required';
      hasErrors = true;
    }

    if (!mobileNumber) {
      newErrors['mobileNumber'] = 'Mobile number is required';
      hasErrors = true;
    } else if (!/^\d{10}$/.test(mobileNumber.replace(/\s/g, ''))) {
      newErrors['mobileNumber'] = 'Please enter a valid 10-digit mobile number';
      hasErrors = true;
    }

    if (hasErrors) {
      setNameErrors(newErrors);

      const firstErrorField = Object.keys(newErrors)[0];
      const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // alert('Please fix the errors in the form before continuing.');
      return;
    }

    setIsLoading(true);

    try {
      const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
      const selectedFareIndex = sessionStorage.getItem('selectedFareIndex') || '0';
      const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');

      let priceId = '';
      let bookingId = '';

      if (priceAvailabilityResponse) {
        try {
          const parsedData = JSON.parse(priceAvailabilityResponse);
          bookingId = parsedData.data?.bookingId || '';
        } catch (error) {
          console.error('Failed to parse priceAvailabilityResponse', error);
        }
      }

      if (fullFlightDetails) {
        try {
          const parsedData = JSON.parse(fullFlightDetails);
          const flightData = parsedData.data;
          const selectedFare = flightData?.fareOptions?.[parseInt(selectedFareIndex)];
          priceId = selectedFare?.priceId || selectedFare?.id || '';

          if (bookingId) {
            sessionStorage.setItem('bookingId', bookingId);
            console.log('Booking ID stored in sessionStorage:', bookingId);
          }
        } catch (error) {
          console.error('Failed to parse fullFlightDetails', error);
        }
      }

      const travelerInfo = {
        travelers: travelers.map(traveler => ({
          type: traveler.type,
          title: traveler.title,
          firstName: traveler.firstName.trim().replace(/\s+/g, ' '),
          lastName: traveler.lastName.trim(),
          gender: traveler.gender,
          dateOfBirth: traveler.dateOfBirth,
          aadharNumber: traveler.aadharNumber?.replace(/\s/g, '') || null,
          passportNumber: traveler.passportNumber?.toUpperCase() || null
        })),
        contactDetails: {
          email: email.trim().toLowerCase(),
          countryCode: countryCode.trim(),
          mobileNumber: mobileNumber.replace(/\s/g, '')
        },
        withInsurance,
        timestamp: new Date().toISOString()
      };

      sessionStorage.setItem('travelerInfo', JSON.stringify(travelerInfo));

      const bookingData = {
        bookingId: bookingId,
        priceId: priceId,
        travelers: travelerInfo.travelers,
        contactDetails: travelerInfo.contactDetails,
        withInsurance,
        flightDetails: {
          airline: flightDetails.airline,
          flightNumber: flightDetails.flightNumber,
          from: flightDetails.from,
          to: flightDetails.to,
          departureDate: flightDetails.departureDate,
          departureTime: flightDetails.departureTime,
          arrivalDate: flightDetails.arrivalDate,
          arrivalTime: flightDetails.arrivalTime,
          duration: flightDetails.duration,
          stops: flightDetails.stops,
          basefare: flightDetails.basefare,
          taxes: flightDetails.taxes,
          insurance: flightDetails.insurance,
          baggage: flightDetails.baggage
        },
        priceDetails: {
          basefare: flightDetails.basefare,
          taxes: flightDetails.taxes,
          insurance: flightDetails.insurance,
          additionalMarkup: additionalMarkup,
          total: calculateTotal()
        },
        timestamp: new Date().toISOString()
      };

      if (bookingId) {
        try {
          const seatMapResult = await getSeatMap(bookingId);

          if (seatMapResult && seatMapResult.success === false) {
            // Seat API returned error
            setSeatApiError(true);
            error(
              'Seat selection is currently not available for this flight. Please proceed without seat selection or try again later.',
              'Seat Selection Unavailable',
              6000 // Show for 6 seconds
            );

            // Store error info in sessionStorage
            sessionStorage.setItem('seatMapResponse', JSON.stringify({
              error: true,
              message: seatMapResult.message || 'Seat selection not available',
              timestamp: new Date().toISOString(),
              bookingId: bookingId
            }));
          } else {
            // Seat API success
            sessionStorage.setItem('seatMapResponse', JSON.stringify({
              data: seatMapResult,
              timestamp: new Date().toISOString(),
              bookingId: bookingId
            }));

            bookingData.seatMap = seatMapResult;

            // Optional: Show success message
            success('Seat map loaded successfully', 'Success', 3000);
          }

        } catch (apiError: any) {
          console.error('Seat map API failed:', apiError);
          setSeatApiError(true);

          // Handle different types of seat API errors
          let errorMessage = 'Seat selection is currently not available. Please proceed with your booking without seat selection.';

          if (apiError.code === 'NETWORK_ERROR') {
            errorMessage = 'Network error while loading seat map. Please proceed without seat selection.';
          } else if (apiError.response?.status === 404) {
            errorMessage = 'Seat map service is temporarily unavailable. Please continue without seat selection.';
          } else if (apiError.response?.status === 500) {
            errorMessage = 'Server error occurred while loading seat map. You can proceed without seat selection.';
          } else if (apiError.response?.status === 403) {
            errorMessage = 'Seat selection is not allowed for this booking. Please contact support.';
          }

          error(errorMessage, 'Seat Selection Unavailable', 6000);

          sessionStorage.setItem('seatMapResponse', JSON.stringify({
            error: true,
            message: errorMessage,
            errorDetails: apiError instanceof Error ? apiError.message : String(apiError),
            timestamp: new Date().toISOString(),
            bookingId: bookingId
          }));
        }
      } else {
        console.warn('No booking ID found in sessionStorage');
        setSeatApiError(true);

        warning(
          'Booking ID not found. Seat selection may not be available.',
          'Booking Information Missing',
          5000
        );

        sessionStorage.setItem('seatMapResponse', JSON.stringify({
          error: true,
          message: 'No booking ID found for seat map',
          timestamp: new Date().toISOString()
        }));
      }

      console.log('=== BOOKING DATA ===');
      console.log('Booking ID:', bookingData.bookingId);
      console.log('Price ID:', bookingData.priceId);
      console.log('Travelers:', bookingData.travelers);
      console.log('Contact Details:', bookingData.contactDetails);
      console.log('Price Details:', bookingData.priceDetails);
      console.log('Complete Data:', bookingData);

      console.log('=== TRAVELER INFO STORED ===');
      console.log('Traveler Info:', travelerInfo);

      sessionStorage.setItem('currentBooking', JSON.stringify(bookingData));
      sessionStorage.setItem('currentTravelers', JSON.stringify(travelerInfo.travelers));
      sessionStorage.setItem('currentContactDetails', JSON.stringify(travelerInfo.contactDetails));
      sessionStorage.setItem('travellerInfoValidated', 'true');

      // Clear timer-related data on successful submission
      sessionStorage.removeItem('bookingTimer');
      sessionStorage.removeItem('timerStartTime');

      // Small delay to ensure all data is stored before navigation
      await new Promise(resolve => setTimeout(resolve, 500));

      if (onContinue) {
        onContinue();
      }

    } catch (error) {
      console.error('Error in handleContinue:', error);

      sessionStorage.setItem('seatMapResponse', JSON.stringify({
        error: true,
        message: 'An error occurred while processing your request',
        errorDetails: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }));

      setErrorBanner('An error occurred while processing your request. Please check all required fields and try again.');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTravelerTypeLabel = (type: string, index: number) => {
    if (type === 'adult') return `Adult ${index + 1} (12yrs+)`;
    if (type === 'child') return `Child ${index + 1} (2-11yrs)`;
    return `Infant ${index + 1} (0-23 months)`;
  };

  const titleOptions = {
    adult: ['Mr', 'Mrs', 'Ms'],
    child: ['Master', 'Miss'],
    infant: ['Master', 'Miss']
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer toasts={toasts} onClose={removeToast} position="top-right" />

      {/* ADD Warning Banner HERE - right after Toast Container */}
      {seatApiError && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 max-w-7xl mx-auto mt-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Seat selection is currently unavailable. You can proceed with your booking and select seats later or contact customer support.
              </p>
            </div>
            <div className="ml-auto pl-3">
              <div className="-mx-1.5 -my-1.5">
                <button
                  onClick={() => setSeatApiError(false)}
                  className="inline-flex rounded-md p-1.5 text-yellow-500 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-yellow-50 focus:ring-yellow-600"
                >
                  <span className="sr-only">Dismiss</span>
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Loader */}
      {isLoading && <Loader />}
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 sm:gap-8">
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: '#4A5FC7' }}>
                Klar
              </h1>
              <nav className="hidden sm:flex gap-2">
                {[
                  { id: 'flights', icon: Plane, label: 'Flights' },
                  { id: 'hotels', icon: Hotel, label: 'Hotels' },
                  { id: 'visa', icon: FileText, label: 'Visa' },
                  { id: 'insurance', icon: Shield, label: 'Insurance' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-700 flex items-center justify-center">
              <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-100 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between sm:justify-start overflow-x-auto pb-2 sm:pb-0">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center min-w-[60px] sm:min-w-0">
                  <div
                    className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold ${step.id < currentStep
                      ? 'bg-orange-500 text-white'
                      : step.id === currentStep
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                      }`}
                  >
                    {step.id < currentStep ? '✓' : step.id}
                  </div>
                  <span
                    className={`text-[10px] sm:text-xs mt-1 sm:mt-2 text-center max-w-[80px] sm:max-w-[100px] ${step.id === currentStep ? 'text-gray-900 font-medium' : 'text-gray-500'
                      }`}
                  >
                    {step.name}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-1 sm:mx-4 mb-3 sm:mb-5 ${step.id < currentStep ? 'bg-orange-500' : 'bg-gray-200'
                      }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Timer Banner */}
      <div className="bg-orange-50 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
          <div className="flex items-center justify-center sm:justify-end gap-2 text-xs sm:text-sm">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-orange-600" />
            <span className="text-orange-600 font-medium">Complete your booking in</span>
            <span className="bg-orange-600 text-white px-2 py-0.5 rounded-md font-mono text-xs sm:text-sm">
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Side - Forms */}
          <div className="flex-1 max-w-3xl ml-44">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Confirm your Booking</h2>

            {/* Flight Card - Compact */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5 mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                {/* Airline Logo and Info */}
                <div className="flex sm:block items-center gap-3 w-full sm:w-auto">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-500 hover:bg-red-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm sm:text-lg">
                      {flightDetails.airline.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="sm:text-center sm:mt-2">
                    <div className="text-xs sm:text-sm font-semibold text-gray-900 truncate max-w-[120px] sm:max-w-[100px]">
                      {flightDetails.airline}
                    </div>
                    <div className="text-xs text-gray-500">{flightDetails.flightNumber}</div>
                    <div className="text-xs text-gray-500 hidden sm:block">Economy</div>
                  </div>
                </div>

                {/* Flight Route Details */}
                <div className="flex-1 w-full">
                  {/* Departure and Arrival Times */}
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <div className="text-base sm:text-lg font-bold text-gray-900">{flightDetails.departureTime}</div>
                      <div className="text-xs text-gray-600">{flightDetails.from}</div>
                      <div className="text-[10px] sm:text-xs text-gray-500">{flightDetails.departureDate}</div>
                    </div>

                    {/* Flight Path with Duration and Stops */}
                    <div className="flex-1 mx-2 sm:mx-4">
                      {/* Duration above the line */}
                      <div className="text-center text-[10px] sm:text-xs text-gray-500 mb-1">
                        {flightDetails.duration}
                      </div>
                      {/* The line */}
                      <div className="w-full h-0.5 bg-gray-200 relative">
                        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 flex justify-between">
                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gray-400"></div>
                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gray-400"></div>
                        </div>
                      </div>
                      {/* Stops below the line */}
                      <div className="text-center text-[10px] sm:text-xs text-gray-500 mt-1">
                        {flightDetails.stops}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-base sm:text-lg font-bold text-gray-900">{flightDetails.arrivalTime}</div>
                      <div className="text-xs text-gray-600">{flightDetails.to}</div>
                      <div className="text-[10px] sm:text-xs text-gray-500">{flightDetails.arrivalDate}</div>
                    </div>
                  </div>

                  {/* Baggage Information */}
                  {flightDetails.baggage && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-end gap-2 sm:gap-4 mt-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] sm:text-xs text-gray-500">Cabin:</span>
                        <span className="text-[10px] sm:text-xs font-medium text-gray-700">{flightDetails.baggage.cabin}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] sm:text-xs text-gray-500">Check-in:</span>
                        <span className="text-[10px] sm:text-xs font-medium text-gray-700">{flightDetails.baggage.checkin}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Traveller Forms */}
            <div className="space-y-3 sm:space-y-4">
              {travelers.map((traveler, index) => {
                const dateRange = getDateRangeForType(traveler.type);

                return (
                  <div key={index} className="bg-white rounded-lg border border-gray-200">
                    <div className="bg-red-500 text-white px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
                      {getTravelerTypeLabel(
                        traveler.type,
                        travelers.slice(0, index).filter(t => t.type === traveler.type).length
                      )}
                    </div>

                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                      {/* Row 1: Title, First Name, Last Name */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Title
                          </label>
                          <select
                            value={traveler.title}
                            onChange={(e) => updateTraveler(index, "title", e.target.value)}
                            className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          >
                            {titleOptions[
                              traveler.type as keyof typeof titleOptions
                            ].map((option) => (
                              <option key={option}>{option}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            First & Middle Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={traveler.firstName}
                            onChange={(e) => {
                              const cleaned = validateNameInput(e.target.value, 'firstName');
                              updateTraveler(index, "firstName", cleaned);

                              if (cleaned.length > 0 && nameErrors[`firstName_${index}`]) {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`firstName_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            onBlur={(e) => {
                              if (!e.target.value.trim()) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`firstName_${index}`]: 'First name is required'
                                }));
                              } else if (e.target.value.length < 2) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`firstName_${index}`]: 'Name must be at least 2 characters'
                                }));
                              } else {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`firstName_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors[`firstName_${index}`] ? 'border-red-500' : 'border-gray-300'
                              }`}
                            placeholder="Enter first & middle name"
                            maxLength={50}
                          />
                          {nameErrors[`firstName_${index}`] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors[`firstName_${index}`]}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Last Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={traveler.lastName}
                            onChange={(e) => {
                              const cleaned = validateNameInput(e.target.value, 'lastName');
                              updateTraveler(index, "lastName", cleaned);

                              if (cleaned.length > 0 && nameErrors[`lastName_${index}`]) {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`lastName_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            onBlur={(e) => {
                              if (!e.target.value.trim()) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`lastName_${index}`]: 'Last name is required'
                                }));
                              } else if (e.target.value.length < 2) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`lastName_${index}`]: 'Name must be at least 2 characters'
                                }));
                              } else if (/\s/.test(e.target.value)) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`lastName_${index}`]: 'Last name cannot contain spaces'
                                }));
                              } else {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`lastName_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors[`lastName_${index}`] ? 'border-red-500' : 'border-gray-300'
                              }`}
                            placeholder="Enter last name"
                            maxLength={30}
                          />
                          {nameErrors[`lastName_${index}`] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors[`lastName_${index}`]}</p>
                          )}
                        </div>
                      </div>

                      {/* Date of Birth with dynamic min/max based on traveler type */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Date of Birth <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="date"
                            value={traveler.dateOfBirth}
                            min={dateRange.min}
                            max={dateRange.max}
                            onChange={(e) => {
                              updateTraveler(index, "dateOfBirth", e.target.value);
                              // Clear DOB error when user selects a new date
                              if (nameErrors[`dob_${index}`]) {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`dob_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            onBlur={(e) => {
                              if (!e.target.value) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`dob_${index}`]: 'Date of birth is required'
                                }));
                              } else if (!isDateValidForType(e.target.value, traveler.type)) {
                                const range = getDateRangeForType(traveler.type);
                                const maxDate = new Date(range.max);

                                if (traveler.type === 'adult') {
                                  setNameErrors(prev => ({
                                    ...prev,
                                    [`dob_${index}`]: `Adult must be at least 12 years old (born on or before ${maxDate.toLocaleDateString()})`
                                  }));
                                } else if (traveler.type === 'child') {
                                  const minDate = new Date(range.min);
                                  setNameErrors(prev => ({
                                    ...prev,
                                    [`dob_${index}`]: `Child must be between 2-11 years old (born between ${minDate.toLocaleDateString()} and ${maxDate.toLocaleDateString()})`
                                  }));
                                } else if (traveler.type === 'infant') {
                                  const minDate = new Date(range.min);
                                  setNameErrors(prev => ({
                                    ...prev,
                                    [`dob_${index}`]: `Infant must be under 2 years old (born between ${minDate.toLocaleDateString()} and ${maxDate.toLocaleDateString()})`
                                  }));
                                }
                              } else {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`dob_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors[`dob_${index}`] ? 'border-red-500' : 'border-gray-300'
                              }`}
                          />
                          <CalendarIcon className="absolute right-2 sm:right-3 top-1.5 sm:top-2.5 text-gray-400 w-3 h-3 sm:w-4 sm:h-4 pointer-events-none" />
                        </div>
                        {nameErrors[`dob_${index}`] && (
                          <p className="text-xs text-red-500 mt-1">{nameErrors[`dob_${index}`]}</p>
                        )}
                        <p className="text-[10px] sm:text-xs text-gray-500 mt-1">
                          {traveler.type === 'adult' && 'Must be 12 years or older'}
                          {traveler.type === 'child' && 'Must be between 2-11 years old'}
                          {traveler.type === 'infant' && 'Must be under 2 years old'}
                        </p>
                      </div>

                      {/* Row 2: Gender, Aadhar, Passport */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                        {/* Gender */}
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Gender <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={traveler.gender || ""}
                            onChange={(e) => {
                              updateTraveler(index, "gender", e.target.value);
                              if (nameErrors[`gender_${index}`]) {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`gender_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            onBlur={(e) => {
                              if (!e.target.value) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`gender_${index}`]: 'Please select a gender'
                                }));
                              } else {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`gender_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors[`gender_${index}`] ? 'border-red-500' : 'border-gray-300'
                              }`}
                          >
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                            <option value="prefer-not-to-say">Prefer not to say</option>
                          </select>
                          {nameErrors[`gender_${index}`] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors[`gender_${index}`]}</p>
                          )}
                        </div>

                        {/* Aadhar */}
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Aadhar Number <span className="text-gray-400">(optional)</span>
                          </label>
                          <input
                            type="text"
                            value={traveler.aadharNumber || ""}
                            onChange={(e) => {
                              // Allow only numbers and limit to 12 digits
                              const value = e.target.value.replace(/\D/g, '').slice(0, 12);
                              updateTraveler(index, "aadharNumber", value);
                              if (nameErrors[`aadhar_${index}`]) {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`aadhar_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            onBlur={(e) => {
                              const value = e.target.value;
                              if (value && value.length !== 12) {
                                setNameErrors(prev => ({
                                  ...prev,
                                  [`aadhar_${index}`]: 'Aadhar number must be exactly 12 digits'
                                }));
                              } else {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`aadhar_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors[`aadhar_${index}`] ? 'border-red-500' : 'border-gray-300'
                              }`}
                            placeholder="Enter 12-digit Aadhar number"
                            maxLength={12}
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          {nameErrors[`aadhar_${index}`] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors[`aadhar_${index}`]}</p>
                          )}
                        </div>

                        {/* Passport */}
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Passport Number <span className="text-gray-400">(optional)</span>
                          </label>
                          <input
                            type="text"
                            value={traveler.passportNumber || ""}
                            onChange={(e) => {
                              // Convert to uppercase and allow only alphanumeric characters
                              const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9);
                              updateTraveler(index, "passportNumber", value);
                              if (nameErrors[`passport_${index}`]) {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`passport_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            onBlur={(e) => {
                              const value = e.target.value;
                              if (value) {
                                // Passport number validation rules:
                                // - 6-9 alphanumeric characters
                                // - First character must be a letter
                                // - Should contain at least one number
                                if (value.length < 6 || value.length > 9) {
                                  setNameErrors(prev => ({
                                    ...prev,
                                    [`passport_${index}`]: 'Passport number must be between 6-9 characters'
                                  }));
                                } else if (!/^[A-Z][A-Z0-9]{5,8}$/.test(value)) {
                                  setNameErrors(prev => ({
                                    ...prev,
                                    [`passport_${index}`]: 'Passport number must start with a letter and contain only letters and numbers'
                                  }));
                                } else if (!/[0-9]/.test(value)) {
                                  setNameErrors(prev => ({
                                    ...prev,
                                    [`passport_${index}`]: 'Passport number must contain at least one number'
                                  }));
                                } else {
                                  setNameErrors(prev => {
                                    const newErrors = { ...prev };
                                    delete newErrors[`passport_${index}`];
                                    return newErrors;
                                  });
                                }
                              } else {
                                setNameErrors(prev => {
                                  const newErrors = { ...prev };
                                  delete newErrors[`passport_${index}`];
                                  return newErrors;
                                });
                              }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors[`passport_${index}`] ? 'border-red-500' : 'border-gray-300'
                              }`}
                            placeholder="Enter passport number"
                            maxLength={9}
                            inputMode="text"
                          />
                          {nameErrors[`passport_${index}`] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors[`passport_${index}`]}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Contact Details Form - Common for all travelers */}
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="bg-gray-100 text-gray-700 px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
                  Contact Details
                </div>
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (nameErrors['email']) {
                          setNameErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors['email'];
                            return newErrors;
                          });
                        }
                      }}
                      onBlur={(e) => {
                        if (!e.target.value) {
                          setNameErrors(prev => ({
                            ...prev,
                            email: 'Email is required'
                          }));
                        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)) {
                          setNameErrors(prev => ({
                            ...prev,
                            email: 'Please enter a valid email address'
                          }));
                        } else {
                          setNameErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors['email'];
                            return newErrors;
                          });
                        }
                      }}
                      className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors['email'] ? 'border-red-500' : 'border-gray-300'
                        }`}
                      placeholder="Enter email address"
                    />
                    {nameErrors['email'] && (
                      <p className="text-xs text-red-500 mt-1">{nameErrors['email']}</p>
                    )}
                  </div>

                  {/* Country Code & Mobile */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Country Code
                      </label>
                      <input
                        type="text"
                        value={countryCode}
                        onChange={(e) => {
                          setCountryCode(e.target.value);
                          if (nameErrors['countryCode']) {
                            setNameErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors['countryCode'];
                              return newErrors;
                            });
                          }
                        }}
                        onBlur={(e) => {
                          if (!e.target.value) {
                            setNameErrors(prev => ({
                              ...prev,
                              countryCode: 'Country code is required'
                            }));
                          } else {
                            setNameErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors['countryCode'];
                              return newErrors;
                            });
                          }
                        }}
                        className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors['countryCode'] ? 'border-red-500' : 'border-gray-300'
                          }`}
                      />
                      {nameErrors['countryCode'] && (
                        <p className="text-xs text-red-500 mt-1">{nameErrors['countryCode']}</p>
                      )}
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        value={mobileNumber}
                        onChange={(e) => {
                          setMobileNumber(e.target.value);
                          if (nameErrors['mobileNumber']) {
                            setNameErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors['mobileNumber'];
                              return newErrors;
                            });
                          }
                        }}
                        onBlur={(e) => {
                          if (!e.target.value) {
                            setNameErrors(prev => ({
                              ...prev,
                              mobileNumber: 'Mobile number is required'
                            }));
                          } else if (!/^\d{10}$/.test(e.target.value.replace(/\s/g, ''))) {
                            setNameErrors(prev => ({
                              ...prev,
                              mobileNumber: 'Please enter a valid 10-digit mobile number'
                            }));
                          } else {
                            setNameErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors['mobileNumber'];
                              return newErrors;
                            });
                          }
                        }}
                        className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none ${nameErrors['mobileNumber'] ? 'border-red-500' : 'border-gray-300'
                          }`}
                        placeholder="Enter mobile number"
                        maxLength={10}
                      />
                      {nameErrors['mobileNumber'] && (
                        <p className="text-xs text-red-500 mt-1">{nameErrors['mobileNumber']}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Insurance Section */}
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-4 sm:p-6">
                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
                    <button
                      onClick={() => window.location.href = '/'}
                      className="w-full sm:w-auto px-4 sm:px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleContinue}
                      className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors text-sm sm:text-base"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}