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
} from 'lucide-react';
import { getSeatMap, getBookingDetails } from '../api/flights.api';
import { useLocation } from 'react-router-dom';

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

export default function TravellerInfo({ onBack, onContinue }: TravellerInfoProps) {
  const [activeTab, setActiveTab] = useState('flights');
  const [currentStep] = useState(2);
  const [travelerCounts, setTravelerCounts] = useState({ adults: 1, children: 0, infants: 0 });
  const [flightDetailsRouting, setFlightDetails] = useState(null);
  const [fareRuleData, setFareRuleData] = useState(null);
  const location = useLocation();
  const [departureFareId, setDepartureFareId] = useState<string | null>(null);
  const [returnFareId, setReturnFareId] = useState<string | null>(null);


  // Form state for multiple travelers
  const [travelers, setTravelers] = useState<TravelerFormData[]>([]);

  // Common contact details
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');

  const [withInsurance, setWithInsurance] = useState(true);
  const [additionalMarkup, setAdditionalMarkup] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15 * 60);


  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    const fareRuleData = sessionStorage.getItem('fareRuleData');
    const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');

    if (priceAvailabilityResponse) {
      try {
        const parsedPriceResponse = JSON.parse(priceAvailabilityResponse);
        console.log('Price Availability Response from sessionStorage:', parsedPriceResponse);

        // setPriceAvailabilityData(parsedPriceResponse);
        if (parsedPriceResponse.data) {
          const { bookingId, flights, passengerSummary, totalPrice } = parsedPriceResponse.data;

          console.log('Booking ID:', bookingId);
          console.log('Flight Details:', flights);
          console.log('Passenger Summary:', passengerSummary);
          console.log('Total Price Breakdown:', totalPrice);

          // setBookingId(bookingId);
          // setFlightSegments(flights);
          // setPassengerCounts(passengerSummary);
          // setPriceBreakdown(totalPrice);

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
        console.log('Flight Search Params from sessionStorage:', parsedData);

        // Set traveler counts from the data
        if (parsedData.travelerDetails) {
          const counts = {
            adults: parsedData.travelerDetails.adults || 1,
            children: parsedData.travelerDetails.children || 0,
            infants: parsedData.travelerDetails.infants || 0
          };
          setTravelerCounts(counts);

          // Initialize travelers array
          const initialTravelers: TravelerFormData[] = [];

          // Add adults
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

          // Add children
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

          // Add infants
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

        console.log('Formatted view:', {
          tripType: parsedData.tripType,
          travelers: parsedData.travelers,
          class: parsedData.class,
          fareType: parsedData.fareType,
          travelerDetails: parsedData.travelerDetails,
          from: parsedData.from,
          to: parsedData.to,
          departureDate: parsedData.departureDate,
          returnDate: parsedData.returnDate
        });
      } catch (error) {
        console.error('Error parsing flight search params:', error);
      }
    }

    // Handle Full Flight Details
    if (fullFlightDetails) {
      try {
        const parsedFlightDetails = JSON.parse(fullFlightDetails);
        console.log('Full Flight Details from sessionStorage:', parsedFlightDetails);

        // Set flight details in state (assuming you have a setter for this)
        if (setFlightDetails) {
          setFlightDetails(parsedFlightDetails);
        }

        // You can also extract specific information from flight details
        // For example, if you need to display flight segments or pricing
        if (parsedFlightDetails.flightSegments) {
          console.log('Flight Segments:', parsedFlightDetails.flightSegments);
          // setFlightSegments(parsedFlightDetails.flightSegments);
        }

        if (parsedFlightDetails.price) {
          console.log('Flight Price:', parsedFlightDetails.price);
          // setFlightPrice(parsedFlightDetails.price);
        }
      } catch (error) {
        console.error('Error parsing full flight details:', error);
      }
    }

    // Handle Fare Rule Data
    if (fareRuleData) {
      try {
        const parsedFareRule = JSON.parse(fareRuleData);
        console.log('Fare Rule Data from sessionStorage:', parsedFareRule);

        if (setFareRuleData) {
          setFareRuleData(parsedFareRule);
        }

        if (parsedFareRule.fareRules) {
          console.log('Fare Rules:', parsedFareRule.fareRules);
          // setFareRules(parsedFareRule.fareRules);
        }


        if (parsedFareRule.cancellationPolicy) {
          console.log('Cancellation Policy:', parsedFareRule.cancellationPolicy);
          // setCancellationPolicy(parsedFareRule.cancellationPolicy);
        }

        if (parsedFareRule.baggageAllowance) {
          console.log('Baggage Allowance:', parsedFareRule.baggageAllowance);
          // setBaggageAllowance(parsedFareRule.baggageAllowance);
        }
      } catch (error) {
        console.error('Error parsing fare rule data:', error);
      }
    }

    // === NEW CODE FOR ROUND TRIP FARE IDs (add this at the end) ===

    // Retrieve round trip fare IDs from sessionStorage
    const departureFareId = sessionStorage.getItem('selectedDepartureFareId');
    const returnFareId = sessionStorage.getItem('selectedReturnFareId');
    const roundTripData = sessionStorage.getItem('roundTripBookingData');

    if (departureFareId && returnFareId) {
      console.log('=== ROUND TRIP FARE IDs ===');
      console.log('Departure Fare ID:', departureFareId);
      console.log('Return Fare ID:', returnFareId);

      // You can store these in state if needed
      // You'll need to add these state variables at the top of your component:
      // const [departureFareId, setDepartureFareId] = useState<string | null>(null);
      // const [returnFareId, setReturnFareId] = useState<string | null>(null);

      // setDepartureFareId(departureFareId);
      // setReturnFareId(returnFareId);
    }

    if (roundTripData) {
      try {
        const parsedRoundTripData = JSON.parse(roundTripData);
        console.log('Round Trip Booking Data:', parsedRoundTripData);

        // You can use this data to populate flight details
        // For example, if you need to show both flights in the summary
      } catch (error) {
        console.error('Error parsing round trip data:', error);
      }
    }

    // Retrieve total fare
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
    // Get flight search params for route information
    const flightSearchParams = sessionStorage.getItem('flightSearchParams');
    const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
    const selectedFareIndex = sessionStorage.getItem('selectedFareIndex') || '0';

    let from = 'BOM';
    let to = 'DEL';
    let departureDate = '2025-05-12';

    // Parse flight search params first for route information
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

    // Get flight-specific details from fullFlightDetails
    if (fullFlightDetails) {
      try {
        const parsedData = JSON.parse(fullFlightDetails);
        const flightData = parsedData.data;
        const selectedFare = flightData.fareOptions[parseInt(selectedFareIndex)];

        // Get baggage information
        const baggageInfo = selectedFare?.bI || { cB: '7 Kg', iB: '15 kg' };

        // Get first and last segment for departure and arrival
        const firstSegment = flightData.tripInfo?.sI?.[0];
        const lastSegment = flightData.tripInfo?.sI?.[flightData.tripInfo.sI.length - 1];

        // Format dates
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

        // Calculate total duration
        const totalDuration = flightData.totalDuration || 290;
        const hours = Math.floor(totalDuration / 60);
        const minutes = totalDuration % 60;
        const formattedDuration = `${hours}h ${minutes}m`;

        // Get stop information
        const totalStops = flightData.totalStops || 0;
        const stopText = totalStops === 0 ? 'Non-stop' :
          totalStops === 1 ? '1 Stop' :
            `${totalStops} Stops`;

        // Get airline name
        const airlineName = flightData.airlines?.[0]?.name || 'Air India';

        // Get flight numbers
        const flightNumbers = flightData.flightNumbers?.join(', ') || 'AI-640';

        // Get fare details
        const baseFare = selectedFare?.fC?.BF || 16186;
        const taxes = selectedFare?.fC?.TAF || 2041.5;
        const totalFare = selectedFare?.fC?.TF || 18227.5;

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

    // Fallback to default values if nothing is found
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
    updatedTravelers[index] = { ...updatedTravelers[index], [field]: value };
    setTravelers(updatedTravelers);
  };

  // Helper function to get token from cookies
  const getTokenFromCookies = (): string | null => {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'token') { // Adjust the cookie name based on your actual cookie name
        return value;
      }
    }
    return null;
  };

  const handleContinue = async () => {
    console.log("Clicked continue button!!!!!!!!!!!!!!!!");
    try {
      // Get price ID and booking ID from sessionStorage
      const fullFlightDetails = sessionStorage.getItem('fullFlightDetails');
      const selectedFareIndex = sessionStorage.getItem('selectedFareIndex') || '0';
      const priceAvailabilityResponse = sessionStorage.getItem('priceAvailabilityResponse');

      let priceId = '';
      let bookingId = '';

      if (priceAvailabilityResponse) {
        try {
          const parsedData = JSON.parse(priceAvailabilityResponse);
          bookingId = parsedData.data.bookingId;
        } catch (error) {
          console.error('Failed to parse priceAvailabilityResponse', error);
        }
      }

      if (fullFlightDetails) {
        const parsedData = JSON.parse(fullFlightDetails);
        const flightData = parsedData.data;
        const selectedFare = flightData.fareOptions[parseInt(selectedFareIndex)];
        priceId = selectedFare?.priceId || selectedFare?.id || '';

        if (bookingId) {
          sessionStorage.setItem('bookingId', bookingId);
          console.log('Booking ID stored in sessionStorage:', bookingId);
        }
      }

      // Prepare traveler information object
      const travelerInfo = {
        travelers: travelers.map(traveler => ({
          type: traveler.type,
          title: traveler.title,
          firstName: traveler.firstName,
          lastName: traveler.lastName,
          gender: traveler.gender,
          dateOfBirth: traveler.dateOfBirth,
          aadharNumber: traveler.aadharNumber || null,
          passportNumber: traveler.passportNumber || null
        })),
        contactDetails: {
          email,
          countryCode,
          mobileNumber
        },
        withInsurance,
        timestamp: new Date().toISOString()
      };

      // Store traveler information in sessionStorage
      sessionStorage.setItem('travelerInfo', JSON.stringify(travelerInfo));

      // Prepare complete booking data object
      const bookingData = {
        bookingId: bookingId,
        priceId: priceId,
        travelers: travelers.map(traveler => ({
          type: traveler.type,
          title: traveler.title,
          firstName: traveler.firstName,
          lastName: traveler.lastName,
          gender: traveler.gender,
          dateOfBirth: traveler.dateOfBirth,
          aadharNumber: traveler.aadharNumber || null,
          passportNumber: traveler.passportNumber || null
        })),
        contactDetails: {
          email,
          countryCode,
          mobileNumber
        },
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

      // === CALL BOOKING DETAILS API FIRST ===
      if (bookingId) {
        console.log('Calling Booking Details API for Booking ID:', bookingId);

        // Transform traveler data to match the API format
        const bookingDetailsPayload = {
          bookingId: bookingId,
          paymentInfos: [
            {
              amount: calculateTotal()
            }
          ],
          travellerInfo: travelers.map(traveler => {
            // Map traveler type to API format
            let pt: 'ADULT' | 'CHILD' | 'INFANT' = 'ADULT';
            if (traveler.type === 'child') pt = 'CHILD';
            if (traveler.type === 'infant') pt = 'INFANT';

            // Map title to API format (remove dots)
            const ti = traveler.title.replace(/\./g, '');

            return {
              ti: ti,
              fN: traveler.firstName,
              lN: traveler.lastName,
              pt: pt,
              dob: traveler.dateOfBirth,
              pNat: 'IN', // Default to India, you might want to make this dynamic
              pNum: traveler.passportNumber || '',
              eD: '', // Expiry date - you might want to add this to your form
              pid: traveler.passportNumber ? '2020-01-01' : undefined, // Placeholder, make dynamic
              di: traveler.aadharNumber || undefined,
              ssrBaggageInfos: [], // Add baggage selections if needed
              ssrMealInfos: [], // Add meal selections if needed
              ssrSeatInfos: [], // Add seat selections if needed
              ssrExtraServiceInfos: [] // Add extra services if needed
            };
          }),
          deliveryInfo: {
            emails: [email],
            contacts: [`${countryCode}${mobileNumber}`]
          },
          contactInfo: {
            emails: [email],
            contacts: [`${countryCode}${mobileNumber}`],
            ecn: '' // Emergency contact name - you might want to add this to your form
          }
        };

        // Add GST info if available (you can add this to your form)
        // bookingDetailsPayload.gstInfo = {
        //   gstNumber: '',
        //   registeredName: '',
        //   email: '',
        //   mobile: '',
        //   address: ''
        // };

        try {
          console.log('Booking Details Payload:', JSON.stringify(bookingDetailsPayload, null, 2));

          // Get token from cookies
          // const token = getTokenFromCookies();
          const token = Cookies.get("token");
          console.log(token);
          console.log("%#%#%##%#%#%#%#%#%#",token);
          
          if (!token) {
            console.warn('No authentication token found in cookies');
            // You might want to handle this case - maybe redirect to login
          }

          // Call the booking details API with token from cookies
          const bookingDetailsResult = await getBookingDetails(bookingDetailsPayload);
          console.log('Booking Details API Response:', bookingDetailsResult);

          // Store booking details response in sessionStorage
          sessionStorage.setItem('bookingDetailsResponse', JSON.stringify({
            data: bookingDetailsResult,
            timestamp: new Date().toISOString(),
            bookingId: bookingId
          }));

          console.log('Booking Details API called successfully');

        } catch (bookingDetailsError) {
          console.error('Booking Details API failed:', bookingDetailsError);

          // Store error response but continue with seat map API
          sessionStorage.setItem('bookingDetailsResponse', JSON.stringify({
            error: true,
            message: 'Failed to get booking details',
            errorDetails: bookingDetailsError instanceof Error ? bookingDetailsError.message : String(bookingDetailsError),
            timestamp: new Date().toISOString(),
            bookingId: bookingId
          }));

          console.warn('Continuing with seat map despite booking details API failure');
        }

        // === THEN CALL SEAT MAP API ===
        console.log('Fetching seat map for Booking ID:', bookingId);

        try {
          const seatMapResult = await getSeatMap(bookingId);
          console.log('Seat Map API Response:', seatMapResult);

          // Store seat map response in sessionStorage
          sessionStorage.setItem('seatMapResponse', JSON.stringify({
            data: seatMapResult,
            timestamp: new Date().toISOString(),
            bookingId: bookingId
          }));

          // Add seat map data to bookingData
          bookingData.seatMap = seatMapResult;

        } catch (apiError) {
          console.error('Seat map API failed:', apiError);

          // Store error response in sessionStorage but continue with booking
          sessionStorage.setItem('seatMapResponse', JSON.stringify({
            error: true,
            message: 'Failed to fetch seat map',
            errorDetails: apiError instanceof Error ? apiError.message : String(apiError),
            timestamp: new Date().toISOString(),
            bookingId: bookingId
          }));

          console.warn('Continuing with booking despite seat map fetch failure');
        }
      } else {
        console.warn('No booking ID found in sessionStorage');

        // Store warning in sessionStorage
        sessionStorage.setItem('bookingDetailsResponse', JSON.stringify({
          error: true,
          message: 'No booking ID found for booking details',
          timestamp: new Date().toISOString()
        }));

        sessionStorage.setItem('seatMapResponse', JSON.stringify({
          error: true,
          message: 'No booking ID found for seat map',
          timestamp: new Date().toISOString()
        }));
      }

      // Log all user-filled data
      console.log('=== BOOKING DATA ===');
      console.log('Booking ID:', bookingData.bookingId);
      console.log('Price ID:', bookingData.priceId);
      console.log('Travelers:', bookingData.travelers);
      console.log('Contact Details:', bookingData.contactDetails);
      console.log('Price Details:', bookingData.priceDetails);
      console.log('Complete Data:', bookingData);

      // Log traveler info separately
      console.log('=== TRAVELER INFO STORED ===');
      console.log('Traveler Info:', travelerInfo);

      // Store everything under a single key in sessionStorage
      sessionStorage.setItem('currentBooking', JSON.stringify(bookingData));

      // Optionally store travelers separately for easy access
      sessionStorage.setItem('currentBooking', JSON.stringify(bookingData));
      sessionStorage.setItem('currentTravelers', JSON.stringify(travelers));
      sessionStorage.setItem('currentContactDetails', JSON.stringify({
        email,
        countryCode,
        mobileNumber
      }));

      // Call onContinue callback
      if (onContinue) {
        onContinue();
      }

    } catch (error) {
      console.error('Error in handleContinue:', error);

      // Store error in sessionStorage
      sessionStorage.setItem('bookingDetailsResponse', JSON.stringify({
        error: true,
        message: 'An error occurred while processing your request',
        errorDetails: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }));

      alert('An error occurred while processing your request. Please try again.');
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
    adult: ['Mr.', 'Mrs.', 'Ms.'],
    child: ['Master', 'Miss'],
    infant: ['Master', 'Miss']
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold" style={{ color: '#4A5FC7' }}>
                Klar
              </h1>
              <nav className="flex gap-2">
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
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>
            <button className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step.id < currentStep
                      ? 'bg-orange-500 text-white'
                      : step.id === currentStep
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                      }`}
                  >
                    {step.id < currentStep ? '✓' : step.id}
                  </div>
                  <span
                    className={`text-xs mt-2 text-center max-w-[100px] ${step.id === currentStep ? 'text-gray-900 font-medium' : 'text-gray-500'
                      }`}
                  >
                    {step.name}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-4 mb-5 ${step.id < currentStep ? 'bg-orange-500' : 'bg-gray-200'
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
        <div className="max-w-7xl mx-auto px-6 py-2">
          <div className="flex items-center justify-end gap-2 text-sm">
            <Clock className="w-4 h-4 text-orange-600" />
            <span className="text-orange-600 font-medium">Complete your booking in</span>
            <span className="bg-orange-600 text-white px-2 py-0.5 rounded-md font-mono">
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex justify-center max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-6">
          {/* Left Side - Forms */}
          <div className="flex-1 max-w-3xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Confirm your Booking</h2>

            {/* Flight Card - Compact */}
            <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
              <div className="flex items-center gap-6">
                {/* Airline Logo and Info */}
                <div className="text-center min-w-[100px]">
                  <div className="w-12 h-12 bg-red-500 hover:bg-red-600 rounded-lg flex items-center justify-center mb-2 mx-auto">
                    <span className="text-white font-bold text-lg">
                      {flightDetails.airline.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-gray-900 truncate max-w-[100px]">
                    {flightDetails.airline}
                  </div>
                  <div className="text-xs text-gray-500">{flightDetails.flightNumber}</div>
                  <div className="text-xs text-gray-500">Economy</div>
                </div>

                {/* Flight Route Details */}
                <div className="flex-1">
                  {/* Departure and Arrival Times */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">{flightDetails.departureTime}</div>
                      <div className="text-xs text-gray-600">{flightDetails.from}</div>
                      <div className="text-xs text-gray-500">{flightDetails.departureDate}</div>
                    </div>

                    {/* Flight Path with Duration and Stops */}
                    <div className="flex-1 mx-4">
                      {/* Duration above the line */}
                      <div className="text-center text-xs text-gray-500 mb-1">
                        {flightDetails.duration}
                      </div>
                      {/* The line */}
                      <div className="w-full h-0.5 bg-gray-200 relative">
                        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 flex justify-between">
                          <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                          <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                        </div>
                      </div>
                      {/* Stops below the line */}
                      <div className="text-center text-xs text-gray-500 mt-1">
                        {flightDetails.stops}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-900">{flightDetails.arrivalTime}</div>
                      <div className="text-xs text-gray-600">{flightDetails.to}</div>
                      <div className="text-xs text-gray-500">{flightDetails.arrivalDate}</div>
                    </div>
                  </div>

                  {/* Baggage Information */}
                  {flightDetails.baggage && (
                    <div className="flex items-center justify-end gap-4 mt-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">Cabin:</span>
                        <span className="text-xs font-medium text-gray-700">{flightDetails.baggage.cabin}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">Check-in:</span>
                        <span className="text-xs font-medium text-gray-700">{flightDetails.baggage.checkin}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Traveller Forms */}
            <div className="space-y-4">
              {travelers.map((traveler, index) => (
                <div key={index} className="bg-white rounded-lg border border-gray-200">
                  <div className="bg-red-500 text-white px-6 py-3 font-medium text-sm">
                    {getTravelerTypeLabel(
                      traveler.type,
                      travelers.slice(0, index).filter(t => t.type === traveler.type).length
                    )}
                  </div>

                  <div className="p-6 space-y-4">
                    {/* Row 1: Title, First Name, Last Name */}
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1.5">
                          Title
                        </label>
                        <select
                          value={traveler.title}
                          onChange={(e) => updateTraveler(index, "title", e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                          {titleOptions[
                            traveler.type as keyof typeof titleOptions
                          ].map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1.5">
                          First & Middle Name
                        </label>
                        <input
                          type="text"
                          value={traveler.firstName}
                          onChange={(e) =>
                            updateTraveler(index, "firstName", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          placeholder="Enter first & middle name"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1.5">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={traveler.lastName}
                          onChange={(e) =>
                            updateTraveler(index, "lastName", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          placeholder="Enter last name"
                        />
                      </div>
                    </div>

                    {/* Date of Birth */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Date of Birth
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          value={traveler.dateOfBirth}
                          onChange={(e) =>
                            updateTraveler(index, "dateOfBirth", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                        <CalendarIcon className="absolute right-3 top-2.5 text-gray-400 w-4 h-4 pointer-events-none" />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">DD/MM/YY</p>
                    </div>

                    {/* Row 2: Gender, Aadhar, Passport */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Gender */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1.5">
                          Gender <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={traveler.gender || ""}
                          onChange={(e) =>
                            updateTraveler(index, "gender", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                      </div>

                      {/* Aadhar */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1.5">
                          Aadhar Number <span className="text-gray-400">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={traveler.aadharNumber || ""}
                          onChange={(e) =>
                            updateTraveler(index, "aadharNumber", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          placeholder="Enter Aadhar number"
                        />
                      </div>

                      {/* Passport */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1.5">
                          Passport Number <span className="text-gray-400">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={traveler.passportNumber || ""}
                          onChange={(e) =>
                            updateTraveler(index, "passportNumber", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          placeholder="Enter passport number"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Contact Details Form - Common for all travelers */}
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="bg-gray-100 text-gray-700 px-6 py-3 font-medium text-sm">
                  Contact Details
                </div>
                <div className="p-6 space-y-4">
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">E-mail</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="Enter email address"
                    />
                  </div>

                  {/* Country Code & Mobile */}
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Country Code
                      </label>
                      <input
                        type="text"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        placeholder="Enter mobile number"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Insurance Section */}
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6">
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-red-50 rounded flex-shrink-0 flex items-center justify-center">
                          <span className="text-lg">🏥</span>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-gray-900 leading-tight">
                            Emergency Medical Expenses / OPD
                          </div>
                          <div className="text-xs text-green-600 mt-1">Up to INR 10,000</div>
                        </div>
                      </div>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-green-50 rounded flex-shrink-0 flex items-center justify-center">
                          <span className="text-lg">✈️</span>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-gray-900 leading-tight">
                            Missed Airline Connection
                          </div>
                          <div className="text-xs text-green-600 mt-1">Up to INR 750,000</div>
                        </div>
                      </div>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-red-100 text-red-500 rounded flex-shrink-0 flex items-center justify-center">
                          <span className="text-lg">🎒</span>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-gray-900 leading-tight">
                            Trip Cancellation / Interruption
                          </div>
                          <div className="text-xs text-green-600 mt-1">Up to INR 25,000</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button className="text-xs text-blue-600 hover:text-blue-700 font-medium mb-4">
                    View more Benefits
                  </button>

                  <div className="space-y-2.5 mb-6">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="insurance"
                        checked={withInsurance}
                        onChange={() => setWithInsurance(true)}
                        className="mt-0.5 w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">
                        Yes, secure my trip with insurance.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="insurance"
                        checked={!withInsurance}
                        onChange={() => setWithInsurance(false)}
                        className="mt-0.5 w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm text-gray-700">
                        No, I will book without insurance.
                      </span>
                    </label>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => window.location.href = '/'}
                      className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleContinue}
                      className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors"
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