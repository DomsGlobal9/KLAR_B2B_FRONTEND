import React from 'react';
import { useState, useEffect } from 'react';
import {
  Plane,
  Hotel,
  FileText,
  Shield,
  User,
  ArmchairIcon as SeatIcon,
  Package,
  Utensils,
} from 'lucide-react';
import {
  getMealPricing,
  getBaggagePricing,
  getClassPricing,
  type MealPricing,
  type BaggagePricing,
} from '../services/addonsPricing';

import { createInstantBooking, getBookingDetails } from '../api/flights.api';;
import { useNavigate } from 'react-router-dom';
import SeatSelectionComponent from './SeatSelection/SeatSelectionComponent';
import BaggageSelectionComponent from './SeatSelection/BaggageSelectionComponent';
import MealSelectionComponent from './SeatSelection/MealSelectionComponent';

interface SeatSelectionProps {
  onBack?: () => void;
  onContinue?: () => void;
  seatMapData?: any;
  bookingData?: any;
}

interface Seat {
  id: string;
  row: number;
  column: string;
  status: 'available' | 'booked' | 'blocked' | 'free' | 'selected';
  price?: number;
  currency?: string;
  features?: string[];
  isLegroom?: boolean;
  isAisle?: boolean;
  isWindow?: boolean;
}

// Network response interface
interface ApiSeat {
  seatNo: string;
  row: number;
  column: number;
  isBooked: boolean;
  isAvailable: boolean;
  isLegroom?: boolean;
  isAisle?: boolean;
  isWindow?: boolean;
  price: number;
  currency: string;
  features: string[];
}

interface ApiRow {
  rowNumber: number;
  seats: ApiSeat[];
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    bookingId: string;
    flights: Array<{
      segmentId: string;
      seatMap: {
        rows: ApiRow[];
        summary: {
          totalSeats: number;
          availableSeats: number;
          bookedSeats: number;
          blockedSeats: number;
          legroomSeats: number;
          aisleSeats: number;
          windowSeats: number;
          priceRange: {
            min: number;
            max: number;
          };
        };
      };
    }>;
    status: {
      success: boolean;
      httpStatus: number;
    };
  };
}

export default function SeatSelection({ onBack, onContinue, seatMapData, bookingData }: SeatSelectionProps) {
  const [activeMainTab, setActiveMainTab] = useState('flights');
  const [activeSubTab, setActiveSubTab] = useState<'seat' | 'baggage' | 'meal'>('seat');
  const [selectedClass, setSelectedClass] = useState<'economy' | 'business' | 'first'>('economy');
  const [selectedSeat, setSelectedSeat] = useState<string>('');
  const [selectedMeals, setSelectedMeals] = useState<{ [key: string]: number }>({});
  const [selectedBaggage, setSelectedBaggage] = useState<{ [key: string]: number }>({});
  const [additionalMarkup, setAdditionalMarkup] = useState(0);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [travelerInfo, setTravelerInfo] = useState<any>(null);
  const [flightDetails, setFlightDetails] = useState({
    // from: 'BOM',
    // to: 'AMD',
    // flightNumber: 'AE-205'
  });

  // Dynamic pricing from API
  const [mealOptions, setMealOptions] = useState<MealPricing[]>([]);
  const [baggageOptions, setBaggageOptions] = useState<BaggagePricing[]>([]);
  const [isMealAvailable, setIsMealAvailable] = useState<boolean>(true);
  const [isBaggageAvailable, setIsBaggageAvailable] = useState<boolean>(true);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [travelerCount, setTravelerCount] = useState(0);
  const [maxSelections, setMaxSelections] = useState(0);
  const [showSeatLimitWarning, setShowSeatLimitWarning] = useState(false);
  const [selectedSeatPrices, setSelectedSeatPrices] = useState<{ seatId: string, price: number, segmentId?: string, seatNumber?: string }[]>([]);
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingError, setBookingError] = useState<string | React.ReactNode | null>(null);
  const [showMealLimitWarning, setShowMealLimitWarning] = useState(false);
  const [showBaggageLimitWarning, setShowBaggageLimitWarning] = useState(false);
  const [selectedTravelerForBaggage, setSelectedTravelerForBaggage] = useState(0);
  const [selectedBaggagePerTraveler, setSelectedBaggagePerTraveler] = useState<Array<{ [key: string]: number }>>([]);
  const [selectedMealsPerTraveler, setSelectedMealsPerTraveler] = useState<Array<{ [key: string]: number }>>([]);
  const [showTimerExpiredModal, setShowTimerExpiredModal] = useState(false);
  const [showSeatDisclaimer, setShowSeatDisclaimer] = useState(false);
  const [makedPrice, setMakedPrice] = useState(0);
  const [selectedSeatsPerTraveler, setSelectedSeatsPerTraveler] = useState<Array<string[]>>([]);
  const [selectedTravelerForSeat, setSelectedTravelerForSeat] = useState(0);
  const [allSegmentsSeatMaps, setAllSegmentsSeatMaps] = useState<{ [segmentId: string]: Seat[] }>({});
  const [availableSegments, setAvailableSegments] = useState<string[]>([]);
  const [currentSegmentId, setCurrentSegmentId] = useState<string>('');
  const [showSegmentSelector, setShowSegmentSelector] = useState(false);
  const [selectedSeatsPerTravelerPerSegment, setSelectedSeatsPerTravelerPerSegment] = useState<{ [travelerIndex: number]: { [segmentId: string]: string } }>({});

  // NEW STATE: For segment-wise meals and baggage selection
  const [currentSegmentIdForMeals, setCurrentSegmentIdForMeals] = useState<string>('');
  const [currentSegmentIdForBaggage, setCurrentSegmentIdForBaggage] = useState<string>('');
  const [selectedMealsPerTravelerPerSegment, setSelectedMealsPerTravelerPerSegment] = useState<{ [travelerIndex: number]: { [segmentId: string]: { [mealId: string]: number } } }>({});
  const [selectedBaggagePerTravelerPerSegment, setSelectedBaggagePerTravelerPerSegment] = useState<{ [travelerIndex: number]: { [segmentId: string]: { [baggageId: string]: number } } }>({});

  const [timeLeft, setTimeLeft] = useState(10 * 60);

  // Add this useEffect at the top of your component, after your other useEffects
  useEffect(() => {
    const reviewData = sessionStorage.getItem('priceAvailabilityResponse');
    if (reviewData) {
      try {
        const parsedData = JSON.parse(reviewData);
        console.log('📋 REVIEW RESPONSE (from sessionStorage):', {
          bookingId: parsedData?.data?.bookingId,
          totalPrice: parsedData?.data?.totalPrice,
          flights: parsedData?.data?.flights?.map((f: any) => ({
            segmentId: f.segmentId,
            flightNumber: f.flightNumber,
            departure: f.departure,
            arrival: f.arrival,
            mealOptions: f.fareOptions?.[0]?.meals ? Object.keys(f.fareOptions[0].meals).length : 'No meals',
            baggageOptions: f.fareOptions?.[0]?.baggageOptions ? Object.keys(f.fareOptions[0].baggageOptions).length : 'No baggage'
          })),
          passengerSummary: parsedData?.data?.passengerSummary
        });
      } catch (error) {
        console.error('Error parsing review response:', error);
      }
    } else {
      console.log('📋 No review response found in sessionStorage');
    }
  }, []);

  useEffect(() => {
    const storedTravelerInfo = sessionStorage.getItem('travelerInfo');
    if (storedTravelerInfo) {
      try {
        const parsedInfo = JSON.parse(storedTravelerInfo);
        setTravelerInfo(parsedInfo);

        let totalTravelers = 0;
        if (parsedInfo.travelers) {
          const adults = parseInt(parsedInfo.travelers.adults) || 0;
          const children = parseInt(parsedInfo.travelers.children) || 0;
          totalTravelers = adults + children;
        } else if (parsedInfo.passengers) {
          totalTravelers = parsedInfo.passengers.filter((p: any) =>
            p.type === 'adult' || p.type === 'child'
          ).length;
        } else if (Array.isArray(parsedInfo)) {

          totalTravelers = parsedInfo.filter((p: any) =>
            p.age >= 2
          ).length;
        }

        if (totalTravelers === 0) {

          for (const key in parsedInfo) {
            if (Array.isArray(parsedInfo[key]) && parsedInfo[key].length > 0) {
              totalTravelers = parsedInfo[key].length;
              break;
            }
          }
        }

        // Default to 1 if we can't determine
        if (totalTravelers === 0) {
          totalTravelers = 1;
          console.warn('Could not determine traveler count, defaulting to 1');
        }

        setTravelerCount(totalTravelers);
        setMaxSelections(totalTravelers);

        console.log('Retrieved traveler info:', parsedInfo);
        console.log(`Total travelers needing seats: ${totalTravelers}`);
      } catch (error) {
        console.error('Error parsing traveler info:', error);
        // Default to 1 on error
        setTravelerCount(1);
        setMaxSelections(1);
      }
    } else {
      console.log('No traveler info found, defaulting to 1');
      setTravelerCount(1);
      setMaxSelections(1);
    }
  }, []);

  useEffect(() => {
    if (seatMapData) {
      console.log('Using seat map data from props:', seatMapData);
      processSeatMapData(seatMapData);
    } else {
      console.log('No seat map data in props, checking sessionStorage...');
      fetchSeatMap();
    }
  }, [seatMapData]);

  useEffect(() => {
    if (travelerCount > 0) {
      setSelectedMealsPerTraveler(Array(travelerCount).fill({}));
    }
  }, [travelerCount]);

  useEffect(() => {
    if (travelerCount > 0 && availableSegments.length > 0) {
      setSelectedMealsPerTravelerPerSegment(prev => {
        const updated = { ...prev };
        for (let i = 0; i < travelerCount; i++) {
          if (!updated[i]) {
            updated[i] = {};
          }
          // Initialize each segment for each traveler if not exists
          availableSegments.forEach(segmentId => {
            if (!updated[i][segmentId]) {
              updated[i][segmentId] = {};
            }
          });
        }
        return updated;
      });

      setSelectedBaggagePerTravelerPerSegment(prev => {
        const updated = { ...prev };
        for (let i = 0; i < travelerCount; i++) {
          if (!updated[i]) {
            updated[i] = {};
          }
          // Initialize each segment for each traveler if not exists
          availableSegments.forEach(segmentId => {
            if (!updated[i][segmentId]) {
              updated[i][segmentId] = {};
            }
          });
        }
        return updated;
      });
    }
  }, [availableSegments, travelerCount]);

  useEffect(() => {
    if (travelerCount > 0) {
      setSelectedMealsPerTraveler(Array(travelerCount).fill({}));
      setSelectedSeatsPerTraveler(Array(travelerCount).fill([]));

      // Initialize per traveler per segment seat selection
      const initialSeatsPerSegment: { [travelerIndex: number]: { [segmentId: string]: string } } = {};
      for (let i = 0; i < travelerCount; i++) {
        initialSeatsPerSegment[i] = {};
      }
      setSelectedSeatsPerTravelerPerSegment(initialSeatsPerSegment);
    }
  }, [travelerCount]);

  useEffect(() => {
    if (travelerCount > 0 && availableSegments.length > 0) {
      setSelectedSeatsPerTravelerPerSegment(prev => {
        const updated = { ...prev };
        for (let i = 0; i < travelerCount; i++) {
          if (!updated[i]) {
            updated[i] = {};
          }
          // Initialize each segment for each traveler if not exists
          availableSegments.forEach(segmentId => {
            if (!updated[i][segmentId]) {
              updated[i][segmentId] = '';
            }
          });
        }
        return updated;
      });
    }
  }, [availableSegments, travelerCount]);

  useEffect(() => {
    const seatsByTraveler: string[][] = [];
    for (let i = 0; i < travelerCount; i++) {
      const travelerSeats = selectedSeatsPerTravelerPerSegment[i] || {};
      seatsByTraveler[i] = Object.values(travelerSeats).filter(Boolean);
    }
    setSelectedSeatsPerTraveler(seatsByTraveler);

    // Also update overall selectedSeats for price calculations
    const allSeats = seatsByTraveler.flat();
    setSelectedSeats(allSeats);
  }, [selectedSeatsPerTravelerPerSegment, travelerCount]);

  // Update overall meals from per-segment per-traveler selections
  useEffect(() => {
    const overallMeals: { [key: string]: number } = {};
    Object.values(selectedMealsPerTravelerPerSegment).forEach(travelerSelections => {
      Object.values(travelerSelections).forEach(segmentSelections => {
        Object.entries(segmentSelections).forEach(([mealId, quantity]) => {
          overallMeals[mealId] = (overallMeals[mealId] || 0) + quantity;
        });
      });
    });
    setSelectedMeals(overallMeals);
  }, [selectedMealsPerTravelerPerSegment]);

  // Update overall baggage from per-segment per-traveler selections
  useEffect(() => {
    const overallBaggage: { [key: string]: number } = {};
    Object.values(selectedBaggagePerTravelerPerSegment).forEach(travelerSelections => {
      Object.values(travelerSelections).forEach(segmentSelections => {
        Object.entries(segmentSelections).forEach(([baggageId, quantity]) => {
          overallBaggage[baggageId] = (overallBaggage[baggageId] || 0) + quantity;
        });
      });
    });
    setSelectedBaggage(overallBaggage);
  }, [selectedBaggagePerTravelerPerSegment]);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    if (timeLeft === 0) {
      // Show the warning modal instead of redirecting immediately
      setShowTimerExpiredModal(true);
    }
  }, [timeLeft]);

  useEffect(() => {
    // Check if there are any available seats
    const hasAvailableSeats = seats.some(seat =>
      seat.status === 'available' || seat.status === 'free'
    );

    // If no seats available and we have seats loaded, show disclaimer
    if (seats.length > 0 && !hasAvailableSeats) {
      setShowSeatDisclaimer(true);
    } else {
      setShowSeatDisclaimer(false);
    }
  }, [seats]);

  // NEW: Update seat status in UI when selections change
  useEffect(() => {
    if (!currentSegmentId || !allSegmentsSeatMaps[currentSegmentId]) return;

    const segmentSeatMap = allSegmentsSeatMaps[currentSegmentId];

    const updatedSeats = segmentSeatMap.map(seat => {
      // Is this seat selected by any traveler for current segment?
      const isSelected = Object.values(selectedSeatsPerTravelerPerSegment).some(
        travelerSelection => travelerSelection?.[currentSegmentId] === seat.id
      );

      if (isSelected) {
        return { ...seat, status: 'selected' as const };
      }

      // Revert to original status
      return {
        ...seat,
        status: seat.price === 0 ? 'free' : 'available'
      };
    });

    setSeats(updatedSeats);
  }, [selectedSeatsPerTravelerPerSegment, currentSegmentId, allSegmentsSeatMaps]);

  // Add this function to handle redirect after modal confirmation
  const handleTimerExpiredRedirect = () => {
    // Clear all session storage data
    sessionStorage.removeItem('travelerInfo');
    sessionStorage.removeItem('seatMapResponse');
    sessionStorage.removeItem('priceAvailabilityResponse');
    sessionStorage.removeItem('seatSelection');

    setShowTimerExpiredModal(false);

    // Redirect to main page (adjust the path as needed)
    navigate('/');
  };

  const getSegmentIdForCurrentSeatMap = (): string => {
    return currentSegmentId || availableSegments[0] || 'SEG1';
  };

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Load pricing when class changes
  useEffect(() => {
    const loadPricing = async () => {
      try {
        const [meals, baggage] = await Promise.all([
          getMealPricing(selectedClass),
          getBaggagePricing(selectedClass),
        ]);

        // Check if meals are available (assuming empty array means not available)
        // You can adjust this condition based on your API response structure
        setIsMealAvailable(meals && meals.length > 0);
        setMealOptions(meals || []);

        // Check if baggage is available
        setIsBaggageAvailable(baggage && baggage.length > 0);
        setBaggageOptions(baggage || []);

        // Clear selections if not available
        if (!meals || meals.length === 0) {
          setSelectedMeals([]);
          setSelectedMealsPerTraveler([]);
          setSelectedMealsPerTravelerPerSegment({});
        }

        if (!baggage || baggage.length === 0) {
          setSelectedBaggage([]);
          setSelectedBaggagePerTraveler([]);
          setSelectedBaggagePerTravelerPerSegment({});
        }

      } catch (error) {
        console.error('Failed to load pricing:', error);
        // Handle error case - assume services are unavailable
        setIsMealAvailable(false);
        setIsBaggageAvailable(false);
        setMealOptions([]);
        setBaggageOptions([]);
      }
    };

    loadPricing();
    // Clear selections when class changes
    setSelectedMeals([]);
    setSelectedBaggage([]);
  }, [selectedClass]);

  useEffect(() => {
    if (seatMapData) {
      console.log('Using seat map data from props:', seatMapData);
      processSeatMapData(seatMapData);
    } else {
      console.log('No seat map data in props, checking sessionStorage...');
      const storedSeatMap = sessionStorage.getItem('seatMapResponse');
      if (storedSeatMap) {
        try {
          const parsedData = JSON.parse(storedSeatMap);
          if (parsedData.data && !parsedData.error) {
            console.log('Using seat map data from sessionStorage');
            processSeatMapData(parsedData.data);
          } else {
            console.log('No valid seat map data found');
          }
        } catch (error) {
          console.error('Error parsing stored seat map:', error);
        }
      }
    }
  }, [seatMapData]);

  // Add this useEffect to validate no duplicates in selectedSeatPrices
  useEffect(() => {
    const seatIds = selectedSeatPrices.map(s => s.seatId);
    const duplicates = seatIds.filter((id, index) => seatIds.indexOf(id) !== index);

    if (duplicates.length > 0) {
      console.error('DUPLICATE SEATS FOUND IN selectedSeatPrices:', duplicates);
      console.error('Current selectedSeatPrices:', selectedSeatPrices);

      // Fix duplicates by keeping only unique seats
      const uniqueSeats = selectedSeatPrices.filter((seat, index, self) =>
        index === self.findIndex(s => s.seatId === seat.seatId)
      );

      if (uniqueSeats.length !== selectedSeatPrices.length) {
        console.log('Fixing duplicates, new unique seats:', uniqueSeats);
        setSelectedSeatPrices(uniqueSeats);
      }
    }
  }, [selectedSeatPrices]);

  useEffect(() => {
    if (travelerCount > 0) {
      setSelectedBaggagePerTraveler(Array(travelerCount).fill({}));
    }
  }, [travelerCount]);


  useEffect(() => {

    const priceAvailabilityData = sessionStorage.getItem('priceAvailabilityResponse');

    if (priceAvailabilityData) {
      try {
        const parsedData = JSON.parse(priceAvailabilityData);
        console.log('Price Availability Response from sessionStorage:', parsedData);

        console.log('Price Availability - Success:', parsedData?.success);
        console.log('Price Availability - Message:', parsedData?.message);
        console.log('Price Availability - Data:', parsedData?.data);


        if (parsedData?.data) {
          console.log('Total Price:', parsedData.data.totalPrice);
          console.log('Currency:', parsedData.data.currency);
          console.log('Availability Status:', parsedData.data.availabilityStatus);
        }
      } catch (error) {
        console.error('Error parsing priceAvailabilityResponse:', error);
      }
    } else {
      console.log('No priceAvailabilityResponse found in sessionStorage');
    }
  }, []);



  const fetchSeatMap = async () => {
    try {
      // Check sessionStorage first
      const storedSeatMap = sessionStorage.getItem('seatMapResponse');
      if (storedSeatMap) {
        const parsedData = JSON.parse(storedSeatMap);
        if (parsedData?.data) {
          console.log('Using seat map data from sessionStorage');
          processSeatMapData(parsedData.data);
          return;
        }
      }

      // If no data in sessionStorage, you might want to fetch from API
      // This is where you would make your actual API call
      console.log('No seat map data found in sessionStorage');

    } catch (error) {
      console.error('Failed to load seat map:', error);
    }
  };

  const processSeatMapData = (apiResponse: any) => {
    try {
      console.log('Processing seat map data:', JSON.stringify(apiResponse, null, 2));

      console.log('🛄 BAGGAGE DATA CHECK:', {
        flights: apiResponse?.data?.flights?.map((flight: any) => ({
          segmentId: flight.segmentId,
          fareOptions: flight.fareOptions?.[0],
          baggageOptions: flight.fareOptions?.[0]?.baggageOptions,
          mealOptions: flight.fareOptions?.[0]?.meals
        }))
      });

      // Check if the response has the expected structure
      if (!apiResponse?.data?.flights || !Array.isArray(apiResponse.data.flights)) {
        console.error('Invalid seat map data structure:', apiResponse);
        return;
      }

      // Get price data to fetch flight routes
      const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
      const priceFlights = priceData?.data?.flights || [];

      // Create a map of segmentId to route info
      const segmentRouteMap: { [segmentId: string]: { from: string; to: string; flightNumber: string } } = {};

      // Build route map from price data
      priceFlights.forEach((flight: any) => {
        if (flight.segmentId) {
          segmentRouteMap[flight.segmentId] = {
            from: flight.departure?.airportCode || flight.departure || 'N/A',
            to: flight.arrival?.airportCode || flight.arrival || 'N/A',
            flightNumber: flight.flightNumber || 'N/A'
          };
        }
      });

      // SINGLE LINE CONSOLE FOR ROUTE INFORMATION
      console.log('📊 ROUTE INFO:', apiResponse.data.flights.map((f: any) => ({
        segmentId: f.segmentId,
        route: segmentRouteMap[f.segmentId] ? `${segmentRouteMap[f.segmentId].from} → ${segmentRouteMap[f.segmentId].to}` : 'Route not found',
        flightNumber: segmentRouteMap[f.segmentId]?.flightNumber || 'N/A'
      })));

      // Store seat maps for all segments
      const allSeatMaps: { [segmentId: string]: Seat[] } = {};
      let totalSeats = 0;

      // Process each flight/segment
      apiResponse.data.flights.forEach((flight: any, flightIndex: number) => {
        const segmentId = flight.segmentId || `segment_${flightIndex}`;

        if (!flight.seatMap?.rows) {
          console.warn(`No seat map data for segment ${segmentId}`);
          return;
        }

        const mappedSeats: Seat[] = [];

        // Column number to letter mapping
        const columnMap: { [key: number]: string } = {
          1: 'A',
          2: 'B',
          3: 'C',
          4: 'D',
          5: 'E',
          6: 'F'
        };

        flight.seatMap.rows.forEach((row: any) => {
          row.seats.forEach((apiSeat: any) => {
            // Use the seat number directly if available, otherwise construct from row and column
            const seatId = apiSeat.seatNo || `${apiSeat.row}${columnMap[apiSeat.column] || String.fromCharCode(64 + apiSeat.column)}`;

            let status: Seat['status'] = 'available';

            if (apiSeat.isBooked) {
              status = 'booked';
            } else if (!apiSeat.isAvailable) {
              status = 'blocked';
            } else if (apiSeat.price === 0) {
              status = 'free';
            } else {
              status = 'available';
            }

            mappedSeats.push({
              id: seatId,
              row: apiSeat.row,
              column: columnMap[apiSeat.column] || String.fromCharCode(64 + apiSeat.column),
              status,
              price: apiSeat.price,
              currency: apiSeat.currency || 'INR',
              features: apiSeat.features || [],
              isLegroom: apiSeat.isLegroom || false,
              isAisle: apiSeat.isAisle || false,
              isWindow: apiSeat.isWindow || false
            });
          });
        });

        // Sort seats by row and column for this segment
        const sortedSeats = mappedSeats.sort((a, b) => {
          if (a.row !== b.row) return a.row - b.row;
          return a.column.localeCompare(b.column);
        });

        allSeatMaps[segmentId] = sortedSeats;
        totalSeats += sortedSeats.length;

        console.log(`Segment ${segmentId}: ${sortedSeats.length} seats processed`);
      });

      // Store all seat maps in state
      setSeats(allSeatMaps[Object.keys(allSeatMaps)[0]] || []); // Default to first segment
      setAllSegmentsSeatMaps(allSeatMaps);
      setAvailableSegments(Object.keys(allSeatMaps));

      // If multiple segments, set current segment to first one
      if (Object.keys(allSeatMaps).length > 1) {
        setCurrentSegmentId(Object.keys(allSeatMaps)[0]);
        setCurrentSegmentIdForMeals(Object.keys(allSeatMaps)[0]);
        setCurrentSegmentIdForBaggage(Object.keys(allSeatMaps)[0]);
      }

      console.log('All seat maps processed:', allSeatMaps);
    } catch (error) {
      console.error('Failed to process seat map data:', error);
    }
  };


  const currentStep = 3; // Seat & Meal step

  const steps = [
    { id: 1, name: 'Flights' },
    { id: 2, name: 'Traveller Information' },
    { id: 3, name: 'Seat & Meal' },
    { id: 4, name: 'Payment method' },
    { id: 5, name: 'Booking Confirmed' },
  ];

  const handleSeatClick = (seat: Seat) => {
    const segmentId = getSegmentIdForCurrentSeatMap();   // ← Simple & reliable
    const travelerIndex = selectedTravelerForSeat;

    console.log(`Seat clicked: ${seat.id} | Segment: ${segmentId} | Traveler: ${travelerIndex + 1}`);

    if (seat.status === 'booked' || seat.status === 'blocked') {
      return;
    }

    // Check if this seat is already selected by ANY traveler for this segment
    const isAlreadySelectedByAnyone = Object.values(selectedSeatsPerTravelerPerSegment).some(
      travelerSeats => travelerSeats?.[segmentId] === seat.id
    );

    if (isAlreadySelectedByAnyone) {
      // Deselect it (find which traveler has it)
      const travelerWhoHasIt = Object.keys(selectedSeatsPerTravelerPerSegment).findIndex(
        idx => selectedSeatsPerTravelerPerSegment[Number(idx)]?.[segmentId] === seat.id
      );

      if (travelerWhoHasIt !== -1) {
        setSelectedSeatsPerTravelerPerSegment(prev => {
          const newState = { ...prev };
          if (newState[travelerWhoHasIt]) {
            const { [segmentId]: _, ...rest } = newState[travelerWhoHasIt];
            newState[travelerWhoHasIt] = rest;
          }
          return newState;
        });

        // Remove from pricing
        setSelectedSeatPrices(prev => prev.filter(s => s.seatId !== seat.id));
      }
      return;
    }

    // Check if current traveler already has a seat for this segment
    const currentTravelerHasSeat = !!selectedSeatsPerTravelerPerSegment[travelerIndex]?.[segmentId];

    if (currentTravelerHasSeat) {
      setShowSeatLimitWarning(true);
      setTimeout(() => setShowSeatLimitWarning(false), 2500);
      return;
    }

    // Select the seat for this traveler + this segment
    setSelectedSeatsPerTravelerPerSegment(prev => ({
      ...prev,
      [travelerIndex]: {
        ...(prev[travelerIndex] || {}),
        [segmentId]: seat.id
      }
    }));

    // Add to pricing with segment info
    setSelectedSeatPrices(prev => {
      if (prev.some(item => item.seatId === seat.id)) return prev;
      return [...prev, {
        seatId: seat.id,
        price: seat.price || 0,
        segmentId: segmentId,
        seatNumber: seat.id
      }];
    });

    setSelectedSeat(seat.id);
  };

  const getActualSegmentIdForSeat = (seat: Seat): string => {
    console.log(`🔍 Looking for segment ID for seat: ${seat.id}`);

    // Get seat map data from sessionStorage
    const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');

    // Check if we have flights data
    if (seatMapData?.data?.flights && Array.isArray(seatMapData.data.flights)) {
      console.log(`Found ${seatMapData.data.flights.length} flights`);

      // Loop through each flight/segment
      for (const flight of seatMapData.data.flights) {
        console.log(`Checking flight with segmentId: ${flight.segmentId}`);

        if (flight.segmentId && flight.seatMap?.rows && Array.isArray(flight.seatMap.rows)) {
          // Check each row for the seat
          for (const row of flight.seatMap.rows) {
            if (row.seats && Array.isArray(row.seats)) {
              const foundSeat = row.seats.find((s: any) => s.seatNo === seat.id);
              if (foundSeat) {
                console.log(`✅ Found seat ${seat.id} in segment ${flight.segmentId}`);
                return flight.segmentId;
              }
            }
          }
        }
      }
    }

    // If not found, get from price data
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
    if (priceData?.data?.flights?.[0]?.segmentId) {
      console.log(`⚠️ Using fallback segment ID from price data: ${priceData.data.flights[0].segmentId}`);
      return priceData.data.flights[0].segmentId;
    }

    console.warn(`❌ Could not find segment ID for seat ${seat.id}, using first flight segment`);
    // Return the first flight's segment ID as default
    return seatMapData?.data?.flights?.[0]?.segmentId || '166';
  };
  // Add this useEffect after your other useEffects (around line where you have other useEffects)
  useEffect(() => {
    if (selectedSeatPrices.length > 0) {
      console.log('=== CURRENT SEAT SELECTIONS ===');
      selectedSeatPrices.forEach((seat, index) => {
        console.log(`Seat ${index + 1}:`, {
          seatNumber: seat.seatId || seat.seatNumber,
          segmentId: seat.segmentId,
          price: seat.price
        });
      });
      console.log('Total seats selected:', selectedSeatPrices.length);
      console.log('================================');
    } else {
      console.log('No seats currently selected');
    }
  }, [selectedSeatPrices]);

  const getCurrentSegmentId = (): string => {
    // Try to get from priceAvailabilityResponse first
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');

    // Log all possible segment ID locations
    console.log('Looking for segment IDs in priceData:', {
      segments: priceData?.data?.segments?.map((s: any) => s.segmentId),
      flightSegments: priceData?.data?.flightSegments?.map((s: any) => s.segmentId),
      bookingId: priceData?.data?.bookingId
    });

    if (priceData?.data?.segments?.[0]?.segmentId) {
      return priceData.data.segments[0].segmentId;
    }
    if (priceData?.data?.flightSegments?.[0]?.segmentId) {
      return priceData.data.flightSegments[0].segmentId;
    }

    // Fallback to seatMapData
    const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');

    console.log('Looking for segment IDs in seatMapData:', {
      flights: seatMapData?.data?.flights?.map((f: any) => f.segmentId)
    });

    if (seatMapData?.data?.flights?.[0]?.segmentId) {
      return seatMapData.data.flights[0].segmentId;
    }

    // If we have multiple segments but couldn't determine which one,
    // log a warning and return the first one we find
    const allSegments = [
      ...(priceData?.data?.segments?.map((s: any) => s.segmentId) || []),
      ...(priceData?.data?.flightSegments?.map((s: any) => s.segmentId) || []),
      ...(seatMapData?.data?.flights?.map((f: any) => f.segmentId) || [])
    ].filter(Boolean);

    if (allSegments.length > 0) {
      console.warn('Multiple segments found, using first one:', allSegments[0]);
      return allSegments[0];
    }

    return 'SEG1'; // Default fallback
  };

  // Add this helper function (you can call it from console for debugging)
  const logSelectedSeats = () => {
    console.log('=== ALL SELECTED SEATS ===');
    if (selectedSeatPrices.length === 0) {
      console.log('No seats selected');
    } else {
      selectedSeatPrices.forEach((seat, index) => {
        console.log(`Seat ${index + 1}:`, {
          seatNumber: seat.seatId || seat.seatNumber,
          segmentId: seat.segmentId,
          price: seat.price
        });
      });
      console.log(`Total: ${selectedSeatPrices.length} seat(s)`);
    }
    console.log('==========================');
  };

  // Updated meal toggle function for segment-wise selection
  const updateMealCount = (
    mealId: string,
    increment: boolean,
    segmentId: string,
    travelerIndex: number
  ) => {
    setSelectedMealsPerTravelerPerSegment((prev) => {
      const newSelections = JSON.parse(JSON.stringify(prev)); // Deep clone to avoid mutation issues

      // Ensure structure exists
      if (!newSelections[travelerIndex]) newSelections[travelerIndex] = {};
      if (!newSelections[travelerIndex][segmentId]) {
        newSelections[travelerIndex][segmentId] = {};
      }

      const currentCount = newSelections[travelerIndex][segmentId][mealId] || 0;

      if (increment) {
        newSelections[travelerIndex][segmentId][mealId] = currentCount + 1;
      } else {
        if (currentCount <= 1) {
          delete newSelections[travelerIndex][segmentId][mealId];
          if (Object.keys(newSelections[travelerIndex][segmentId]).length === 0) {
            delete newSelections[travelerIndex][segmentId];
          }
        } else {
          newSelections[travelerIndex][segmentId][mealId] = currentCount - 1;
        }
      }

      return newSelections;
    });
  };

  // Updated baggage toggle function for segment-wise selection with Tripjack API logic
  const updateBaggageCount = (baggageId: string, increment: boolean, segmentId: string, travelerIndex: number) => {
    setSelectedBaggagePerTravelerPerSegment(prev => {
      const newSelections = { ...prev };

      // Initialize traveler if not exists
      if (!newSelections[travelerIndex]) {
        newSelections[travelerIndex] = {};
      }

      // Initialize segment for traveler if not exists
      if (!newSelections[travelerIndex][segmentId]) {
        newSelections[travelerIndex][segmentId] = {};
      }

      const currentCount = newSelections[travelerIndex][segmentId][baggageId] || 0;

      if (increment) {
        // Check limit per traveler per segment (1 baggage per traveler per segment)
        const travelerTotal = Object.values(newSelections[travelerIndex][segmentId]).reduce((sum, count) => sum + count, 0);
        if (travelerTotal >= 1) {
          setShowBaggageLimitWarning(true);
          setTimeout(() => setShowBaggageLimitWarning(false), 3000);
          return prev;
        }
        newSelections[travelerIndex][segmentId][baggageId] = currentCount + 1;
      } else {
        // Decrement
        if (currentCount <= 1) {
          delete newSelections[travelerIndex][segmentId][baggageId];
          // Clean up empty objects
          if (Object.keys(newSelections[travelerIndex][segmentId]).length === 0) {
            delete newSelections[travelerIndex][segmentId];
          }
          if (Object.keys(newSelections[travelerIndex]).length === 0) {
            delete newSelections[travelerIndex];
          }
        } else {
          newSelections[travelerIndex][segmentId][baggageId] = currentCount - 1;
        }
      }

      return newSelections;
    });
  };

  // Calculate total function - updated to include segment-wise totals
  const calculateTotal = () => {
    const classPricing = getClassPricing();
    const baseFare =
      selectedClass === 'economy'
        ? classPricing.economy.baseFare
        : selectedClass === 'business'
          ? classPricing.business.baseFare
          : classPricing.first.baseFare;

    // Calculate meal costs with quantities
    let mealCost = 0;
    Object.entries(selectedMeals).forEach(([mealId, quantity]) => {
      const meal = mealOptions.find((m) => m.id === mealId);
      if (meal) {
        const price =
          selectedClass === 'economy'
            ? meal.economyPrice
            : selectedClass === 'business'
              ? meal.businessPrice
              : meal.firstClassPrice;
        mealCost += price * quantity;
      }
    });

    // Calculate baggage costs with quantities
    let baggageCost = 0;
    Object.entries(selectedBaggage).forEach(([bagId, quantity]) => {
      const bag = baggageOptions.find((b) => b.id === bagId);
      if (bag) {
        const price =
          selectedClass === 'economy'
            ? bag.economyPrice
            : selectedClass === 'business'
              ? bag.businessPrice
              : bag.firstClassPrice;
        baggageCost += price * quantity;
      }
    });

    const taxes = 0;
    const commission = 0;
    const commissionTax = 0;

    return (
      baseFare + mealCost + baggageCost + taxes + commission + commissionTax + additionalMarkup
    );
  };

  const getSeatColor = (status: Seat['status']) => {
    switch (status) {
      case 'selected':
        return 'bg-green-500 text-white border-2 border-green-600 ring-2 ring-green-300';
      case 'available':
        return 'bg-white border-2 border-gray-300 hover:border-orange-500 hover:bg-orange-50 cursor-pointer';
      case 'booked':
        return 'bg-blue-500 text-white cursor-not-allowed opacity-60';
      case 'blocked':
        return 'bg-gray-400 text-white cursor-not-allowed opacity-60';
      case 'free':
        return 'bg-teal-400 text-white border-2 border-teal-500 cursor-pointer hover:bg-teal-500';
      default:
        return 'bg-white border-2 border-gray-300';
    }
  };

  const handleContinue = async () => {
    if (activeSubTab === 'seat') {
      let missingSeats = false;
      const missingSegmentsByTraveler: { traveler: number, segments: string[] }[] = [];

      for (let travelerIndex = 0; travelerIndex < travelerCount; travelerIndex++) {
        const missingSegments: string[] = [];
        for (const segmentId of availableSegments) {
          const seatId = selectedSeatsPerTravelerPerSegment[travelerIndex]?.[segmentId];
          if (!seatId) {
            missingSeats = true;
            missingSegments.push(segmentId);
          }
        }
        if (missingSegments.length > 0) {
          missingSegmentsByTraveler.push({ traveler: travelerIndex + 1, segments: missingSegments });
        }
      }

      if (missingSeats) {
        let message = `Please select seats for all travelers on all flight segments.\n\n`;
        missingSegmentsByTraveler.forEach(({ traveler, segments }) => {
          message += `Traveler ${traveler}: Missing seats for segment(s) - ${segments.join(', ')}\n`;
        });
        alert(message);
        return;
      }
    }

    setIsProcessing(true);
    setBookingError(null);

    try {
      const travelerInfo = JSON.parse(sessionStorage.getItem('travelerInfo') || '{}');
      const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
      const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');

      const bookingId = seatMapData?.data?.bookingId || priceData?.data?.bookingId || '';

      const seatTotal = selectedSeatPrices.reduce((sum, item) => sum + (item.price || 0), 0);

      let mealTotal = 0;
      let totalMealItems = 0;
      Object.values(selectedMealsPerTravelerPerSegment).forEach((travelerSelections) => {
        Object.entries(travelerSelections || {}).forEach(([segmentId, segmentMeals]) => {
          Object.entries(segmentMeals || {}).forEach(([mealId, quantity]) => {
            if (quantity <= 0) return;
            totalMealItems += quantity;
            let pricePerItem = 0;

            const flights = priceData?.data?.flights || [];
            for (const flight of flights) {
              const fareOptions = flight?.fareOptions?.[0];
              if (!fareOptions?.meals) continue;
              const segmentMealsData = fareOptions.meals[segmentId] || [];
              const match = mealId.match(/meal_.*_(\d+)$/);
              if (match && match[1]) {
                const idx = parseInt(match[1]);
                if (segmentMealsData[idx]) {
                  pricePerItem = segmentMealsData[idx].amount || 0;
                  break;
                }
              }
            }
            mealTotal += pricePerItem * quantity;
          });
        });
      });

      let baggageTotal = 0;
      let totalBaggageItems = 0;
      Object.values(selectedBaggagePerTravelerPerSegment).forEach((travelerSelections) => {
        Object.entries(travelerSelections || {}).forEach(([segmentId, segmentBaggage]) => {
          Object.entries(segmentBaggage || {}).forEach(([baggageId, quantity]) => {
            if (quantity <= 0) return;
            totalBaggageItems += quantity;
            let pricePerItem = 0;

            const flights = priceData?.data?.flights || [];
            for (const flight of flights) {
              const fareOptions = flight?.fareOptions?.[0];
              if (!fareOptions?.baggageOptions) continue;
              const segmentBaggageData = fareOptions.baggageOptions[segmentId] || [];
              const match = baggageId.match(/baggage_.*_(\d+)$/);
              if (match && match[1]) {
                const idx = parseInt(match[1]);
                if (segmentBaggageData[idx]) {
                  pricePerItem = segmentBaggageData[idx].amount || 0;
                  break;
                }
              }
            }
            baggageTotal += pricePerItem * quantity;
          });
        });
      });

      const addonsTotal = seatTotal + mealTotal + baggageTotal;
      console.log("=== ADD-ONS TOTAL ===");
      console.log("Seat Total:", seatTotal);
      console.log("Meal Total:", mealTotal);
      console.log("Baggage Total:", baggageTotal);
      console.log("Total Add-ons:", addonsTotal);

      const baseTotalWithTaxes = priceData?.data?.totalPrice?.totalFare || 0;
      const roundedMarkup = Math.round((makedPrice || 0) * 100) / 100;
      const amountToCharge = Math.round((baseTotalWithTaxes + roundedMarkup + addonsTotal) * 100) / 100;

      console.log('=== AMOUNT FOR BOOKING API ===', {
        baseTotalWithTaxes: baseTotalWithTaxes,
        addonsTotal: addonsTotal,
        markup: roundedMarkup,
        amountToCharge: amountToCharge
      });

      const travelers = buildTravelersArray(
        travelerInfo,
        selectedSeatPrices,
        mealOptions,
        baggageOptions,
        travelerCount,
        selectedSeatsPerTravelerPerSegment,
        selectedMealsPerTravelerPerSegment,
        selectedBaggagePerTravelerPerSegment
      );

      const contactDetails = travelerInfo?.contactDetails || {};
      const deliveryPhone = contactDetails.mobileNumber
        ? (contactDetails.countryCode || '') + contactDetails.mobileNumber
        : (travelerInfo?.phone || '');

      const bookingPayload = {
        bookingId,
        totalAmount: amountToCharge,
        deliveryEmail: contactDetails.email || travelerInfo?.email || '',
        deliveryPhone,
        ...(travelerInfo?.emergencyContact && {
          emergencyContact: travelerInfo.emergencyContact
        }),
        ...(travelerInfo?.gst && Object.keys(travelerInfo.gst).length > 0 && {
          gst: travelerInfo.gst
        }),
        travellers: travelers
      };

      console.log('Booking Payload:', JSON.stringify(bookingPayload, null, 2));

      sessionStorage.setItem('seatSelection', JSON.stringify({
        seats: selectedSeats,
        meals: selectedMeals,
        baggage: selectedBaggage,
        class: selectedClass,
        seatPrices: selectedSeatPrices,
        totalAmount: amountToCharge,
        selectedSeatsPerTravelerPerSegment,
        selectedMealsPerTravelerPerSegment,
        selectedBaggagePerTravelerPerSegment
      }));

      const response = await createInstantBooking(bookingPayload);
      console.log('Create instant booking response:', response);
      sessionStorage.setItem('bookingResponse', JSON.stringify(response));

      try {
        const priceId = priceData?.data?.priceId || priceData?.data?.priceIds?.[0] || '';

        const bookingDetailsPayload = {
          bookingId,
          status: "CONFIRMED",
          paymentInfos: [{
            amount: amountToCharge,
            priceId: priceId
          }],
          markupPrice: roundedMarkup,
          travellerInfo: travelers.map((t: any) => {

            const traveller: any = {
              ti: t.title,
              fN: t.firstName,
              lN: t.lastName,
              pt: t.type?.toUpperCase(),
              dob: t.dateOfBirth,
              pNat: t.pnat || "IN",
              pNum: t.pnum || "",
              eD: t.ed || "",
              pid: t.pid || "",
              di: t.di || ""
            };

            if (t.ssrBaggageInfos && t.ssrBaggageInfos.length > 0) {
              traveller.ssrBaggageInfos = t.ssrBaggageInfos;
            }
            if (t.ssrMealInfos && t.ssrMealInfos.length > 0) {
              traveller.ssrMealInfos = t.ssrMealInfos;
            }
            if (t.ssrSeatInfos && t.ssrSeatInfos.length > 0) {
              traveller.ssrSeatInfos = t.ssrSeatInfos;
            }

            return traveller;
          }),
          deliveryInfo: {
            emails: [contactDetails.email || travelerInfo?.email || ""],
            contacts: [deliveryPhone]
          },
          contactInfo: {
            emails: [contactDetails.email || travelerInfo?.email || ""],
            contacts: [deliveryPhone],
            ecn: travelerInfo?.emergencyContact?.name || travelerInfo?.emergencyContactName || ""
          },
          ...(travelerInfo?.gst && {
            gstInfo: {
              gstNumber: travelerInfo.gst.number,
              registeredName: travelerInfo.gst.registeredName,
              email: travelerInfo.gst.email,
              mobile: travelerInfo.gst.phone,
              address: travelerInfo.gst.address
            }
          })
        };

        console.log('Booking Details Payload:', JSON.stringify(bookingDetailsPayload, null, 2));
        await getBookingDetails(bookingDetailsPayload);
        console.log('getBookingDetails successful');
      } catch (err) {
        console.warn("getBookingDetails failed, continuing anyway", err);
      }

      if (onContinue) {
        onContinue();
      } else {
        navigate('/booking-confirmation', {
          state: {
            bookingData: response,
            bookingId,
            totalAmount: amountToCharge,
            selectedSeats,
            selectedMeals,
            selectedBaggage,
            selectedSeatPrices,
            markupPrice: roundedMarkup,
            selectedSeatsPerTravelerPerSegment,
            selectedMealsPerTravelerPerSegment,
            selectedBaggagePerTravelerPerSegment
          }
        });
      }

    } catch (error: any) {
      console.error('Booking failed:', error);
      let errorMessage = 'Unable to complete your booking. Please try again.';
      if (error.message?.includes('network') || error.message?.includes('fetch')) {
        errorMessage = 'Network connection issue. Please check your internet and try again.';
      } else if (error.message?.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      setBookingError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper function to build travelers array with CORRECT SSR structure
  const buildTravelersArray = (
    travelerInfo: any,
    selectedSeatPrices: Array<{ seatId: string, price: number, segmentId?: string, seatNumber?: string }>,
    mealOptions: MealPricing[],
    baggageOptions: BaggagePricing[],
    travelerCount: number,
    selectedSeatsPerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: string } },
    selectedMealsPerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: { [mealId: string]: number } } },
    selectedBaggagePerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: { [baggageId: string]: number } } }
  ): any[] => {
    const travelers: any[] = [];

    const createTraveler = (baseData: any, travelerIndex: number) => {
      // Create separate arrays for each SSR type
      const ssrSeatInfos: Array<{ key: string; code: string }> = [];
      const ssrMealInfos: Array<{ key: string; code: string }> = [];
      const ssrBaggageInfos: Array<{ key: string; code: string }> = [];

      console.log(`Building traveler ${travelerIndex + 1}:`, {
        hasSeats: !!selectedSeatsPerTravelerPerSegment[travelerIndex],
        hasMeals: !!selectedMealsPerTravelerPerSegment[travelerIndex],
        hasBaggage: !!selectedBaggagePerTravelerPerSegment[travelerIndex]
      });

      // ==================== SEATS ====================
      if (selectedSeatsPerTravelerPerSegment[travelerIndex]) {
        const travelerSeats = selectedSeatsPerTravelerPerSegment[travelerIndex];
        Object.entries(travelerSeats).forEach(([segmentId, seatId]) => {
          if (seatId) {
            ssrSeatInfos.push({
              key: segmentId,
              code: seatId
            });
            console.log(`  - Seat: ${seatId} on segment ${segmentId}`);
          }
        });
      }

      // ==================== MEALS ====================
      if (selectedMealsPerTravelerPerSegment[travelerIndex]) {
        const travelerMealsBySegment = selectedMealsPerTravelerPerSegment[travelerIndex];
        Object.entries(travelerMealsBySegment).forEach(([segmentId, meals]) => {
          Object.entries(meals).forEach(([mealId, quantity]) => {
            if (quantity > 0) {
              let mealCode = mealId;

              // Find the actual meal code from mealOptions
              const flights = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}')?.data?.flights || [];
              for (const flight of flights) {
                const mealOptionsData = flight.fareOptions?.[0]?.meals;
                if (mealOptionsData && mealOptionsData[segmentId]) {
                  const match = mealId.match(/meal_.*_(\d+)$/);
                  if (match && match[1]) {
                    const idx = parseInt(match[1]);
                    if (mealOptionsData[segmentId][idx]) {
                      mealCode = mealOptionsData[segmentId][idx].code;
                      break;
                    }
                  }
                }
              }

              for (let i = 0; i < quantity; i++) {
                ssrMealInfos.push({
                  key: segmentId,
                  code: mealCode
                });
              }
              console.log(`  - Meal: ${mealCode} (x${quantity}) on segment ${segmentId}`);
            }
          });
        });
      }

      // ==================== BAGGAGE ====================
      if (selectedBaggagePerTravelerPerSegment[travelerIndex]) {
        const travelerBaggageBySegment = selectedBaggagePerTravelerPerSegment[travelerIndex];
        const segmentIds = Object.keys(travelerBaggageBySegment);
        const isConnectingFlight = segmentIds.length > 1;

        Object.entries(travelerBaggageBySegment).forEach(([segmentId, baggageItems], idx) => {
          // For connecting flights, only send baggage on the first segment
          if (isConnectingFlight && idx > 0) {
            console.log(`  - Skipping baggage on segment ${segmentId} (connecting flight)`);
            return;
          }

          Object.entries(baggageItems).forEach(([baggageId, quantity]) => {
            if (quantity > 0) {
              let bagCode = baggageId;

              // Find the actual baggage code from the baggageOptions
              const flights = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}')?.data?.flights || [];
              for (const flight of flights) {
                const baggageOptionsData = flight.fareOptions?.[0]?.baggageOptions;
                if (baggageOptionsData && baggageOptionsData[segmentId]) {
                  const match = baggageId.match(/baggage_.*_(\d+)$/);
                  if (match && match[1]) {
                    const idx = parseInt(match[1]);
                    if (baggageOptionsData[segmentId][idx]) {
                      bagCode = baggageOptionsData[segmentId][idx].code;
                      break;
                    }
                  }
                }
              }

              for (let i = 0; i < quantity; i++) {
                ssrBaggageInfos.push({
                  key: segmentId,
                  code: bagCode
                });
              }
              console.log(`  - Baggage: ${bagCode} (x${quantity}) on segment ${segmentId}`);
            }
          });
        });
      }

      // Build the traveler object - NO nested ssrSelections!
      const traveler = {
        type: baseData.type || 'adult',
        title: baseData.title || 'Mr',
        firstName: baseData.firstName || '',
        lastName: baseData.lastName || '',
        dateOfBirth: baseData.dateOfBirth || '',
        pnum: baseData.pnum || '',
        ed: baseData.ed || '',
        pnat: baseData.pnat || baseData.nationality || 'IN',
        pid: baseData.pid || '',
        di: baseData.di || ''
      };

      // Add SSR arrays only if they have items
      if (ssrSeatInfos.length > 0) {
        traveler['ssrSeatInfos'] = ssrSeatInfos;
      }
      if (ssrMealInfos.length > 0) {
        traveler['ssrMealInfos'] = ssrMealInfos;
      }
      if (ssrBaggageInfos.length > 0) {
        traveler['ssrBaggageInfos'] = ssrBaggageInfos;
      }

      return traveler;
    };

    // Build travelers from travelerInfo
    if (travelerInfo?.travelers && Array.isArray(travelerInfo.travelers)) {
      travelerInfo.travelers.forEach((t: any, index: number) => {
        travelers.push(createTraveler(t, index));
      });
    } else {
      const adults = parseInt(travelerInfo?.travelers?.adults) || 0;
      const children = parseInt(travelerInfo?.travelers?.children) || 0;
      let index = 0;

      for (let i = 0; i < adults; i++) {
        travelers.push(createTraveler({
          type: 'adult',
          title: travelerInfo[`adultsTitle${i + 1}`] || 'Mr',
          firstName: travelerInfo[`adultsFirstName${i + 1}`] || '',
          lastName: travelerInfo[`adultsLastName${i + 1}`] || '',
          dateOfBirth: travelerInfo[`adultsDob${i + 1}`] || '',
          pnum: travelerInfo[`adultsPnum${i + 1}`] || '',
          ed: travelerInfo[`adultsEd${i + 1}`] || '',
          pnat: travelerInfo[`adultsNationality${i + 1}`] || 'IN',
        }, index++));
      }

      for (let i = 0; i < children; i++) {
        travelers.push(createTraveler({
          type: 'child',
          title: travelerInfo[`childrenTitle${i + 1}`] || 'Master',
          firstName: travelerInfo[`childrenFirstName${i + 1}`] || '',
          lastName: travelerInfo[`childrenLastName${i + 1}`] || '',
          dateOfBirth: travelerInfo[`childrenDob${i + 1}`] || '',
          pnum: travelerInfo[`childrenPnum${i + 1}`] || '',
          ed: travelerInfo[`childrenEd${i + 1}`] || '',
          pnat: travelerInfo[`childrenNationality${i + 1}`] || 'IN',
        }, index++));
      }
    }

    console.log('Built travelers:', JSON.stringify(travelers, null, 2));
    return travelers;
  };

  const getFlightInfoBySegmentId = (segmentId: string): { flightNumber: string; departure: string; arrival: string } | null => {
    try {
      const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
      const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');

      // Try to find in price data
      const flightInPrice = priceData?.data?.flights?.find((f: any) => f.segmentId === segmentId);
      if (flightInPrice) {
        return {
          flightNumber: flightInPrice.flightNumber || 'N/A',
          departure: flightInPrice.departure?.airportCode || flightInPrice.departure || 'N/A',
          arrival: flightInPrice.arrival?.airportCode || flightInPrice.arrival || 'N/A'
        };
      }

      // Try to find in seat map data
      const flightInSeatMap = seatMapData?.data?.flights?.find((f: any) => f.segmentId === segmentId);
      if (flightInSeatMap) {
        return {
          flightNumber: flightInSeatMap.flightNumber || 'N/A',
          departure: flightInSeatMap.departure?.airportCode || flightInSeatMap.departure || 'N/A',
          arrival: flightInSeatMap.arrival?.airportCode || flightInSeatMap.arrival || 'N/A'
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting flight info:', error);
      return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-blue-600">Klar</h1>
              <nav className="flex gap-6">
                <button
                  onClick={() => setActiveMainTab('flights')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'flights'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  <Plane className="w-4 h-4" />
                  <span className="text-sm font-medium">Flights</span>
                </button>
                <button
                  onClick={() => setActiveMainTab('hotels')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'hotels'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  <Hotel className="w-4 h-4" />
                  <span className="text-sm font-medium">Hotels</span>
                </button>
                <button
                  onClick={() => setActiveMainTab('visa')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'visa'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">Visa</span>
                </button>
                <button
                  onClick={() => setActiveMainTab('insurance')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'insurance'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Insurance</span>
                </button>
              </nav>
            </div>
            <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step.id < currentStep
                      ? 'bg-orange-500 text-white'
                      : step.id === currentStep
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                      }`}
                  >
                    {step.id < currentStep ? '✓' : step.id}
                  </div>
                  <span
                    className={`text-xs mt-2 text-center ${step.id === currentStep ? 'text-gray-900 font-semibold' : 'text-gray-600'
                      }`}
                  >
                    {step.name}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${step.id < currentStep ? 'bg-orange-500' : 'bg-gray-200'
                      }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-6">
          {/* Left Side - Selection Area */}
          <div className="flex-1">
            {/* Back Button */}
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                <span className="font-medium">Back to Traveller Info</span>
              </button>
            )}

            {/* Sub Tabs */}
            <div className="flex items-center gap-6 mb-6">
              <button
                onClick={() => setActiveSubTab('seat')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeSubTab === 'seat'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600'
                  }`}
              >
                <SeatIcon className="w-5 h-5" />
                Seat
              </button>
              <button
                onClick={() => setActiveSubTab('baggage')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeSubTab === 'baggage'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600'
                  }`}
              >
                <Package className="w-5 h-5" />
                Baggage
              </button>
              <button
                onClick={() => setActiveSubTab('meal')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeSubTab === 'meal'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600'
                  }`}
              >
                <Utensils className="w-5 h-5" />
                Meal
              </button>

              <button className="ml-auto text-blue-600 hover:text-blue-700 text-sm font-medium">
                Skip to Payment &gt;
              </button>
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Seat Tab */}
              {activeSubTab === 'seat' && (
                <SeatSelectionComponent
                  travelerCount={travelerCount}
                  availableSegments={availableSegments}
                  currentSegmentId={currentSegmentId}
                  setCurrentSegmentId={setCurrentSegmentId}
                  seats={seats}
                  setSeats={setSeats}
                  allSegmentsSeatMaps={allSegmentsSeatMaps}
                  selectedSeatsPerTravelerPerSegment={selectedSeatsPerTravelerPerSegment}
                  setSelectedSeatsPerTravelerPerSegment={setSelectedSeatsPerTravelerPerSegment}
                  selectedTravelerForSeat={selectedTravelerForSeat}
                  setSelectedTravelerForSeat={setSelectedTravelerForSeat}
                  showSeatLimitWarning={showSeatLimitWarning}
                  setShowSeatLimitWarning={setShowSeatLimitWarning}
                  showSeatDisclaimer={showSeatDisclaimer}
                  selectedSeatPrices={selectedSeatPrices}
                  setSelectedSeatPrices={setSelectedSeatPrices}
                  flightDetails={flightDetails}
                  setFlightDetails={setFlightDetails}
                  getFlightInfoBySegmentId={getFlightInfoBySegmentId}
                />
              )}

              {/* Baggage Tab */}
              {activeSubTab === 'baggage' && (
                <BaggageSelectionComponent
                  travelerCount={travelerCount}
                  availableSegments={availableSegments}
                  currentSegmentIdForBaggage={currentSegmentIdForBaggage}
                  setCurrentSegmentIdForBaggage={setCurrentSegmentIdForBaggage}
                  selectedTravelerForBaggage={selectedTravelerForBaggage}
                  setSelectedTravelerForBaggage={setSelectedTravelerForBaggage}
                  selectedBaggagePerTravelerPerSegment={selectedBaggagePerTravelerPerSegment}
                  setSelectedBaggagePerTravelerPerSegment={setSelectedBaggagePerTravelerPerSegment}
                  showBaggageLimitWarning={showBaggageLimitWarning}
                  setShowBaggageLimitWarning={setShowBaggageLimitWarning}
                  getFlightInfoBySegmentId={getFlightInfoBySegmentId}
                />
              )}

              {/* Meal Tab */}
              {activeSubTab === 'meal' && (
                <MealSelectionComponent
                  travelerCount={travelerCount}
                  availableSegments={availableSegments}
                  currentSegmentIdForMeals={currentSegmentIdForMeals}
                  setCurrentSegmentIdForMeals={setCurrentSegmentIdForMeals}
                  selectedTravelerForBaggage={selectedTravelerForBaggage}
                  setSelectedTravelerForBaggage={setSelectedTravelerForBaggage}
                  selectedMealsPerTravelerPerSegment={selectedMealsPerTravelerPerSegment}
                  setSelectedMealsPerTravelerPerSegment={setSelectedMealsPerTravelerPerSegment}
                  selectedMeals={selectedMeals}
                  getFlightInfoBySegmentId={getFlightInfoBySegmentId}
                />
              )}
            </div>
          </div>

          {/* Right Side - Summary and Legend */}
          <div className="w-96">
            {/* Selected Seat Display */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-900 mb-2">
                  {selectedSeats.length > 0 ? `${selectedSeats.length} seat(s)` : '—'}
                </div>
                <div className="text-sm text-gray-600">
                  Total Seats Selected
                </div>
                {selectedSeats.length > 0 && availableSegments.length > 1 && (
                  <div className="mt-2 text-xs text-gray-500">
                    Across {availableSegments.length} segment(s)
                  </div>
                )}
              </div>

              {/* Show breakdown by segment */}
              {selectedSeats.length > 0 && availableSegments.length > 1 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="text-xs font-semibold text-gray-700 mb-2">Seats by Segment:</div>
                  <div className="space-y-2">
                    {availableSegments.map(segmentId => {
                      const seatsInSegment: string[] = [];
                      for (let i = 0; i < travelerCount; i++) {
                        const seat = selectedSeatsPerTravelerPerSegment[i]?.[segmentId];
                        if (seat) seatsInSegment.push(seat);
                      }
                      const flightInfo = getFlightInfoBySegmentId(segmentId);
                      return (
                        <div key={segmentId} className="text-xs">
                          <div className="font-medium text-gray-600">
                            {flightInfo?.flightNumber || segmentId.slice(0, 8)}:
                          </div>
                          <div className="text-gray-500 ml-2">
                            {seatsInSegment.length > 0
                              ? seatsInSegment.map((seat, idx) => `T${idx + 1}: ${seat}`).join(', ')
                              : 'No seats selected'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            {/* Seat Type Legend */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <SeatIcon className="w-5 h-5 text-gray-700" />
                <h3 className="font-semibold text-gray-900">Seat Type</h3>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-green-500 rounded border-2 border-green-600 ring-2 ring-green-300"></div>
                  <span className="text-sm text-gray-700">Selected</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-white border-2 border-gray-300 rounded"></div>
                  <span className="text-sm text-gray-700">Available</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-blue-500 rounded opacity-60"></div>
                  <span className="text-sm text-gray-700">Booked</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-gray-400 rounded opacity-60"></div>
                  <span className="text-sm text-gray-700">Blocked</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-teal-400 rounded border-2 border-teal-500"></div>
                  <span className="text-sm text-gray-700">Free (₹0)</span>
                </div>
              </div>

              {/* Additional Features Legend */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Features</h4>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <svg className="w-4 h-4 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                    </div>
                    <span className="text-xs text-gray-600">Legroom</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h2l.5-1.5L7 12l2.5-2.5L11 12l2-3 3 3 2-1.5L20 12" />
                        <rect x="2" y="15" width="20" height="3" rx="1" stroke="currentColor" />
                      </svg>
                    </div>
                    <span className="text-xs text-gray-600">Window</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <svg className="w-4 h-4 text-yellow-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h8M4 8h16M4 16h16" />
                      </svg>
                    </div>
                    <span className="text-xs text-gray-600">Aisle</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Information */}
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                <span className="text-sm text-gray-600">Time Left:</span>
                <span className={`text-sm font-semibold ${timeLeft < 120 ? 'text-red-600' : 'text-orange-600'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Price Information</h3>

              {(() => {
                const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
                const pricing = priceData?.data;

                if (!pricing) {
                  return <div className="text-gray-500">Loading pricing...</div>;
                }

                // ========== USE THE SAME CALCULATION AS handleContinue ==========
                // Get totalFare which already includes ALL taxes (TF from Tripjack API)
                const totalFareWithTaxes = pricing.totalPrice?.totalFare || 0;

                // Calculate add-ons
                const seatTotal = selectedSeatPrices.reduce((sum, item) => sum + (item.price || 0), 0);

                let mealTotal = 0;
                let totalMealItems = 0;
                Object.values(selectedMealsPerTravelerPerSegment).forEach((travelerSelections) => {
                  Object.entries(travelerSelections || {}).forEach(([segmentId, segmentMeals]) => {
                    Object.entries(segmentMeals || {}).forEach(([mealId, quantity]) => {
                      if (quantity <= 0) return;
                      totalMealItems += quantity;
                      let pricePerItem = 0;
                      const flights = priceData?.data?.flights || [];
                      for (const flight of flights) {
                        const fareOptions = flight?.fareOptions?.[0];
                        if (!fareOptions?.meals) continue;
                        const segmentMealsData = fareOptions.meals[segmentId] || [];
                        const match = mealId.match(/meal_.*_(\d+)$/);
                        if (match && match[1]) {
                          const idx = parseInt(match[1]);
                          if (segmentMealsData[idx]) {
                            pricePerItem = segmentMealsData[idx].amount || 0;
                            break;
                          }
                        }
                      }
                      mealTotal += pricePerItem * quantity;
                    });
                  });
                });

                let baggageTotal = 0;
                let totalBaggageItems = 0;
                Object.values(selectedBaggagePerTravelerPerSegment).forEach((travelerSelections) => {
                  Object.entries(travelerSelections || {}).forEach(([segmentId, segmentBaggage]) => {
                    Object.entries(segmentBaggage || {}).forEach(([baggageId, quantity]) => {
                      if (quantity <= 0) return;
                      totalBaggageItems += quantity;
                      let pricePerItem = 0;
                      const flights = priceData?.data?.flights || [];
                      for (const flight of flights) {
                        const fareOptions = flight?.fareOptions?.[0];
                        if (!fareOptions?.baggageOptions) continue;
                        const segmentBaggageData = fareOptions.baggageOptions[segmentId] || [];
                        const match = baggageId.match(/baggage_.*_(\d+)$/);
                        if (match && match[1]) {
                          const idx = parseInt(match[1]);
                          if (segmentBaggageData[idx]) {
                            pricePerItem = segmentBaggageData[idx].amount || 0;
                            break;
                          }
                        }
                      }
                      baggageTotal += pricePerItem * quantity;
                    });
                  });
                });

                const addonsTotal = seatTotal + mealTotal + baggageTotal;

                // CORRECT: Same as handleContinue - totalFareWithTaxes already includes taxes
                const grandTotal = totalFareWithTaxes + addonsTotal;

                // For informational display only - show what's included
                const breakdown = pricing.totalPrice?.breakdown || {};
                const serviceTax = breakdown.serviceTax || 0;
                const otherTax = breakdown.otherTax || 0;

                return (
                  <>
                    <div className="space-y-3 mb-4">
                      {/* Show Total Fare (includes taxes) */}
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Fare (includes all taxes)</span>
                        <span className="text-gray-900 font-medium">{pricing.currency || 'INR'} {totalFareWithTaxes.toFixed(2)}</span>
                      </div>

                      {/* Tax breakdown (informational only) */}
                      {(serviceTax > 0 || otherTax > 0) && (
                        <div className="pl-3 space-y-0.5 text-xs text-gray-400 border-l-2 border-gray-200">
                          <div className="flex justify-between">
                            <span>Includes Service Tax</span>
                            <span>{pricing.currency || 'INR'} {serviceTax.toFixed(2)}</span>
                          </div>
                          {otherTax > 0 && (
                            <div className="flex justify-between">
                              <span>Includes Other Tax</span>
                              <span>{pricing.currency || 'INR'} {otherTax.toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Add-ons Total */}
                      <div className="flex justify-between text-sm pt-2">
                        <span className="text-gray-600">Add-ons (Seat + Meal + Baggage)</span>
                        <span className="text-gray-900">{pricing.currency || 'INR'} {addonsTotal.toFixed(2)}</span>
                      </div>

                      {/* Detailed Breakdown of Add-ons */}
                      {(selectedSeats.length > 0 || totalMealItems > 0 || totalBaggageItems > 0) && (
                        <div className="pl-4 space-y-1 text-xs text-gray-500 border-l border-gray-200">
                          {selectedSeats.length > 0 && (
                            <div className="flex justify-between">
                              <span>Seats ({selectedSeats.length})</span>
                              <span>{pricing.currency || 'INR'} {seatTotal.toFixed(2)}</span>
                            </div>
                          )}
                          {totalMealItems > 0 && (
                            <div className="flex justify-between">
                              <span>Meals ({totalMealItems})</span>
                              <span>{pricing.currency || 'INR'} {mealTotal.toFixed(2)}</span>
                            </div>
                          )}
                          {totalBaggageItems > 0 && (
                            <div className="flex justify-between">
                              <span>Baggage ({totalBaggageItems})</span>
                              <span>{pricing.currency || 'INR'} {baggageTotal.toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Insurance */}
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Insurance</span>
                        <span className="text-gray-900">{pricing.currency || 'INR'} 0.00</span>
                      </div>

                      {/* Markup Price */}
                      <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-200">
                        <span className="text-gray-600 font-medium">Markup Price</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="0.00"
                          value={makedPrice || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                              setMakedPrice(value === '' ? 0 : parseFloat(value));
                            }
                          }}
                          className="w-32 px-3 py-1.5 text-right border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-lg font-bold text-gray-900">Total Amount</span>
                        <span className="text-2xl font-bold text-blue-600">
                          {pricing.currency || 'INR'} {grandTotal.toFixed(2)}
                        </span>
                      </div>

                      {bookingError && (
                        <div className="mb-4">
                          {typeof bookingError === 'string' ? (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                              <p className="text-sm text-red-600 flex items-center gap-2">
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {bookingError}
                              </p>
                            </div>
                          ) : bookingError}
                        </div>
                      )}

                      <button
                        onClick={handleContinue}
                        disabled={isProcessing}
                        className={`w-full py-4 rounded-lg font-semibold text-lg transition-colors ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-900 hover:bg-blue-800 text-white'}`}
                      >
                        {isProcessing ? (
                          <div className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Processing...</span>
                          </div>
                        ) : 'Continue'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
      {showTimerExpiredModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
            <div className="text-center">
              {/* Warning Icon */}
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100 mb-4">
                <svg className="h-10 w-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Session Expired
              </h3>

              {/* Message */}
              <p className="text-gray-600 mb-6">
                Your booking session has expired due to inactivity.
                Please start your booking again to continue.
              </p>

              {/* OK Button */}
              <button
                onClick={handleTimerExpiredRedirect}
                className="w-full bg-blue-900 hover:bg-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                OK, Go to Homepage
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}