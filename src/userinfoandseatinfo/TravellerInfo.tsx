import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './TravellerInfo/Header';
import ProgressSteps from './TravellerInfo/ProgressSteps';
import TimerBanner from './TravellerInfo/TimerBanner';
import FlightSummaryCard from './TravellerInfo/FlightSummaryCard';
import TravellerFormCard from './TravellerInfo/TravellerFormCard';
import ContactDetailsForm from './TravellerInfo/ContactDetailsForm';
import ActionButtons from './TravellerInfo/ActionButtons';
import Loader from './TravellerInfo/Loader';
import GSTInfoForm from './TravellerInfo/GSTInfoForm';
import EmergencyContactForm from './TravellerInfo/EmergencyContactForm';
import { getSeatDetails, initLocalBooking } from '@/api/flightService.api';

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

export default function TravellerInfo({ onBack, onContinue }: TravellerInfoProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('flights');
  const [currentStep] = useState(2);
  const [travelerCounts, setTravelerCounts] = useState({ ADULT: 1, CHILD: 0, INFANT: 0 });
  const [flightDetailsRouting, setFlightDetails] = useState(null);
  const [fareRuleData, setFareRuleData] = useState(null);
  const [departureFareId, setDepartureFareId] = useState<string | null>(null);
  const [returnFareId, setReturnFareId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [travelers, setTravelers] = useState<TravelerFormData[]>([]);
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [nameErrors, setNameErrors] = useState<{ [key: string]: string }>({});
  const [hasTimerExpired, setHasTimerExpired] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);

  // New state for GST and Emergency Contact
  const [gstInfo, setGstInfo] = useState<GSTInfo>({
    gstNumber: '',
    registeredName: '',
    email: '',
    mobile: '',
    address: ''
  });
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>({
    name: '',
    email: '',
    phone: ''
  });
  const [showGST, setShowGST] = useState(false);
  const [bookingId, setBookingId] = useState('');

  const getDateRangeForType = (type: 'ADULT' | 'CHILD' | 'INFANT'): DateRange => {
    const today = new Date();
    const formatDate = (date: Date): string => date.toISOString().split('T')[0];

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
      case 'ADULT': return age >= 12;
      case 'CHILD': return age >= 2 && age < 12;
      case 'INFANT': return age >= 0 && age < 2;
      default: return false;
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

    let from = 'BOM', to = 'DEL', departureDate = '2025-05-12';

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
          return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
        };

        const formatTime = (dateTimeStr: string) => {
          if (!dateTimeStr) return '';
          const date = new Date(dateTimeStr);
          return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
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
          stops: totalStops === 0 ? 'Non-stop' : totalStops === 1 ? '1 Stop' : `${totalStops} Stops`,
          baggage: { cabin: baggageInfo.cB || '7 Kg', checkin: baggageInfo.iB || '15 kg' }
        };
      } catch (error) {
        console.error('Error parsing fullFlightDetails:', error);
      }
    }

    return {
      airline: 'Air India', flightNumber: 'AI-640', from, to, departureDate,
      departureTime: '06:00 PM', arrivalDate: departureDate, arrivalTime: '01:10 AM',
      duration: '4h 50m', stops: '1 Stop',
      baggage: { cabin: '7 Kg', checkin: '15 kg' }
    };
  };

  const flightDetails = getFlightDetails();
  const steps = [
    { id: 1, name: 'Flights' }, { id: 2, name: 'Traveller Information' },
    { id: 3, name: 'Seat & Meal' }, { id: 4, name: 'Payment method' }, { id: 5, name: 'Booking Confirmed' }
  ];

  useEffect(() => {
    const storedReviewData = sessionStorage.getItem('reviewData');
    if (storedReviewData) {
      try {
        const parsedReviewData = JSON.parse(storedReviewData);
        setReviewData(parsedReviewData);
        console.log('Loaded review data from sessionStorage:', parsedReviewData);
      } catch (error) {
        console.error('Error parsing review data:', error);
      }
    }
  }, []);

  // Timer effect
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
      setTimeLeft((prev) => prev <= 1 ? 0 : prev - 1);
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

  // Load saved data
  useEffect(() => {
    const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');
    if (priceAvailabilityResponse) {
      try {
        const parsedPriceResponse = JSON.parse(priceAvailabilityResponse);
        if (parsedPriceResponse.data?.passengerSummary) {
          setTravelerCounts({
            ADULT: parsedPriceResponse.data.passengerSummary.adult || 1,
            CHILD: parsedPriceResponse.data.passengerSummary.child || 0,
            INFANT: parsedPriceResponse.data.passengerSummary.infant || 0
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
            INFANT: parsedData.travelerDetails.infants || 0
          };
          setTravelerCounts(counts);

          const initialTravelers: TravelerFormData[] = [];
          for (let i = 0; i < counts.ADULT; i++) {
            initialTravelers.push({
              type: 'ADULT', title: 'Mr', firstName: '', lastName: '',
              dateOfBirth: '', passportNumber: '',
              passportNationality: '', passportIssueDate: '', passportExpiryDate: ''
            });
          }
          for (let i = 0; i < counts.CHILD; i++) {
            initialTravelers.push({
              type: 'CHILD', title: 'Master', firstName: '', lastName: '',
              dateOfBirth: '', passportNumber: '',
              passportNationality: '', passportIssueDate: '', passportExpiryDate: ''
            });
          }
          for (let i = 0; i < counts.INFANT; i++) {
            initialTravelers.push({
              type: 'INFANT', title: 'Master', firstName: '', lastName: '',
              dateOfBirth: '', passportNumber: '',
              passportNationality: '', passportIssueDate: '', passportExpiryDate: ''
            });
          }
          setTravelers(initialTravelers);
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
    updatedTravelers[index] = { ...updatedTravelers[index], [field]: value };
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
      }

      // Last Name validation
      if (!traveler.lastName.trim()) {
        newErrors[`lastName_${index}`] = 'Last name is required';
        hasErrors = true;
      } else if (traveler.lastName.length < 2) {
        newErrors[`lastName_${index}`] = 'Last name must be at least 2 characters';
        hasErrors = true;
      }

      // Date of Birth validation
      if (!traveler.dateOfBirth) {
        newErrors[`dob_${index}`] = 'Date of birth is required';
        hasErrors = true;
      } else if (!isDateValidForType(traveler.dateOfBirth, traveler.type)) {
        newErrors[`dob_${index}`] = `Invalid date of birth for ${traveler.type.toLowerCase()}`;
        hasErrors = true;
      }

      // Passport validation - only if any passport field is filled
      const hasAnyPassportField = traveler.passportNumber ||
        traveler.passportIssueDate ||
        traveler.passportExpiryDate;

      if (hasAnyPassportField) {
        // Passport number validation
        if (!traveler.passportNumber) {
          newErrors[`passport_${index}`] = 'Passport number is required when filling passport details';
          hasErrors = true;
        } else if (traveler.passportNumber.length < 6 || traveler.passportNumber.length > 9) {
          newErrors[`passport_${index}`] = 'Passport number must be between 6-9 characters';
          hasErrors = true;
        }

        // Passport issue date validation
        if (!traveler.passportIssueDate) {
          newErrors[`passport_issue_${index}`] = 'Passport issue date is required';
          hasErrors = true;
        }

        // Passport expiry date validation
        if (!traveler.passportExpiryDate) {
          newErrors[`passport_expiry_${index}`] = 'Passport expiry date is required';
          hasErrors = true;
        }

        // Date validation (if both dates are provided)
        if (traveler.passportIssueDate && traveler.passportExpiryDate) {
          if (!validatePassportDates(traveler.passportIssueDate, traveler.passportExpiryDate)) {
            newErrors[`passport_dates_${index}`] = 'Passport expiry date must be after issue date';
            hasErrors = true;
          }
        }
      }
    });

    // Contact validation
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

    // Emergency Contact validation (only if any field is filled)
    const hasAnyEmergencyField = emergencyContact.name || emergencyContact.email || emergencyContact.phone;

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

    // GST validation (only if GST is shown and has GST number)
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

    setIsLoading(true);

    try {
      // Get booking ID from session storage
      const storedBookingId = sessionStorage.getItem('bookingId');
      const finalBookingId = storedBookingId || bookingId;

      console.log('Using Booking ID:', finalBookingId);

      // REMOVED: All price/amount related calculations
      // Now payload only contains booking and traveller information
      const payload = {
        bookingId: finalBookingId,
        email: email.trim().toLowerCase(),
        phone: `${countryCode}${mobileNumber.replace(/\s/g, '')}`,
        isHold: false,
        travellers: travelers.map(traveler => {
          const hasPassportData = traveler.passportNumber ||
            traveler.passportIssueDate ||
            traveler.passportExpiryDate;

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
              passportExpiryDate: traveler.passportExpiryDate
            }),
            ssrSeatInfos: [],
            ssrMealInfos: [],
            ssrBaggageInfos: []
          };
        }),
        ...(showGST && gstInfo.gstNumber && {
          gstInfo: {
            gstNumber: gstInfo.gstNumber,
            registeredName: gstInfo.registeredName,
            email: gstInfo.email || email,
            mobile: gstInfo.mobile || `${countryCode}${mobileNumber}`,
            address: gstInfo.address
          }
        }),
        emergencyContact: {
          name: emergencyContact.name || `${travelers[0]?.firstName} ${travelers[0]?.lastName}`,
          email: emergencyContact.email || email,
          phone: emergencyContact.phone || `${countryCode}${mobileNumber}`
        }
      };

      console.log('Final Booking Payload (without amount):', payload);
      const bookingResponse = await initLocalBooking(payload);
      if (bookingResponse.success && bookingResponse.data.travellers) {
        const travellerIds = bookingResponse.data.travellers.map((t: any) => t.travellerId);
        sessionStorage.setItem('travellerIds', JSON.stringify(travellerIds));
      }
      console.log("^^^^^^^^^^^", JSON.stringify(bookingResponse, null, 2));

      // Store the response
      sessionStorage.setItem('bookingPayload', JSON.stringify(payload));
      sessionStorage.setItem('bookingInitResponse', JSON.stringify(bookingResponse));
      sessionStorage.setItem('travelerInfo', JSON.stringify(payload.travellers));
      sessionStorage.setItem('currentContactDetails', JSON.stringify({
        email: payload.email,
        phone: payload.phone
      }));
      sessionStorage.setItem('travellerInfoValidated', 'true');
      sessionStorage.removeItem('bookingTimer');
      sessionStorage.removeItem('timerStartTime');

      /**
       * Use the booking ID from response if available, otherwise use the stored one
       */
      const responseBookingId = bookingResponse.data?.bookingId || finalBookingId;
      if (responseBookingId) {
        try {
          const seatMapResult = await getSeatDetails({ bookingId: responseBookingId });
          console.log('=== SEAT MAP API RAW RESPONSE ===');
          console.log('Full response:', JSON.stringify(seatMapResult, null, 2));

          // Check if the API call was successful
          if (seatMapResult && seatMapResult.success === true && seatMapResult.data && seatMapResult.data.tripSeatMap) {
            // Store the raw response only if successful
            sessionStorage.setItem('seatMapResponse', JSON.stringify(seatMapResult));
            console.log('Stored seat map in sessionStorage');

            // Also store the bookingId if available in response
            if (seatMapResult.data?.bookingId) {
              sessionStorage.setItem('bookingId', seatMapResult.data.bookingId);
            }
            // Remove error flag if it exists
            sessionStorage.removeItem('seatMapError');
          } else {
            // API call returned error or empty data - clear existing seat map
            console.error('Seat map API returned error or empty data:', seatMapResult);
            sessionStorage.removeItem('seatMapResponse');
            sessionStorage.setItem('seatMapError', 'true');
          }
        } catch (apiError) {
          console.error('Seat map API failed:', apiError);
          // Clear existing seat map data to prevent showing stale data
          sessionStorage.removeItem('seatMapResponse');
          sessionStorage.setItem('seatMapError', 'true');
        }
      } else {
        // No booking ID - clear seat map data
        sessionStorage.removeItem('seatMapResponse');
        sessionStorage.setItem('seatMapError', 'true');
      }

      await new Promise(resolve => setTimeout(resolve, 500));

      // Navigate with reviewData as state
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
              phone: payload.phone
            }
          }
        });
      }
    } catch (error) {
      console.error('Error in handleContinue:', error);
      alert('An error occurred while processing your request. Please try again.');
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
      <Header activeTab={activeTab} setActiveTab={setActiveTab} navigate={navigate} />
      <ProgressSteps steps={steps} currentStep={currentStep} />
      <TimerBanner timeLeft={timeLeft} formatTime={formatTime} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 max-w-3xl ml-44">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Confirm your Booking</h2>
            <FlightSummaryCard flightDetails={flightDetails} />

            <div className="space-y-3 sm:space-y-4">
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

              <ActionButtons onCancel={() => navigate('/')} onContinue={handleContinue} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}