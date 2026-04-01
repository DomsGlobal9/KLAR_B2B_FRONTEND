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

  // NEW: Update seat status in UI when selections change or segment changes
  // NEW: Update seat status in UI when selections change
  useEffect(() => {
    if (currentSegmentId && allSegmentsSeatMaps[currentSegmentId]) {
      const segmentSeatMap = allSegmentsSeatMaps[currentSegmentId];

      // Mark seats that are already selected for the current segment
      const updatedSeatMap = segmentSeatMap.map(seat => {
        // Check if this seat is already selected by any traveler for this segment
        let isSelected = false;
        for (let i = 0; i < travelerCount; i++) {
          if (selectedSeatsPerTravelerPerSegment[i]?.[currentSegmentId] === seat.id) {
            isSelected = true;
            break;
          }
        }

        // If the seat is selected, update its status to 'selected'
        if (isSelected) {
          // Only update if it's not already selected
          if (seat.status !== 'selected') {
            console.log(`Marking seat ${seat.id} as selected for segment ${currentSegmentId}`);
            return { ...seat, status: 'selected' as Seat['status'] };
          }
        }
        // If the seat was selected but now is not, revert its status
        else if (seat.status === 'selected') {
          console.log(`Unmarking seat ${seat.id} for segment ${currentSegmentId}`);
          return { ...seat, status: seat.price === 0 ? 'free' as Seat['status'] : 'available' as Seat['status'] };
        }
        return seat;
      });

      setSeats(updatedSeatMap);
    }
  }, [selectedSeatsPerTravelerPerSegment, currentSegmentId, allSegmentsSeatMaps, travelerCount]);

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

  // Add this function to handle redirect after modal confirmation
  // const handleTimerExpiredRedirect = () => {
  //   // Clear all session storage data
  //   sessionStorage.removeItem('travelerInfo');
  //   sessionStorage.removeItem('seatMapResponse');
  //   sessionStorage.removeItem('priceAvailabilityResponse');
  //   sessionStorage.removeItem('seatSelection');

  //   setShowTimerExpiredModal(false);

  //   // Redirect to main page (adjust the path as needed)
  //   navigate('/');
  // };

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
        }

        if (!baggage || baggage.length === 0) {
          setSelectedBaggage([]);
          setSelectedBaggagePerTraveler([]);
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
      console.log('Processing seat map data:', apiResponse);

      // Check if the response has the expected structure
      if (!apiResponse?.data?.flights || !Array.isArray(apiResponse.data.flights)) {
        console.error('Invalid seat map data structure:', apiResponse);
        return;
      }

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
    const segmentId = getActualSegmentIdForSeat(seat);
    const currentTravelerIndex = selectedTravelerForSeat;

    console.log(`🪑 Seat clicked: ${seat.id}`);
    console.log(`📌 Segment ID for seat ${seat.id}: ${segmentId}`);
    console.log(`💰 Seat price: ${seat.price || 0}`);
    console.log(`📊 Seat status: ${seat.status}`);
    console.log(`👤 Traveler: ${currentTravelerIndex + 1}`);
    console.log(`📍 Current segment: ${currentSegmentId}`);

    if (seat.status === 'available' || seat.status === 'free' || seat.status === 'selected') {
      // Check if this seat is already selected by ANY traveler for this segment
      let isSelectedByAny = false;
      let selectedByTravelerIndex = -1;

      for (let i = 0; i < travelerCount; i++) {
        if (selectedSeatsPerTravelerPerSegment[i]?.[segmentId] === seat.id) {
          isSelectedByAny = true;
          selectedByTravelerIndex = i;
          break;
        }
      }

      if (isSelectedByAny) {
        // Deselect seat from the traveler who selected it
        if (selectedByTravelerIndex !== -1) {
          setSelectedSeatsPerTravelerPerSegment(prev => {
            const newSelections = { ...prev };
            if (newSelections[selectedByTravelerIndex]) {
              // Remove the seat for this segment
              const { [segmentId]: _, ...rest } = newSelections[selectedByTravelerIndex];
              newSelections[selectedByTravelerIndex] = rest;
            }
            return newSelections;
          });

          // Remove from selectedSeatPrices
          setSelectedSeatPrices(prev => prev.filter(item => item.seatId !== seat.id));

          // Update seat status in UI
          setSeats(prevSeats =>
            prevSeats.map(s => ({
              ...s,
              status: s.id === seat.id
                ? (s.price === 0 ? 'free' : 'available')
                : s.status
            }))
          );
        }
        return;
      }

      // Check if current traveler already has a seat for this segment
      const currentTravelerSeatForSegment = selectedSeatsPerTravelerPerSegment[currentTravelerIndex]?.[segmentId];

      if (currentTravelerSeatForSegment) {
        // Traveler already has a seat for this segment, show warning
        setShowSeatLimitWarning(true);
        setTimeout(() => setShowSeatLimitWarning(false), 3000);
        return;
      }

      // Select seat for current traveler for this segment
      setSelectedSeatsPerTravelerPerSegment(prev => {
        const newSelections = { ...prev };
        if (!newSelections[currentTravelerIndex]) {
          newSelections[currentTravelerIndex] = {};
        }
        newSelections[currentTravelerIndex] = {
          ...newSelections[currentTravelerIndex],
          [segmentId]: seat.id
        };
        return newSelections;
      });

      // Update seat status in UI
      setSeats(prevSeats =>
        prevSeats.map(s => {
          if (s.id === seat.id) {
            // If we're selecting the seat, mark it as selected
            return { ...s, status: 'selected' as Seat['status'] };
          }
          return s;
        })
      );

      // Add to selectedSeatPrices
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
    } else {
      console.log(`🚫 Cannot select seat ${seat.id} - Status: ${seat.status}`);
    }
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

  const toggleMeal = (mealId: string) => {
    setSelectedMeals((prev) =>
      prev.includes(mealId) ? prev.filter((id) => id !== mealId) : [...prev, mealId]
    );
  };

  const toggleBaggage = (baggageId: string) => {
    setSelectedBaggage((prev) =>
      prev.includes(baggageId) ? prev.filter((id) => id !== baggageId) : [...prev, baggageId]
    );
  };


  // Replace your existing updateMealCount function (around line 560-580) with:
  const updateMealCount = (mealId: string, increment: boolean) => {
    setSelectedMeals((prev) => {
      const currentCount = prev[mealId] || 0;

      if (increment) {
        // No limit on meals - can add as many as desired
        return { ...prev, [mealId]: currentCount + 1 };
      } else {
        // Decrement
        if (currentCount <= 1) {
          const newState = { ...prev };
          delete newState[mealId];
          return newState;
        }
        return { ...prev, [mealId]: currentCount - 1 };
      }
    });
  };


  // Replace your existing updateBaggageCount function (around line 590-610) with:
  const updateBaggageCount = (baggageId: string, increment: boolean) => {
    setSelectedBaggage((prev) => {
      const currentCount = prev[baggageId] || 0;
      const totalBaggageSelected = Object.values(prev).reduce((sum, count) => sum + count, 0);

      if (increment) {
        // Allow up to 2 baggage items per traveler
        const maxBaggagePerTraveler = 1;
        const maxTotalBaggage = travelerCount * maxBaggagePerTraveler;

        if (totalBaggageSelected >= maxTotalBaggage) {
          setShowBaggageLimitWarning(true);
          setTimeout(() => setShowBaggageLimitWarning(false), 3000);
          return prev;
        }
        return { ...prev, [baggageId]: currentCount + 1 };
      } else {
        // Decrement
        if (currentCount <= 1) {
          const newState = { ...prev };
          delete newState[baggageId];
          return newState;
        }
        return { ...prev, [baggageId]: currentCount - 1 };
      }
    });
  };



  // Replace the calculateTotal function (around line 650-700) with:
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

    const taxes = 1503;
    const commission = 210.67;
    const commissionTax = 4.21;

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
    // Validate that each traveler has selected a seat for every segment
    if (activeSubTab === 'seat') {
      let missingSeats = false;
      const missingSeatsByTraveler: number[] = [];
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
          missingSeatsByTraveler.push(travelerIndex + 1);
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
      const baseTotal = priceData?.data?.totalPrice?.totalFare || 0;

      const seatTotal = selectedSeatPrices.reduce((sum, item) => sum + item.price, 0);

      const mealTotal = Object.entries(selectedMeals).reduce((total, [mealId, quantity]) => {
        const meal = mealOptions.find((m) => m.id === mealId);
        if (meal) {
          const price = selectedClass === 'economy'
            ? meal.economyPrice
            : selectedClass === 'business'
              ? meal.businessPrice
              : meal.firstClassPrice;
          return total + (price * quantity);
        }
        return total;
      }, 0);

      const baggageTotal = Object.entries(selectedBaggage).reduce((total, [bagId, quantity]) => {
        const bag = baggageOptions.find((b) => b.id === bagId);
        if (bag) {
          const price = selectedClass === 'economy'
            ? bag.economyPrice
            : selectedClass === 'business'
              ? bag.businessPrice
              : bag.firstClassPrice;
          return total + (price * quantity);
        }
        return total;
      }, 0);

      // Calculate total WITHOUT markup for createInstantBooking
      const totalWithoutMarkup = baseTotal + seatTotal + mealTotal + baggageTotal;
      // Calculate total WITH markup for getBookingDetails
      const totalWithMarkup = totalWithoutMarkup + (makedPrice || 0);

      const contactDetails = travelerInfo?.contactDetails || {};
      const deliveryPhone = contactDetails.mobileNumber
        ? (contactDetails.countryCode || '') + contactDetails.mobileNumber
        : (travelerInfo?.phone || '');

      const segmentId = priceData?.data?.flights?.[0]?.segmentId ||
        seatMapData?.data?.flights?.[0]?.segmentId ||
        '759';

      console.log(`✅ Using main segment ID for meals & baggage: ${segmentId}`);

      const travelers = buildTravelersArray(
        travelerInfo,
        selectedSeats,
        selectedMeals,
        selectedBaggage,
        selectedMealsPerTraveler,
        selectedBaggagePerTraveler,
        selectedSeatPrices,
        segmentId,
        mealOptions,
        baggageOptions,
        selectedClass,
        travelerCount
      );

      // Create booking payload WITHOUT markup
      const bookingPayload = {
        bookingId,
        totalAmount: totalWithoutMarkup, // Send amount without markup
        deliveryEmail: contactDetails.email || travelerInfo?.email || '',
        deliveryPhone,
        ...(travelerInfo?.emergencyContact && {
          emergencyContact: {
            name: travelerInfo.emergencyContact.name,
            email: travelerInfo.emergencyContact.email,
            phone: travelerInfo.emergencyContact.phone
          }
        }),
        ...(travelerInfo?.gst && Object.keys(travelerInfo.gst).length > 0 && {
          gst: {
            number: travelerInfo.gst.number || '',
            registeredName: travelerInfo.gst.registeredName || '',
            email: travelerInfo.gst.email || '',
            phone: travelerInfo.gst.phone || '',
            address: travelerInfo.gst.address || ''
          }
        }),
        travellers: travelers
      };

      sessionStorage.setItem('seatSelection', JSON.stringify({
        seats: selectedSeats,
        meals: selectedMeals,
        baggage: selectedBaggage,
        class: selectedClass,
        seatPrices: selectedSeatPrices,
        segmentId,
        mealPerTraveler: selectedMealsPerTraveler,
        baggagePerTraveler: selectedBaggagePerTraveler,
        totalWithMarkup, // Store total with markup
        totalWithoutMarkup,
        selectedSeatsPerTravelerPerSegment // Store per-segment selections
      }));

      const response = await createInstantBooking(bookingPayload);
      console.log('✅ Create instant booking response:', response);

      sessionStorage.setItem('bookingResponse', JSON.stringify(response));

      // Try to call getBookingDetails, but don't fail if it doesn't work
      try {
        // Get the price ID from the original price data
        const priceId = priceData?.data?.priceId ||
          priceData?.data?.priceIds?.[0] ||
          '22-4584976397_2BLRCCUIX1871~5917061070133'; // Fallback from your logs

        // Prepare the booking details payload WITH markup
        const bookingDetailsPayload = {
          bookingId,
          status: "CONFIRMED",
          paymentInfos: [
            {
              amount: totalWithMarkup, // Send amount WITH markup
              priceId: priceId
            }
          ],
          // Include markup price in the payload if needed by the API
          markupPrice: makedPrice || 0, // Add markup price separately if required
          // Use the original travelerInfo to build the travellerInfo
          travellerInfo: travelers.map((t: any) => ({
            ti: t.title,
            fN: t.firstName,
            lN: t.lastName,
            pt: t.type?.toUpperCase(),
            dob: t.dateOfBirth,
            pNat: t.pnat || "IN",
            pNum: t.pnum || "",
            eD: t.ed || "",
            pid: t.pid || "",
            di: t.di || "",
            ssrBaggageInfos: t.ssrSelections?.baggage?.map((b: any) => ({
              key: b.segmentId,
              code: b.code
            })) || [],
            ssrMealInfos: t.ssrSelections?.meal?.map((m: any) => ({
              key: m.segmentId,
              code: m.code
            })) || [],
            ssrSeatInfos: t.ssrSelections?.seat?.map((s: any) => ({
              key: s.segmentId,
              code: s.code
            })) || []
          })),
          deliveryInfo: {
            emails: [contactDetails.email || travelerInfo?.email || ""],
            contacts: [deliveryPhone]
          },
          contactInfo: {
            emails: [contactDetails.email || travelerInfo?.email || ""],
            contacts: [deliveryPhone]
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

        console.log('📤 Calling getBookingDetails with payload:', bookingDetailsPayload);
        await getBookingDetails(bookingDetailsPayload);
        console.log('✅ Booking details API successful');

      } catch (err) {
        console.warn("Booking details API failed, continuing to confirmation page", err);
      }

      // Continue to next page regardless of booking details API success/failure
      if (onContinue) {
        onContinue();
      } else {
        navigate('/booking-confirmation', {
          state: {
            bookingData: response,
            bookingId,
            totalAmount: totalWithMarkup, // Send total with markup to confirmation page
            selectedSeats,
            selectedMeals,
            selectedBaggage,
            selectedSeatPrices,
            mealPerTraveler: selectedMealsPerTraveler,
            baggagePerTraveler: selectedBaggagePerTraveler,
            markupPrice: makedPrice, // Include markup price in state
            selectedSeatsPerTravelerPerSegment // Include per-segment selections in state
          }
        });
      }

    } catch (error: any) {
      console.error('❌ Booking failed:', error);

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

  // Helper function to build travelers array with structured SSR
  const buildTravelersArray = (
    travelerInfo: any,
    selectedSeats: string[],
    selectedMeals: { [key: string]: number },
    selectedBaggage: { [key: string]: number },
    selectedMealsPerTraveler: Array<{ [key: string]: number }>,
    selectedBaggagePerTraveler: Array<{ [key: string]: number }>,
    selectedSeatPrices: Array<{ seatId: string, price: number, segmentId?: string }>,
    segmentId: string,
    mealOptions: MealPricing[],
    baggageOptions: BaggagePricing[],
    selectedClass: string,
    travelerCount: number
  ): any[] => {

    console.log(`🎯 Building travelers with main segment ID: ${segmentId}`);

    const travelers: any[] = [];

    // Helper to create traveler object with CORRECT segment IDs
    const createTraveler = (baseData: any, index: number) => {
      const travelerSeat = selectedSeats[index] || '';

      // Initialize structured SSR selections
      const ssrSelections: {
        seat?: Array<{ segmentId: string; code: string }>;
        baggage?: Array<{ segmentId: string; code: string }>;
        meal?: Array<{ segmentId: string; code: string }>;
      } = {};

      // Add seat selection if exists - USE THE SEAT'S SPECIFIC SEGMENT ID
      if (travelerSeat) {
        // Find which segment this seat belongs to from selectedSeatPrices
        const seatInfo = selectedSeatPrices.find(s => s.seatId === travelerSeat);

        // IMPORTANT: Use the seat's specific segment ID if available
        const seatSegmentId = seatInfo?.segmentId || segmentId;

        console.log(`🎯 Traveler ${index + 1}: Assigning seat ${travelerSeat} to segment ${seatSegmentId}`);

        ssrSelections.seat = [{
          segmentId: seatSegmentId,
          code: travelerSeat
        }];
      }

      // Add meal selections for this traveler - USE THE CORRECT SEGMENT ID FROM REVIEW
      const travelerMeals = selectedMealsPerTraveler[index] || {};
      const mealEntries = Object.entries(travelerMeals);
      if (mealEntries.length > 0) {
        ssrSelections.meal = mealEntries.map(([mealId, quantity]) => {
          const meal = mealOptions.find(m => m.id === mealId);
          console.log(`🍽️ Traveler ${index + 1}: Adding meal with code: ${meal?.code || mealId} for segment: ${segmentId}`);
          return {
            segmentId: segmentId, // Use the actual segment ID from review (759), NOT hardcoded '712'
            code: meal?.code || mealId
          };
        });
      }

      // Add baggage selections for this traveler - USE THE CORRECT SEGMENT ID FROM REVIEW
      const travelerBaggage = selectedBaggagePerTraveler[index] || {};
      const baggageEntries = Object.entries(travelerBaggage);
      if (baggageEntries.length > 0) {
        ssrSelections.baggage = baggageEntries.map(([bagId, quantity]) => {
          const bag = baggageOptions.find(b => b.id === bagId);
          console.log(`🧳 Traveler ${index + 1}: Adding baggage with code: ${bag?.code || bagId} for segment: ${segmentId}`);
          return {
            segmentId: segmentId, // Use the actual segment ID from review (759), NOT hardcoded '712'
            code: bag?.code || bagId
          };
        });
      }

      return {
        type: baseData.type || 'adult',
        title: baseData.title || 'Mr',
        firstName: baseData.firstName || '',
        lastName: baseData.lastName || '',
        dateOfBirth: baseData.dateOfBirth || '',
        pnum: baseData.pnum || '',
        ed: baseData.ed || '',
        pnat: baseData.pnat || baseData.nationality || 'IN',
        pid: baseData.pid || '',
        di: baseData.di || '',
        ...(Object.keys(ssrSelections).length > 0 && { ssrSelections })
      };
    };

    // Case 1: travelers array exists
    if (travelerInfo?.travelers && Array.isArray(travelerInfo.travelers)) {
      travelerInfo.travelers.forEach((t: any, index: number) => {
        travelers.push(createTraveler(t, index));
      });
    }

    // Case 2: adults/children counts format
    else {
      const adults = parseInt(travelerInfo?.travelers?.adults) || 0;
      const children = parseInt(travelerInfo?.travelers?.children) || 0;
      let travelerIndex = 0;

      // Add adults
      for (let i = 1; i <= adults; i++) {
        travelers.push(createTraveler({
          type: 'adult',
          title: travelerInfo[`adultsTitle${i}`] || 'Mr',
          firstName: travelerInfo[`adultsFirstName${i}`] || '',
          lastName: travelerInfo[`adultsLastName${i}`] || '',
          dateOfBirth: travelerInfo[`adultsDob${i}`] || '',
          pnum: travelerInfo[`adultsPnum${i}`] || '',
          ed: travelerInfo[`adultsEd${i}`] || '',
          pnat: travelerInfo[`adultsNationality${i}`] || 'IN',
          pid: travelerInfo[`adultsPid${i}`] || '',
          di: travelerInfo[`adultsDi${i}`] || ''
        }, travelerIndex));
        travelerIndex++;
      }

      // Add children
      for (let i = 1; i <= children; i++) {
        travelers.push(createTraveler({
          type: 'child',
          title: travelerInfo[`childrenTitle${i}`] || 'Master',
          firstName: travelerInfo[`childrenFirstName${i}`] || '',
          lastName: travelerInfo[`childrenLastName${i}`] || '',
          dateOfBirth: travelerInfo[`childrenDob${i}`] || '',
          pnum: travelerInfo[`childrenPnum${i}`] || '',
          ed: travelerInfo[`childrenEd${i}`] || '',
          pnat: travelerInfo[`childrenNationality${i}`] || 'IN',
          pid: travelerInfo[`childrenPid${i}`] || '',
          di: travelerInfo[`childrenDi${i}`] || ''
        }, travelerIndex));
        travelerIndex++;
      }
    }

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

  // Helper function to get baggage code from baggage ID
  const getBaggageCode = (baggageId: string, baggageOptions: BaggagePricing[]): string => {
    const baggage = baggageOptions.find(b => b.id === baggageId);
    return baggage?.code || baggageId;
  };

  // Helper function to get meal code from meal ID
  const getMealCode = (mealId: string, mealOptions: MealPricing[]): string => {
    const meal = mealOptions.find(m => m.id === mealId);
    return meal?.code || mealId;
  };

  // Group seats by row for display
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.row]) {
      acc[seat.row] = [];
    }
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<number, Seat[]>);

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

      {/* {bookingError && (
        <div className="mb-4 p-3 rounded-lg">
          {typeof bookingError === 'string' ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600 flex items-center gap-2">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {bookingError}
              </p>
            </div>
          ) : (
            bookingError
          )}
        </div>
      )} */}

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

            {/* Class Selection */}
            {/* <div className="flex gap-3 mb-6">
              <button
                onClick={() => setSelectedClass('economy')}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${selectedClass === 'economy'
                  ? 'bg-blue-900 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
              >
                Economy Class
              </button>
              <button
                onClick={() => setSelectedClass('business')}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${selectedClass === 'business'
                  ? 'bg-blue-900 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
              >
                Business Class
              </button>
              <button
                onClick={() => setSelectedClass('first')}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${selectedClass === 'first'
                  ? 'bg-blue-900 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
              >
                First Class
              </button>
            </div> */}

            {/* Content Area */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Meal Tab */}
              {activeSubTab === 'meal' && (
                <div className="space-y-3">
                  {/* Check if meal is available */}
                  {!isMealAvailable ? (
                    <div className="p-8 text-center">
                      <div className="mb-4">
                        <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                          <Utensils className="w-8 h-8 text-amber-600" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Meals Not Available for Pre-booking</h3>
                      <p className="text-gray-600 mb-4">
                        Meal pre-selection is not available for this flight.
                        You can purchase meals onboard or at the airport.
                      </p>
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 inline-block mx-auto">
                        <p className="text-sm text-amber-700 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Meal service may be available during the flight</span>
                        </p>
                      </div>
                    </div>
                  ) : mealOptions.length === 0 ? (
                    // Loading state
                    <div className="p-8 text-center">
                      <div className="animate-pulse">
                        <div className="mx-auto w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-32 mx-auto mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-48 mx-auto"></div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Meal selection summary */}
                      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                        <p className="text-sm text-blue-700 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium">Selected meals:</span>
                          <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold">
                            {Object.values(selectedMeals).reduce((sum, count) => sum + count, 0)}
                          </span>
                          <span>item(s)</span>
                        </p>
                      </div>

                      {/* Traveler Tabs - Only show for multiple travelers */}
                      {travelerCount > 1 && (
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                          {Array.from({ length: travelerCount }, (_, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedTravelerForBaggage(i)}
                              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForBaggage === i
                                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 transform scale-105'
                                : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md'
                                }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                                  {i + 1}
                                </span>
                                <span>Traveler {i + 1}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Meal selection per traveler summary */}
                      {travelerCount > 1 && (
                        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                          <p className="text-sm text-blue-700 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">Traveler {selectedTravelerForBaggage + 1}:</span>
                            <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold ml-2">
                              {Object.values(selectedMealsPerTraveler[selectedTravelerForBaggage] || {}).reduce((sum, count) => sum + count, 0)}
                            </span>
                            <span>item(s) selected</span>
                          </p>
                        </div>
                      )}

                      {/* Meal options */}
                      {mealOptions.map((meal) => {
                        // Get quantity for current traveler if multiple travelers, otherwise use the existing selectedMeals
                        const quantity = travelerCount > 1
                          ? (selectedMealsPerTraveler[selectedTravelerForBaggage]?.[meal.id] || 0)
                          : (selectedMeals[meal.id] || 0);

                        const pricePerItem = selectedClass === 'economy'
                          ? meal.economyPrice
                          : selectedClass === 'business'
                            ? meal.businessPrice
                            : meal.firstClassPrice;

                        const isSelected = quantity > 0;
                        const isFree = pricePerItem === 0;

                        const handleAddMeal = () => {
                          if (travelerCount > 1) {
                            // Handle per traveler meal selection
                            setSelectedMealsPerTraveler(prev => {
                              const newSelections = [...prev];
                              if (!newSelections[selectedTravelerForBaggage]) {
                                newSelections[selectedTravelerForBaggage] = {};
                              }

                              const currentCount = newSelections[selectedTravelerForBaggage][meal.id] || 0;
                              newSelections[selectedTravelerForBaggage] = {
                                ...newSelections[selectedTravelerForBaggage],
                                [meal.id]: currentCount + 1
                              };

                              // Update overall selectedMeals for backward compatibility
                              const overallMeals: { [key: string]: number } = {};
                              newSelections.forEach(travelerMeal => {
                                Object.entries(travelerMeal).forEach(([id, count]) => {
                                  overallMeals[id] = (overallMeals[id] || 0) + count;
                                });
                              });
                              setSelectedMeals(overallMeals);

                              return newSelections;
                            });
                          } else {
                            // Handle single traveler meal selection
                            setSelectedMeals(prev => ({
                              ...prev,
                              [meal.id]: (prev[meal.id] || 0) + 1
                            }));
                            // Also update per-traveler array for single traveler
                            setSelectedMealsPerTraveler([{
                              ...selectedMealsPerTraveler[0],
                              [meal.id]: (selectedMealsPerTraveler[0]?.[meal.id] || 0) + 1
                            }]);
                          }
                        };

                        const handleRemoveMeal = () => {
                          if (travelerCount > 1) {
                            // Handle per traveler meal removal
                            setSelectedMealsPerTraveler(prev => {
                              const newSelections = [...prev];
                              if (!newSelections[selectedTravelerForBaggage]) return prev;

                              const currentCount = newSelections[selectedTravelerForBaggage][meal.id] || 0;

                              if (currentCount <= 1) {
                                const { [meal.id]: _, ...rest } = newSelections[selectedTravelerForBaggage];
                                newSelections[selectedTravelerForBaggage] = rest;
                              } else {
                                newSelections[selectedTravelerForBaggage] = {
                                  ...newSelections[selectedTravelerForBaggage],
                                  [meal.id]: currentCount - 1
                                };
                              }

                              // Update overall selectedMeals
                              const overallMeals: { [key: string]: number } = {};
                              newSelections.forEach(travelerMeal => {
                                Object.entries(travelerMeal).forEach(([id, count]) => {
                                  overallMeals[id] = (overallMeals[id] || 0) + count;
                                });
                              });
                              setSelectedMeals(overallMeals);

                              return newSelections;
                            });
                          } else {
                            // Handle single traveler meal removal
                            setSelectedMeals(prev => {
                              const currentCount = prev[meal.id] || 0;
                              if (currentCount <= 1) {
                                const { [meal.id]: _, ...rest } = prev;
                                return rest;
                              }
                              return { ...prev, [meal.id]: currentCount - 1 };
                            });
                            // Also update per-traveler array for single traveler
                            setSelectedMealsPerTraveler(prev => {
                              const currentCount = prev[0]?.[meal.id] || 0;
                              if (currentCount <= 1) {
                                const { [meal.id]: _, ...rest } = prev[0] || {};
                                return [rest];
                              }
                              return [{
                                ...prev[0],
                                [meal.id]: currentCount - 1
                              }];
                            });
                          }
                        };

                        return (
                          <div
                            key={meal.id}
                            className={`group relative flex items-center justify-between p-5 border-2 rounded-xl transition-all duration-300 hover:shadow-lg ${isSelected
                              ? isFree
                                ? 'border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md'
                                : 'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md'
                              : isFree
                                ? 'border-gray-200 hover:border-green-200 hover:bg-green-50/30'
                                : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'
                              }`}
                          >
                            {/* Decorative element */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all duration-300 ${isSelected
                              ? isFree
                                ? 'bg-gradient-to-b from-green-500 to-emerald-500'
                                : 'bg-gradient-to-b from-orange-500 to-amber-500'
                              : 'bg-transparent'
                              }`}></div>

                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${isSelected
                                ? isFree
                                  ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md'
                                  : 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md'
                                : isFree
                                  ? 'bg-green-100 text-green-600 group-hover:scale-110 group-hover:bg-green-200'
                                  : 'bg-orange-100 text-orange-600 group-hover:scale-110 group-hover:bg-orange-200'
                                }`}>
                                <Utensils className="w-7 h-7" />
                              </div>
                              <div>
                                <div className="font-bold text-gray-900 text-lg">{meal.name}</div>
                                <div className="text-sm text-gray-600 flex items-center gap-2">
                                  <span className={`font-medium ${isFree ? 'text-green-600' : ''}`}>
                                    {isFree ? 'Free' : `INR ${pricePerItem.toFixed(2)}`}
                                  </span>
                                  {!isFree && (
                                    <>
                                      <span className="text-gray-400">•</span>
                                      <span className="text-gray-500">per item</span>
                                    </>
                                  )}
                                  {selectedClass !== 'economy' && isFree && (
                                    <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                      Included
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {isSelected && (
                                <>
                                  <div className={`flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border ${isFree ? 'border-green-200' : 'border-gray-200'}`}>
                                    <Utensils className={`w-4 h-4 ${isFree ? 'text-green-500' : 'text-orange-500'}`} />
                                    <span className="text-sm font-bold text-gray-700 mx-1">{quantity}</span>
                                    <span className="text-xs text-gray-500">selected</span>
                                  </div>
                                  <button
                                    onClick={handleRemoveMeal}
                                    className="relative w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 active:scale-95 group"
                                    title="Remove"
                                  >
                                    <span className="text-xl font-light">×</span>
                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping opacity-75"></span>
                                  </button>
                                </>
                              )}
                              <button
                                onClick={handleAddMeal}
                                className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-lg hover:shadow-xl ${isFree
                                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600'
                                  : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600'
                                  }`}
                                title="Add"
                              >
                                <span className="relative z-10">+</span>
                                {!isSelected && (
                                  <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping ${isFree ? 'bg-green-300' : 'bg-emerald-300'
                                    }`}></span>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {/* Summary for multiple travelers */}
                      {travelerCount > 1 && (
                        <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl">
                          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                            Summary by Traveler
                          </h4>
                          <div className="space-y-3">
                            {Array.from({ length: travelerCount }, (_, i) => {
                              const itemCount = Object.values(selectedMealsPerTraveler[i] || {}).reduce((sum, count) => sum + count, 0);
                              return (
                                <div key={i} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTravelerForBaggage === i
                                      ? 'bg-orange-500 text-white'
                                      : 'bg-gray-200 text-gray-700'
                                      }`}>
                                      {i + 1}
                                    </div>
                                    <span className="text-gray-700">Traveler {i + 1}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`font-bold ${itemCount > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                                      {itemCount}
                                    </span>
                                    <span className="text-gray-500 text-xs">item(s)</span>
                                    {itemCount > 0 && (
                                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}


              {activeSubTab === 'baggage' && (
                <div className="space-y-3">
                  {/* Check if baggage is available */}
                  {!isBaggageAvailable ? (
                    <div className="p-8 text-center">
                      <div className="mb-4">
                        <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-amber-600" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Baggage Pre-booking Not Available</h3>
                      <p className="text-gray-600 mb-4">
                        Baggage pre-selection is not available for this flight.
                        You can purchase baggage allowance at the airport check-in counter.
                      </p>
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 inline-block mx-auto">
                        <p className="text-sm text-amber-700 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Standard baggage allowance applies as per your ticket</span>
                        </p>
                      </div>
                    </div>
                  ) : baggageOptions.length === 0 ? (
                    // Loading state
                    <div className="p-8 text-center">
                      <div className="animate-pulse">
                        <div className="mx-auto w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-40 mx-auto mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-48 mx-auto"></div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Baggage limit warning */}
                      {showBaggageLimitWarning && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg animate-pulse">
                          <p className="text-sm text-red-600 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Maximum {travelerCount} baggage items allowed ({travelerCount} traveler{travelerCount > 1 ? 's' : ''}).
                          </p>
                        </div>
                      )}

                      {/* Traveler Tabs - Only show for multiple travelers */}
                      {travelerCount > 1 && (
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                          {Array.from({ length: travelerCount }, (_, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedTravelerForBaggage(i)}
                              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForBaggage === i
                                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 transform scale-105'
                                : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md'
                                }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                                  {i + 1}
                                </span>
                                <span>Traveler {i + 1}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Baggage selection summary */}
                      {travelerCount === 1 ? (
                        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                          <p className="text-sm text-blue-700 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">Selected baggage:</span>
                            <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold">
                              {Object.values(selectedBaggage).reduce((sum, count) => sum + count, 0)}
                            </span>
                            <span>item(s)</span>
                          </p>
                        </div>
                      ) : (
                        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                          <p className="text-sm text-blue-700 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">Traveler {selectedTravelerForBaggage + 1}:</span>
                            <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold ml-2">
                              {Object.values(selectedBaggagePerTraveler[selectedTravelerForBaggage] || {}).reduce((sum, count) => sum + count, 0)}
                            </span>
                            <span>/ 1 item selected</span>
                          </p>
                        </div>
                      )}

                      {/* Baggage options */}
                      {baggageOptions.map((baggage) => {
                        // Get quantity for current traveler if multiple travelers, otherwise use the existing selectedBaggage
                        const quantity = travelerCount > 1
                          ? (selectedBaggagePerTraveler[selectedTravelerForBaggage]?.[baggage.id] || 0)
                          : (selectedBaggage[baggage.id] || 0);

                        const pricePerItem = selectedClass === 'economy'
                          ? baggage.economyPrice
                          : selectedClass === 'business'
                            ? baggage.businessPrice
                            : baggage.firstClassPrice;

                        const isSelected = quantity > 0;

                        // Check if current traveler has reached their baggage limit (for multi-traveler mode)
                        const travelerHasReachedLimit = travelerCount > 1
                          ? Object.values(selectedBaggagePerTraveler[selectedTravelerForBaggage] || {}).reduce((sum, count) => sum + count, 0) >= 1
                          : Object.values(selectedBaggage).reduce((sum, count) => sum + count, 0) >= travelerCount;

                        const handleAddBaggageClick = () => {
                          if (travelerCount > 1) {
                            // Handle per traveler baggage selection
                            setSelectedBaggagePerTraveler(prev => {
                              const newSelections = [...prev];
                              if (!newSelections[selectedTravelerForBaggage]) {
                                newSelections[selectedTravelerForBaggage] = {};
                              }

                              // Check if this traveler already has baggage (limit 1)
                              const travelerTotal = Object.values(newSelections[selectedTravelerForBaggage]).reduce((sum, count) => sum + count, 0);
                              if (travelerTotal >= 1) {
                                setShowBaggageLimitWarning(true);
                                setTimeout(() => setShowBaggageLimitWarning(false), 3000);
                                return prev;
                              }

                              const currentCount = newSelections[selectedTravelerForBaggage][baggage.id] || 0;
                              newSelections[selectedTravelerForBaggage] = {
                                ...newSelections[selectedTravelerForBaggage],
                                [baggage.id]: currentCount + 1
                              };

                              // Update overall selectedBaggage
                              const overallBaggage: { [key: string]: number } = {};
                              newSelections.forEach(travelerBag => {
                                Object.entries(travelerBag).forEach(([id, count]) => {
                                  overallBaggage[id] = (overallBaggage[id] || 0) + count;
                                });
                              });
                              setSelectedBaggage(overallBaggage);

                              return newSelections;
                            });
                          } else {
                            // Handle single traveler baggage selection
                            setSelectedBaggage(prev => {
                              const totalBaggageSelected = Object.values(prev).reduce((sum, count) => sum + count, 0);
                              if (totalBaggageSelected >= 1) {
                                setShowBaggageLimitWarning(true);
                                setTimeout(() => setShowBaggageLimitWarning(false), 3000);
                                return prev;
                              }
                              return { ...prev, [baggage.id]: (prev[baggage.id] || 0) + 1 };
                            });
                            // Also update per-traveler array for single traveler
                            setSelectedBaggagePerTraveler([{
                              ...selectedBaggagePerTraveler[0],
                              [baggage.id]: (selectedBaggagePerTraveler[0]?.[baggage.id] || 0) + 1
                            }]);
                          }
                        };

                        const handleRemoveBaggageClick = () => {
                          if (travelerCount > 1) {
                            // Handle per traveler baggage removal
                            setSelectedBaggagePerTraveler(prev => {
                              const newSelections = [...prev];
                              if (!newSelections[selectedTravelerForBaggage]) return prev;

                              const currentCount = newSelections[selectedTravelerForBaggage][baggage.id] || 0;

                              if (currentCount <= 1) {
                                const { [baggage.id]: _, ...rest } = newSelections[selectedTravelerForBaggage];
                                newSelections[selectedTravelerForBaggage] = rest;
                              } else {
                                newSelections[selectedTravelerForBaggage] = {
                                  ...newSelections[selectedTravelerForBaggage],
                                  [baggage.id]: currentCount - 1
                                };
                              }

                              // Update overall selectedBaggage
                              const overallBaggage: { [key: string]: number } = {};
                              newSelections.forEach(travelerBag => {
                                Object.entries(travelerBag).forEach(([id, count]) => {
                                  overallBaggage[id] = (overallBaggage[id] || 0) + count;
                                });
                              });
                              setSelectedBaggage(overallBaggage);

                              return newSelections;
                            });
                          } else {
                            // Handle single traveler baggage removal
                            setSelectedBaggage(prev => {
                              const currentCount = prev[baggage.id] || 0;
                              if (currentCount <= 1) {
                                const { [baggage.id]: _, ...rest } = prev;
                                return rest;
                              }
                              return { ...prev, [baggage.id]: currentCount - 1 };
                            });
                            // Also update per-traveler array for single traveler
                            setSelectedBaggagePerTraveler(prev => {
                              const currentCount = prev[0]?.[baggage.id] || 0;
                              if (currentCount <= 1) {
                                const { [baggage.id]: _, ...rest } = prev[0] || {};
                                return [rest];
                              }
                              return [{
                                ...prev[0],
                                [baggage.id]: currentCount - 1
                              }];
                            });
                          }
                        };

                        return (
                          <div
                            key={baggage.id}
                            className={`group relative flex items-center justify-between p-5 border-2 rounded-xl transition-all duration-300 hover:shadow-lg ${isSelected
                              ? 'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md'
                              : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'
                              }`}
                          >
                            {/* Decorative element */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all duration-300 ${isSelected ? 'bg-gradient-to-b from-orange-500 to-amber-500' : 'bg-transparent'
                              }`}></div>

                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${isSelected
                                ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md'
                                : 'bg-orange-100 text-orange-600 group-hover:scale-110 group-hover:bg-orange-200'
                                }`}>
                                <Package className="w-7 h-7" />
                              </div>
                              <div>
                                <div className="font-bold text-gray-900 text-lg">{baggage.weight}</div>
                                <div className="text-sm text-gray-600 flex items-center gap-2">
                                  <span className="font-medium">INR {pricePerItem}</span>
                                  <span className="text-gray-400">•</span>
                                  <span className="text-gray-500">per item</span>
                                  {selectedClass !== 'economy' && pricePerItem === 0 && (
                                    <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                      Included
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {pricePerItem > 0 ? (
                              <div className="flex items-center gap-3">
                                {isSelected && (
                                  <>
                                    <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-gray-200">
                                      <Package className="w-4 h-4 text-orange-500" />
                                      <span className="text-sm font-bold text-gray-700 mx-1">{quantity}</span>
                                      <span className="text-xs text-gray-500">selected</span>
                                    </div>
                                    <button
                                      onClick={handleRemoveBaggageClick}
                                      className="relative w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 active:scale-95 group"
                                      title="Remove"
                                    >
                                      <span className="text-xl font-light">×</span>
                                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping opacity-75"></span>
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={handleAddBaggageClick}
                                  disabled={travelerHasReachedLimit}
                                  className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-300 transform hover:scale-110 active:scale-95 group ${!travelerHasReachedLimit
                                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600 shadow-lg hover:shadow-xl'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                                  title="Add"
                                >
                                  <span className="relative z-10">+</span>
                                  {!isSelected && !travelerHasReachedLimit && (
                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-300 rounded-full animate-ping"></span>
                                  )}
                                </button>
                              </div>
                            ) : (
                              <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                                ✓ Included
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Summary for multiple travelers */}
                      {travelerCount > 1 && (
                        <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl">
                          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                            Summary by Traveler
                          </h4>
                          <div className="space-y-3">
                            {Array.from({ length: travelerCount }, (_, i) => {
                              const itemCount = Object.values(selectedBaggagePerTraveler[i] || {}).reduce((sum, count) => sum + count, 0);
                              return (
                                <div key={i} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTravelerForBaggage === i
                                      ? 'bg-orange-500 text-white'
                                      : 'bg-gray-200 text-gray-700'
                                      }`}>
                                      {i + 1}
                                    </div>
                                    <span className="text-gray-700">Traveler {i + 1}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`font-bold ${itemCount > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                                      {itemCount}
                                    </span>
                                    <span className="text-gray-500 text-xs">item(s)</span>
                                    {itemCount > 0 && (
                                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
              {activeSubTab === 'seat' && (
                <div>
                  {/* Segment Selector - Show if multiple segments */}
                  {availableSegments.length > 1 && (
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Flight Segment
                      </label>
                      <div className="flex gap-2">
                        {availableSegments.map((segmentId, index) => {
                          // You might want to get flight details from your data
                          const flightInfo = getFlightInfoBySegmentId(segmentId);
                          return (
                            <button
                              key={segmentId}
                              onClick={() => {
                                setCurrentSegmentId(segmentId);
                                // Get the seat map for this segment
                                const segmentSeatMap = allSegmentsSeatMaps[segmentId] || [];

                                // Mark seats that are already selected for this segment
                                const updatedSeatMap = segmentSeatMap.map(seat => {
                                  // Check if this seat is already selected by any traveler for this segment
                                  let isSelected = false;
                                  for (let i = 0; i < travelerCount; i++) {
                                    if (selectedSeatsPerTravelerPerSegment[i]?.[segmentId] === seat.id) {
                                      isSelected = true;
                                      break;
                                    }
                                  }

                                  // If the seat is selected, update its status to 'selected'
                                  if (isSelected) {
                                    return { ...seat, status: 'selected' as Seat['status'] };
                                  }
                                  // If the seat was previously selected but now is not, revert its status
                                  else if (seat.status === 'selected') {
                                    return { ...seat, status: seat.price === 0 ? 'free' as Seat['status'] : 'available' as Seat['status'] };
                                  }
                                  return seat;
                                });

                                console.log(`Switching to segment ${segmentId}, updating seat map with selections:`, updatedSeatMap);
                                setSeats(updatedSeatMap);
                              }}
                              className={`px-4 py-2 rounded-lg font-medium transition-all ${currentSegmentId === segmentId
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                              {flightInfo?.flightNumber || `Segment ${index + 1}`}
                              <span className="text-xs ml-2 opacity-75">
                                {flightInfo?.departure} → {flightInfo?.arrival}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mb-6 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <span className="font-semibold">{flightDetails.from}</span> -{' '}
                      <span className="font-semibold">{flightDetails.to}</span>
                      {currentSegmentId && (
                        <span className="ml-2 text-xs text-gray-500">
                          (Segment: {currentSegmentId})
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      Flight: <span className="font-semibold">{flightDetails.flightNumber}</span>
                    </div>
                  </div>

                  {/* Traveler Tabs for Seat Selection - Updated to show per-segment selection */}
                  {travelerCount > 1 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                      {Array.from({ length: travelerCount }, (_, i) => {
                        // Check if this traveler has selected a seat for the CURRENT segment
                        const hasSeatForCurrentSegment = !!selectedSeatsPerTravelerPerSegment[i]?.[currentSegmentId];
                        return (
                          <button
                            key={i}
                            onClick={() => setSelectedTravelerForSeat(i)}
                            className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForSeat === i
                              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 transform scale-105'
                              : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md'
                              }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                                {i + 1}
                              </span>
                              <span>Traveler {i + 1}</span>
                              {hasSeatForCurrentSegment && (
                                <span className="ml-1 px-1.5 py-0.5 bg-green-500 text-white text-xs rounded-full">
                                  ✓
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Seat selection info - Updated for per-traveler */}
                  {travelerCount === 1 ? (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {selectedSeatsPerTravelerPerSegment[0]?.[currentSegmentId]
                          ? `Seat selected for this segment: ${selectedSeatsPerTravelerPerSegment[0][currentSegmentId]}`
                          : `No seat selected for this segment yet`}
                      </p>
                    </div>
                  ) : (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium">Traveler {selectedTravelerForSeat + 1}:</span>
                        <span className={`px-3 py-1 rounded-full font-bold ml-2 ${selectedSeatsPerTravelerPerSegment[selectedTravelerForSeat]?.[currentSegmentId]
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'}`}>
                          {selectedSeatsPerTravelerPerSegment[selectedTravelerForSeat]?.[currentSegmentId]
                            ? `Seat ${selectedSeatsPerTravelerPerSegment[selectedTravelerForSeat][currentSegmentId]} selected`
                            : 'No seat selected'}
                        </span>
                        <span>for this segment</span>
                      </p>
                    </div>
                  )}

                  {/* Warning message for exceeding seat limit */}
                  {showSeatLimitWarning && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Each traveler can only select 1 seat. Please select a different seat or deselect the current one.
                      </p>
                    </div>
                  )}

                  {/* Warning message for insufficient seats */}
                  {selectedSeats.length > 0 && selectedSeats.length < travelerCount && (
                    <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        Please select {travelerCount - selectedSeats.length} more seat(s) for the remaining traveler(s).
                      </p>
                    </div>
                  )}

                  {/* Seat Map */}
                  {!showSeatDisclaimer && (
                    <div className="bg-blue-50 p-6 rounded-lg">
                      {/* Show current segment info */}
                      {availableSegments.length > 1 && currentSegmentId && (
                        <div className="mb-4 pb-2 border-b border-blue-200">
                          <p className="text-sm text-blue-700 font-medium">
                            Currently showing seats for: {currentSegmentId}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2 max-w-md mx-auto">
                        {Object.keys(seatsByRow).sort((a, b) => Number(a) - Number(b)).map(rowNum => (
                          <div key={rowNum} className="flex items-center gap-2">
                            <span className="w-6 text-xs font-semibold text-gray-500">{rowNum}</span>
                            <div className="flex gap-1 flex-1 justify-center">
                              {seatsByRow[Number(rowNum)]
                                .sort((a, b) => a.column.localeCompare(b.column))
                                .map((seat) => (
                                  <button
                                    key={seat.id}
                                    onClick={() => handleSeatClick(seat)}
                                    disabled={seat.status === 'booked' || seat.status === 'blocked'}
                                    className={`
                        w-10 h-10 rounded text-xs font-semibold flex items-center justify-center
                        transition-all relative group
                        ${getSeatColor(seat.status)}
                      `}
                                    title={`${seat.row}${seat.column} - ${seat.status}${seat.price ? ` - ₹${seat.price}` : ''}`}
                                  >
                                    <span className={`text-[10px] font-bold ${seat.status === 'selected' ? 'text-white' : 'text-gray-700'}`}>
                                      {seat.row}{seat.column}
                                    </span>

                                    <div className="absolute -top-1 -right-1 flex flex-col gap-0.5">
                                      {seat.isLegroom && (
                                        <div className="w-3 h-3 bg-blue-800 rounded-full flex items-center justify-center" title="Extra Legroom">
                                          <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                          </svg>
                                        </div>
                                      )}
                                      {seat.isWindow && (
                                        <div className="w-3 h-3 text-green-800" title="Window Seat">
                                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h2l.5-1.5L7 12l2.5-2.5L11 12l2-3 3 3 2-1.5L20 12" />
                                            <rect x="2" y="15" width="20" height="3" rx="1" stroke="currentColor" />
                                          </svg>
                                        </div>
                                      )}
                                      {seat.isAisle && (
                                        <div className="w-3 h-3 text-yellow-800" title="Aisle Seat">
                                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h8M4 8h16M4 16h16" />
                                          </svg>
                                        </div>
                                      )}
                                    </div>

                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                      <div className="font-semibold">{seat.row}{seat.column}</div>
                                      {seat.price !== undefined && seat.price > 0 && (
                                        <div>Price: ₹{seat.price}</div>
                                      )}
                                      {seat.price === 0 && <div>Free</div>}
                                    </div>
                                  </button>
                                ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Show segment navigation hint */}
                      {availableSegments.length > 1 && (
                        <div className="mt-4 pt-4 border-t border-blue-200 text-center">
                          <p className="text-xs text-blue-600">
                            💡 Tip: Select seats for each flight segment above
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Summary and Legend */}
          <div className="w-96">
            {/* Selected Seat Display */}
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
                <span
                  className={`text-sm font-semibold ${timeLeft < 120 ? 'text-red-600' : 'text-orange-600'}`}
                >
                  {formatTime(timeLeft)}
                </span>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-4">Price Information</h3>

              {/* Get price data from sessionStorage */}
              {(() => {
                const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
                const pricing = priceData?.data;
                const totalPrice = pricing.totalPrice.totalFare;

                if (!pricing) return null;

                // Calculate seat total
                const seatTotal = selectedSeatPrices.reduce((sum, item) => sum + item.price, 0);

                // Calculate meal total with quantities
                const mealTotal = Object.entries(selectedMeals).reduce((total, [mealId, quantity]) => {
                  const meal = mealOptions.find((m) => m.id === mealId);
                  if (meal) {
                    return total + (
                      selectedClass === 'economy'
                        ? meal.economyPrice
                        : selectedClass === 'business'
                          ? meal.businessPrice
                          : meal.firstClassPrice
                    ) * quantity;
                  }
                  return total;
                }, 0);

                // Calculate total meal items count
                const totalMealItems = Object.values(selectedMeals).reduce((sum, quantity) => sum + quantity, 0);

                // Calculate baggage total
                const baggageTotal = Object.entries(selectedBaggage).reduce((total, [bagId, quantity]) => {
                  const bag = baggageOptions.find((b) => b.id === bagId);
                  if (bag) {
                    return total + (
                      selectedClass === 'economy'
                        ? bag.economyPrice
                        : selectedClass === 'business'
                          ? bag.businessPrice
                          : bag.firstClassPrice
                    ) * quantity;
                  }
                  return total;
                }, 0);

                // Calculate total baggage items count
                const totalBaggageItems = Object.values(selectedBaggage).reduce((sum, quantity) => sum + quantity, 0);

                const addonsTotal = seatTotal + mealTotal + baggageTotal;

                // Calculate the base fare from totalPrice
                const baseFare = pricing.totalPrice?.totalFare - (pricing.totalPrice?.breakdown?.serviceTax + pricing.totalPrice?.breakdown?.otherTax) || 0;

                return (
                  <>
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          Base Fare ({selectedClass.charAt(0).toUpperCase() + selectedClass.slice(1)})
                        </span>
                        <span className="text-gray-900">
                          {pricing.currency || 'INR'} {baseFare.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Seat / Meal / Extra Baggage</span>
                        <span className="text-gray-900">
                          {pricing.currency || 'INR'} {addonsTotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Show breakdown of seat, meal, and baggage separately with correct quantities */}
                      {(selectedSeats.length > 0 || totalMealItems > 0 || totalBaggageItems > 0) && (
                        <div className="pl-4 space-y-1 text-xs text-gray-500">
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

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Insurance</span>
                        <span className="text-gray-900">{pricing.currency || 'INR'} 0.00</span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Service Tax</span>
                        <span className="text-gray-900">
                          {pricing.currency || 'INR'} {pricing.totalPrice?.breakdown?.serviceTax?.toFixed(2) || '0.00'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Other Tax</span>
                        <span className="text-gray-900">
                          {pricing.currency || 'INR'} {pricing.totalPrice?.breakdown?.otherTax?.toFixed(2) || '0.00'}
                        </span>
                      </div>

                      {/* Markup Price Input Field - No increase/decrease buttons */}
                      <div className="flex justify-between items-center text-sm pt-2">
                        <span className="text-gray-600 font-medium">Markup Price</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="0.00"
                          value={makedPrice || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Only allow numbers and decimal point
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
                          {pricing.currency || 'INR'} {(pricing.totalPrice?.totalFare + addonsTotal + makedPrice)?.toFixed(2) || (addonsTotal + makedPrice).toFixed(2)}
                        </span>
                      </div>

                      {/* Error message displayed below Continue button */}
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
                          ) : (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                              {bookingError}
                            </div>
                          )}
                        </div>
                      )}

                      <button
                        onClick={handleContinue}
                        disabled={isProcessing}
                        className={`w-full py-4 rounded-lg font-semibold text-lg transition-colors ${isProcessing
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-blue-900 hover:bg-blue-800 text-white'
                          }`}
                      >
                        {isProcessing ? (
                          <div className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Processing...</span>
                          </div>
                        ) : (
                          'Continue'
                        )}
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
