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
import { getBookingDetails, getSeatMap } from '@/api/flights.api';
import { createInstantBooking } from '../api/flights.api';;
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


  const [timeLeft, setTimeLeft] = useState(10 * 60);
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
      if (!apiResponse?.data?.flights?.[0]?.seatMap?.rows) {
        console.error('Invalid seat map data structure:', apiResponse);
        return;
      }

      const mappedSeats: Seat[] = [];

      // Column number to letter mapping (adjust based on your actual column mapping)
      const columnMap: { [key: number]: string } = {
        1: 'A',
        2: 'B',
        3: 'C',
        4: 'D',
        5: 'E',
        6: 'F'
      };

      apiResponse.data.flights[0].seatMap.rows.forEach((row: any) => {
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

      // Sort seats by row and column
      const sortedSeats = mappedSeats.sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        return a.column.localeCompare(b.column);
      });

      setSeats(sortedSeats);
      console.log('Seats updated:', sortedSeats.length);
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
    // Only allow clicking on available, free, or selected seats
    if (seat.status === 'available' || seat.status === 'free' || seat.status === 'selected') {
      setSelectedSeats(prevSelected => {
        // Check if seat is already selected
        const isSelected = prevSelected.includes(seat.id);

        if (isSelected) {
          // Deselect the seat
          setShowSeatLimitWarning(false);

          // Update seat status
          setSeats(prevSeats =>
            prevSeats.map(s => ({
              ...s,
              status: s.id === seat.id
                ? (s.price === 0 ? 'free' : 'available')
                : s.status
            }))
          );

          // Remove seat price from tracking - FIXED: Remove only this specific seat
          setSelectedSeatPrices(prev => {
            // Create a new array without the deselected seat
            const filtered = prev.filter(item => item.seatId !== seat.id);

            // Log deselection
            console.log(`❌ Seat deselected: ${seat.id}`);
            console.log('Remaining selected seats:', filtered);

            return filtered;
          });

          // Update the selectedSeats array
          const updatedSeats = prevSelected.filter(id => id !== seat.id);

          // Update the selectedSeat state for backward compatibility
          if (updatedSeats.length === 0) {
            setSelectedSeat('');
          }

          return updatedSeats;
        } else {
          // Check if we've reached the maximum number of seats
          if (prevSelected.length >= maxSelections) {
            setShowSeatLimitWarning(true);
            setTimeout(() => setShowSeatLimitWarning(false), 3000);
            return prevSelected;
          }

          // Check if seat is already in selectedSeatPrices (additional safety check)
          const alreadyInPrices = selectedSeatPrices.some(item => item.seatId === seat.id);
          if (alreadyInPrices) {
            console.warn('Seat already in selectedSeatPrices, preventing duplicate');
            return prevSelected;
          }

          // Select the new seat
          setShowSeatLimitWarning(false);

          // Update seat status
          setSeats(prevSeats =>
            prevSeats.map(s => ({
              ...s,
              status: s.id === seat.id ? 'selected' : s.status
            }))
          );

          // Get the actual segment ID from the seat data or from your data source
          const segmentId = getActualSegmentIdForSeat(seat);

          console.log(`🎯 Seat ${seat.id} assigned to segment:`, segmentId);

          // Add seat price to tracking - FIXED: Ensure no duplicates
          setSelectedSeatPrices(prev => {
            // Double-check no duplicate before adding
            if (prev.some(item => item.seatId === seat.id)) {
              console.warn('Attempted to add duplicate seat to selectedSeatPrices');
              return prev;
            }

            const newSelection = [
              ...prev,
              {
                seatId: seat.id,
                price: seat.price || 0,
                segmentId: segmentId,
                seatNumber: seat.id
              }
            ];

            // Log the selection with segment ID
            console.log('✅ Seat selected:', {
              seatNumber: seat.id,
              segmentId: segmentId,
              price: seat.price || 0,
              timestamp: new Date().toISOString()
            });

            return newSelection;
          });

          // Update the selectedSeats array
          const updatedSeats = [...prevSelected, seat.id];

          // Update the selectedSeat state for backward compatibility
          setSelectedSeat(seat.id);

          return updatedSeats;
        }
      });
    }
  };

  const getActualSegmentIdForSeat = (seat: Seat): string => {
    console.log(`🔍 Looking for segment ID for seat: ${seat.id}`);
    // First, try to get from seatMapData which contains the actual segment IDs
    const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');
    console.log('SeatMapData structure (full):', JSON.stringify(seatMapData, null, 2));
    console.log('SeatMapData path seatMapData?.data?.data?.flights:', seatMapData?.data?.data?.flights);

    // Check if we have multiple flights/segments
    if (seatMapData?.data?.data?.flights && Array.isArray(seatMapData.data.data.flights)) {
      console.log(`Found ${seatMapData.data.data.flights.length} flights in seatMapData.data.data.flights`);

      // For now, try to find the segment that has this seat
      for (const flight of seatMapData.data.data.flights) {
        if (flight.segmentId && flight.seatMap?.rows) {
          // Check if this seat exists in this flight's seat map
          const seatExists = flight.seatMap.rows.some((row: any) =>
            row.seats.some((s: any) => s.seatNo === seat.id)
          );

          if (seatExists) {
            console.log(`Found seat ${seat.id} in segment ${flight.segmentId}`);
            return flight.segmentId;
          }
        }
      }
    }

    // Fallback to price data
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');

    // For now, return the first segment ID from price data as fallback
    if (priceData?.data?.segments?.[0]?.segmentId) {
      return priceData.data.segments[0].segmentId;
    }

    if (priceData?.data?.flightSegments?.[0]?.segmentId) {
      return priceData.data.flightSegments[0].segmentId;
    }

    console.warn(`Could not find actual segment ID for seat ${seat.id}, using fallback`);
    return 'SEG1';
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
    if (activeSubTab === 'seat' && selectedSeats.length < travelerCount) {
      alert(`Please select seats for all ${travelerCount} travelers. You have selected ${selectedSeats.length} seat(s).`);
      return;
    }

    setIsProcessing(true);
    setBookingError(null);

    try {
      // Get stored data
      const travelerInfo = JSON.parse(sessionStorage.getItem('travelerInfo') || '{}');
      const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
      const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');

      console.log("Traveler Info:", travelerInfo);
      console.log("Seat Map Data:", seatMapData);
      console.log("Price Data:", priceData);

      // Calculate addons total
      const seatTotal = selectedSeatPrices.reduce((sum, item) => sum + item.price, 0);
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

      const addonsTotal = seatTotal + mealTotal + baggageTotal;

      // Safely get base total from price data
      const baseTotal = priceData?.data?.totalPrice?.totalFare || 0;
      const totalAmount = baseTotal + addonsTotal;

      // Get dynamic segment ID from various possible locations
      console.log('=== SEGMENT ID DEBUGGING ===');
      const allSegmentIds: string[] = [];

      // Get all segment IDs from seatMapData
      if (seatMapData?.data?.data?.flights && Array.isArray(seatMapData.data.data.flights)) {
        seatMapData.data.data.flights.forEach((flight: any, index: number) => {
          if (flight?.segmentId) {
            allSegmentIds.push(flight.segmentId);
          }
        });
      }

      // Get all segment IDs from priceData
      const priceDataSegments = priceData?.data?.segments || priceData?.data?.data?.segments;
      if (priceDataSegments && Array.isArray(priceDataSegments)) {
        priceDataSegments.forEach((segment: any, index: number) => {
          if (segment?.segmentId) {
            allSegmentIds.push(segment.segmentId);
          }
        });
      }

      // Get all segment IDs from priceData flightSegments
      const flightSegments = priceData?.data?.flightSegments || priceData?.data?.data?.flightSegments;
      if (flightSegments && Array.isArray(flightSegments)) {
        flightSegments.forEach((segment: any, index: number) => {
          if (segment?.segmentId) {
            allSegmentIds.push(segment.segmentId);
          }
        });
      }

      const uniqueSegmentIds = [...new Set(allSegmentIds)];

      // Determine the segment ID to use
      let segmentId = '';

      if (seatMapData?.data?.data?.flights?.[0]?.segmentId) {
        segmentId = seatMapData.data.data.flights[0].segmentId;
      }
      else if (seatMapData?.data?.flights?.[0]?.segmentId) {
        segmentId = seatMapData.data.flights[0].segmentId;
      }
      else if (priceData?.data?.segments?.[0]?.segmentId) {
        segmentId = priceData.data.segments[0].segmentId;
      }
      else if (priceData?.data?.flightSegments?.[0]?.segmentId) {
        segmentId = priceData.data.flightSegments[0].segmentId;
      }
      else if (uniqueSegmentIds.length > 0) {
        segmentId = uniqueSegmentIds[0];
      }
      else {
        segmentId = 'SEG1';
      }

      // Prepare travelers array with SSR selections
      let travelers = [];

      // Check different possible structures of travelerInfo
      if (travelerInfo?.travelers && Array.isArray(travelerInfo.travelers)) {
        travelers = travelerInfo.travelers.map((t: any, index: number) => {
          const travelerSeat = selectedSeats[index] || '';
          const travelerMeals = selectedMealsPerTraveler[index] || {};
          const travelerBaggage = selectedBaggagePerTraveler[index] || {};

          const traveler: any = {
            type: t.type || 'adult',
            title: t.title || 'Mr',
            firstName: t.firstName || '',
            lastName: t.lastName || '',
            dateOfBirth: t.dateOfBirth || '',
            pnum: t.pnum || '',
            ed: t.ed || '',
            pnat: t.pnat || t.nationality || 'IN',
            pid: t.pid || '',
            di: t.di || ''
          };

          const ssrSelections: any[] = [];

          if (travelerSeat) {
            const seatInfo = selectedSeatPrices.find(s => s.seatId === travelerSeat);
            ssrSelections.push({
              segmentId: seatInfo?.segmentId || segmentId,
              code: travelerSeat,
            });
          }

          if (Object.keys(travelerMeals).length > 0) {
            Object.entries(travelerMeals).forEach(([mealId, quantity]) => {
              const meal = mealOptions.find(m => m.id === mealId);
              for (let i = 0; i < quantity; i++) {
                ssrSelections.push({
                  segmentId: segmentId,
                  code: meal?.code || mealId,
                });
              }
            });
          }

          if (Object.keys(travelerBaggage).length > 0) {
            Object.entries(travelerBaggage).forEach(([bagId, quantity]) => {
              const bag = baggageOptions.find(b => b.id === bagId);
              for (let i = 0; i < quantity; i++) {
                ssrSelections.push({
                  segmentId: segmentId,
                  code: bag?.code || bagId || `BAG${bagId}`,
                });
              }
            });
          }

          if (ssrSelections.length > 0) {
            traveler.ssrSelections = ssrSelections;
          }

          return traveler;
        });
      }
      // Handle structure with adults/children counts
      else if (travelerInfo?.travelers && typeof travelerInfo.travelers === 'object') {
        const adults = parseInt(travelerInfo.travelers?.adults) || 0;
        const children = parseInt(travelerInfo.travelers?.children) || 0;
        let travelerIndex = 0;

        // Add adults
        for (let i = 1; i <= adults; i++) {
          const travelerSeat = selectedSeats[travelerIndex] || '';
          const travelerMeals = selectedMealsPerTraveler[travelerIndex] || {};
          const travelerBaggage = selectedBaggagePerTraveler[travelerIndex] || {};

          const traveler: any = {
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
          };

          const ssrSelections: any[] = [];

          if (travelerSeat) {
            const seatInfo = selectedSeatPrices.find(s => s.seatId === travelerSeat);
            ssrSelections.push({
              segmentId: seatInfo?.segmentId || segmentId,
              type: "SEAT",
              code: "SEAT",
              description: `Seat ${travelerSeat}`,
              seatNumber: travelerSeat,
              status: "CONFIRMED",
              price: seatInfo?.price || 0
            });
          }

          if (Object.keys(travelerMeals).length > 0) {
            Object.entries(travelerMeals).forEach(([mealId, quantity]) => {
              const meal = mealOptions.find(m => m.id === mealId);
              for (let j = 0; j < quantity; j++) {
                ssrSelections.push({
                  segmentId: segmentId,
                  type: "MEAL",
                  code: meal?.code || mealId,
                  description: meal?.name || mealId,
                  mealName: meal?.name || '',
                  status: "CONFIRMED",
                  price: selectedClass === 'economy'
                    ? meal?.economyPrice || 0
                    : selectedClass === 'business'
                      ? meal?.businessPrice || 0
                      : meal?.firstClassPrice || 0
                });
              }
            });
          }

          if (Object.keys(travelerBaggage).length > 0) {
            Object.entries(travelerBaggage).forEach(([bagId, quantity]) => {
              const bag = baggageOptions.find(b => b.id === bagId);
              for (let j = 0; j < quantity; j++) {
                ssrSelections.push({
                  segmentId: segmentId,
                  type: "BAGGAGE",
                  code: bag?.code || bagId,
                  description: bag?.weight || bagId,
                  weight: bag?.weight || '',
                  status: "CONFIRMED",
                  price: selectedClass === 'economy'
                    ? bag?.economyPrice || 0
                    : selectedClass === 'business'
                      ? bag?.businessPrice || 0
                      : bag?.firstClassPrice || 0
                });
              }
            });
          }

          if (ssrSelections.length > 0) {
            traveler.ssrSelections = ssrSelections;
          }

          travelers.push(traveler);
          travelerIndex++;
        }

        // Add children
        for (let i = 1; i <= children; i++) {
          const travelerSeat = selectedSeats[travelerIndex] || '';
          const travelerMeals = selectedMealsPerTraveler[travelerIndex] || {};
          const travelerBaggage = selectedBaggagePerTraveler[travelerIndex] || {};

          const traveler: any = {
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
          };

          const ssrSelections: any[] = [];

          if (travelerSeat) {
            const seatInfo = selectedSeatPrices.find(s => s.seatId === travelerSeat);
            ssrSelections.push({
              segmentId: seatInfo?.segmentId || segmentId,
              type: "SEAT",
              code: "SEAT",
              description: `Seat ${travelerSeat}`,
              seatNumber: travelerSeat,
              status: "CONFIRMED",
              price: seatInfo?.price || 0
            });
          }

          if (Object.keys(travelerMeals).length > 0) {
            Object.entries(travelerMeals).forEach(([mealId, quantity]) => {
              const meal = mealOptions.find(m => m.id === mealId);
              for (let j = 0; j < quantity; j++) {
                ssrSelections.push({
                  segmentId: segmentId,
                  type: "MEAL",
                  code: meal?.code || mealId,
                  description: meal?.name || mealId,
                  mealName: meal?.name || '',
                  status: "CONFIRMED",
                  price: selectedClass === 'economy'
                    ? meal?.economyPrice || 0
                    : selectedClass === 'business'
                      ? meal?.businessPrice || 0
                      : meal?.firstClassPrice || 0
                });
              }
            });
          }

          if (Object.keys(travelerBaggage).length > 0) {
            Object.entries(travelerBaggage).forEach(([bagId, quantity]) => {
              const bag = baggageOptions.find(b => b.id === bagId);
              for (let j = 0; j < quantity; j++) {
                ssrSelections.push({
                  segmentId: segmentId,
                  type: "BAGGAGE",
                  code: bag?.code || bagId,
                  description: bag?.weight || bagId,
                  weight: bag?.weight || '',
                  status: "CONFIRMED",
                  price: selectedClass === 'economy'
                    ? bag?.economyPrice || 0
                    : selectedClass === 'business'
                      ? bag?.businessPrice || 0
                      : bag?.firstClassPrice || 0
                });
              }
            });
          }

          if (ssrSelections.length > 0) {
            traveler.ssrSelections = ssrSelections;
          }

          travelers.push(traveler);
          travelerIndex++;
        }
      }
      // If no travelers found, create a default one
      else {
        travelers = [{
          type: 'adult',
          title: 'Mr',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          pnum: '',
          ed: '',
          pnat: 'IN',
          pid: '',
          di: ''
        }];
      }

      // Log the final travelers array with SSR selections to verify
      console.log("=== FINAL TRAVELERS WITH SSR SELECTIONS ===");
      travelers.forEach((traveler: any, index: number) => {
        console.log(`Traveler ${index + 1}:`, {
          ...traveler,
          ssrSelections: traveler.ssrSelections || 'No SSR selections'
        });
      });

      // Get GST information from travelerInfo if available
      const gstInfo = travelerInfo?.gst || {};

      // Get contact details from the correct structure
      const contactDetails = travelerInfo?.contactDetails || {};

      // Prepare instant booking data
      const instantBookingData = {
        bookingId: seatMapData?.data?.bookingId || priceData?.data?.bookingId || '',
        totalAmount: baseTotal,
        deliveryEmail: contactDetails.email || travelerInfo?.email || '',
        deliveryPhone: contactDetails.mobileNumber
          ? (contactDetails.countryCode || '') + contactDetails.mobileNumber
          : (travelerInfo?.phone || ''),
        ...(travelerInfo?.emergencyContact && {
          emergencyContact: {
            name: travelerInfo.emergencyContact.name,
            email: travelerInfo.emergencyContact.email,
            phone: travelerInfo.emergencyContact.phone
          }
        }),
        ...(Object.keys(gstInfo).length > 0 && {
          gst: {
            number: gstInfo.number || '',
            registeredName: gstInfo.registeredName || '',
            email: gstInfo.email || '',
            phone: gstInfo.phone || '',
            address: gstInfo.address || ''
          }
        }),
        travellers: travelers
      };

      // Prepare booking details data for the second API
      const bookingDetailsTravelers = travelers.map((traveler: any) => {
        const ssrSeatInfos: Array<{ key: string; code: string }> = [];
        const ssrMealInfos: Array<{ key: string; code: string }> = [];
        const ssrBaggageInfos: Array<{ key: string; code: string }> = [];
        const ssrExtraServiceInfos: Array<{ key: string; code: string }> = [];

        if (traveler.ssrSelections && Array.isArray(traveler.ssrSelections)) {
          traveler.ssrSelections.forEach((selection: any, index: number) => {
            const code = selection.code;

            if (code && code.match(/^\d+[A-Z]$/)) {
              ssrSeatInfos.push({ key: `SEAT${index}`, code });
            }
            else if (code && code.match(/^[A-Z]{4}$/)) {
              ssrMealInfos.push({ key: `MEAL${index}`, code });
            }
            else if (code && code.includes('BAG')) {
              ssrBaggageInfos.push({ key: `BAG${index}`, code });
            }
            else {
              ssrExtraServiceInfos.push({ key: `EXTRA${index}`, code });
            }
          });
        }

        return {
          ti: traveler.title || 'Mr',
          fN: traveler.firstName || '',
          lN: traveler.lastName || '',
          pt: traveler.type?.toUpperCase() === 'CHILD' ? 'CHILD' : 'ADULT',
          dob: traveler.dateOfBirth || '',
          pNat: traveler.pnat || 'IN',
          pNum: traveler.pnum || '',
          eD: traveler.ed || '',
          pid: traveler.pid || '',
          di: traveler.di || '',
          ...(ssrBaggageInfos.length > 0 && { ssrBaggageInfos }),
          ...(ssrMealInfos.length > 0 && { ssrMealInfos }),
          ...(ssrSeatInfos.length > 0 && { ssrSeatInfos }),
          ...(ssrExtraServiceInfos.length > 0 && { ssrExtraServiceInfos })
        };
      });

      // Prepare GST info for booking details
      const gstInfoForDetails = Object.keys(gstInfo).length > 0 ? {
        gstNumber: gstInfo.number || '',
        registeredName: gstInfo.registeredName || '',
        email: gstInfo.email || '',
        mobile: gstInfo.phone || '',
        address: gstInfo.address || ''
      } : undefined;

      // Prepare delivery info
      const deliveryInfo = {
        emails: contactDetails.email ? [contactDetails.email] : [],
        contacts: contactDetails.mobileNumber ? [contactDetails.mobileNumber] : []
      };

      // Prepare contact info
      const contactInfo = {
        emails: contactDetails.email ? [contactDetails.email] : [],
        contacts: contactDetails.mobileNumber ? [contactDetails.mobileNumber] : [],
        ...(travelerInfo?.emergencyContact?.name && { ecn: travelerInfo.emergencyContact.name })
      };

      const bookingDetailsData = {
        bookingId: instantBookingData.bookingId,
        paymentInfos: [{
          amount: totalAmount
        }],
        travellerInfo: bookingDetailsTravelers,
        ...(gstInfoForDetails && { gstInfo: gstInfoForDetails }),
        deliveryInfo,
        contactInfo
      };

      console.log("=== FINAL INSTANT BOOKING PAYLOAD ===");
      console.log(JSON.stringify(instantBookingData, null, 2));
      console.log("=== FINAL BOOKING DETAILS PAYLOAD ===");
      console.log(JSON.stringify(bookingDetailsData, null, 2));
      console.log("=====================================");

      // Save seat/meal/baggage selections
      sessionStorage.setItem(
        'seatSelection',
        JSON.stringify({
          seats: selectedSeats,
          meals: selectedMeals,
          baggage: selectedBaggage,
          class: selectedClass,
          seatPrices: selectedSeatPrices,
          addonsTotal: addonsTotal,
          segmentId: segmentId,
          travelers: travelers,
          mealPerTraveler: selectedMealsPerTraveler,
          baggagePerTraveler: selectedBaggagePerTraveler
        })
      );

      // Track API errors
      const apiErrors: string[] = [];
      let instantBookingResponse = null;
      let bookingDetailsResponse = null;
      let instantBookingErrorMessage = '';
      let bookingDetailsErrorMessage = '';

      try {
        // Call instant booking API
        instantBookingResponse = await createInstantBooking(instantBookingData);
        console.log("Instant booking API successful:", instantBookingResponse);
      } catch (error: any) {
        console.error('Instant booking API failed:', error);
        instantBookingErrorMessage = error.message || 'Failed to create instant booking';

        // User-friendly error messages
        if (error.message?.includes('timeout') || error.message?.includes('network')) {
          apiErrors.push('Unable to connect to booking service. Please check your internet connection.');
        } else if (error.message?.includes('401') || error.message?.includes('403')) {
          apiErrors.push('Your session has expired. Please refresh the page and try again.');
        } else if (error.message?.includes('500')) {
          apiErrors.push('Our booking service is temporarily unavailable. Please try again later.');
        } else {
          apiErrors.push('Unable to complete your booking. Please try again.');
        }
      }

      try {
        // Call booking details API
        bookingDetailsResponse = await getBookingDetails(bookingDetailsData);
        console.log("Booking details API successful:", bookingDetailsResponse);
      } catch (error: any) {
        console.error('Booking details API failed:', error);
        bookingDetailsErrorMessage = error.message || 'Failed to save booking details';

        // User-friendly error messages
        if (error.message?.includes('timeout') || error.message?.includes('network')) {
          // Only add if not already added from first API
          if (!apiErrors.some(msg => msg.includes('internet connection'))) {
            apiErrors.push('Unable to connect to our services. Please check your internet connection.');
          }
        } else if (error.message?.includes('401') || error.message?.includes('403')) {
          if (!apiErrors.some(msg => msg.includes('session has expired'))) {
            apiErrors.push('Your session has expired. Please refresh the page and try again.');
          }
        } else if (error.message?.includes('500')) {
          if (!apiErrors.some(msg => msg.includes('temporarily unavailable'))) {
            apiErrors.push('Our service is temporarily unavailable. Please try again later.');
          }
        } else {
          if (apiErrors.length === 0) {
            apiErrors.push('Unable to complete your booking. Please try again.');
          }
        }
      }

      // Check if both APIs failed
      if (apiErrors.length > 0) {
        // If both APIs failed, show combined error
        if (apiErrors.length === 2) {
          setBookingError(
            <div className="space-y-1">
              <p className="font-semibold">We couldn't complete your booking:</p>
              <ul className="list-disc list-inside text-sm">
                {apiErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
              <p className="text-xs mt-2">Please try again or contact support if the issue persists.</p>
            </div>
          );

          // Stop processing and don't navigate
          setIsProcessing(false);
          return;
        }
        // If one API failed, show warning but continue if at least one succeeded
        else if (apiErrors.length === 1) {
          console.warn(`One API failed: ${apiErrors[0]}`);

          // Show warning message but allow continuation
          setBookingError(
            <div className="space-y-1 text-amber-700">
              <p className="font-semibold flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Your booking was partially completed:
              </p>
              <p className="text-sm ml-6">{apiErrors[0]}</p>
              <p className="text-xs mt-2">You can still continue to view your booking, but some information may be incomplete.</p>
            </div>
          );

          // Store partial responses
          if (instantBookingResponse) {
            sessionStorage.setItem('bookingResponse', JSON.stringify(instantBookingResponse));
          }
          if (bookingDetailsResponse) {
            sessionStorage.setItem('bookingDetailsResponse', JSON.stringify(bookingDetailsResponse));
          }

          // Navigate to confirmation page even with partial success
          if (onContinue) {
            onContinue();
          } else {
            navigate('/booking-confirmation', {
              state: {
                bookingData: instantBookingResponse,
                bookingDetails: bookingDetailsResponse,
                bookingId: instantBookingResponse?.data?.bookingId || instantBookingData.bookingId,
                totalAmount: totalAmount,
                selectedSeats: selectedSeats,
                selectedMeals: selectedMeals,
                selectedBaggage: selectedBaggage,
                selectedSeatPrices: selectedSeatPrices,
                mealPerTraveler: selectedMealsPerTraveler,
                baggagePerTraveler: selectedBaggagePerTraveler,
                apiErrors: apiErrors
              }
            });
          }
        }
      } else {
        // Both APIs succeeded
        sessionStorage.setItem('bookingResponse', JSON.stringify(instantBookingResponse));
        sessionStorage.setItem('bookingDetailsResponse', JSON.stringify(bookingDetailsResponse));

        if (onContinue) {
          onContinue();
        } else {
          navigate('/booking-confirmation', {
            state: {
              bookingData: instantBookingResponse,
              bookingDetails: bookingDetailsResponse,
              bookingId: instantBookingResponse?.data?.bookingId || instantBookingData.bookingId,
              totalAmount: totalAmount,
              selectedSeats: selectedSeats,
              selectedMeals: selectedMeals,
              selectedBaggage: selectedBaggage,
              selectedSeatPrices: selectedSeatPrices,
              mealPerTraveler: selectedMealsPerTraveler,
              baggagePerTraveler: selectedBaggagePerTraveler
            }
          });
        }
      }

    } catch (error: any) {
      console.error('Booking failed:', error);

      // User-friendly error message for unexpected errors
      let userErrorMessage = 'An unexpected error occurred. Please try again.';

      if (error.message?.includes('network') || error.message?.includes('fetch')) {
        userErrorMessage = 'Network connection issue. Please check your internet and try again.';
      } else if (error.message?.includes('timeout')) {
        userErrorMessage = 'Request timed out. Please try again.';
      } else if (error.message?.includes('Both APIs failed')) {
        // This is our custom error from above, keep it as is
        userErrorMessage = error.message;
      }

      setBookingError(userErrorMessage);
    } finally {
      setIsProcessing(false);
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
              {/* Seat Tab */}
              {activeSubTab === 'seat' && (
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <span className="font-semibold">{flightDetails.from}</span> -{' '}
                      <span className="font-semibold">{flightDetails.to}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Flight:{' '}
                      <span className="font-semibold">{flightDetails.flightNumber}</span>
                    </div>
                  </div>

                  {/* SEAT UNAVAILABLE DISCLAIMER - NEW */}
                  {showSeatDisclaimer && (
                    <div className="mb-6 p-5 bg-amber-50 border-2 border-amber-300 rounded-xl shadow-md animate-pulse">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-amber-800 mb-2">
                            ⚡ Seats Not Available for Pre-selection
                          </h4>
                          <p className="text-amber-700 mb-3">
                            Due to high demand or airline policy, seat pre-selection is currently unavailable for this flight.
                            <span className="font-bold block mt-2 text-amber-800">
                              You can choose your preferred seat during unboarding at the airport check-in counter.
                            </span>
                          </p>
                          <div className="bg-white bg-opacity-50 p-3 rounded-lg border border-amber-200 mt-2">
                            <p className="text-sm text-amber-800 flex items-center gap-2">
                              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Seats will be assigned by the airline at check-in (subject to availability)</span>
                            </p>
                            <p className="text-sm text-amber-800 flex items-center gap-2 mt-1">
                              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Arrive early at the airport for best seat selection options</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Warning message for exceeding seat limit */}
                  {showSeatLimitWarning && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        You can only select up to {maxSelections} seat(s) for {travelerCount} traveler(s).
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

                  {/* Seat selection info */}
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Select seats for {travelerCount} traveler(s). Selected: {selectedSeats.length} / {travelerCount}
                    </p>
                  </div>

                  {/* Seat Map - Only show if there are available seats */}
                  {!showSeatDisclaimer && (
                    <div className="bg-blue-50 p-6 rounded-lg">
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
                                    {/* Seat Number - Centered */}
                                    <span className={`text-[10px] font-bold ${seat.status === 'selected' ? 'text-white' : 'text-gray-700'}`}>
                                      {seat.row}{seat.column}
                                    </span>

                                    {/* Feature Icons - All at Top Right */}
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

                                    {/* Tooltip on hover */}
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                      <div className="font-semibold">{seat.row}{seat.column}</div>
                                      {seat.price !== undefined && seat.price > 0 && (
                                        <div>Price: ₹{seat.price}</div>
                                      )}
                                      {seat.price === 0 && (
                                        <div>Free</div>
                                      )}
                                      <div className="flex flex-col gap-0.5 mt-1">
                                        {seat.isLegroom && <div className="text-blue-300">• Extra Legroom</div>}
                                        {seat.isWindow && <div className="text-green-300">• Window Seat</div>}
                                        {seat.isAisle && <div className="text-yellow-300">• Aisle Seat</div>}
                                      </div>
                                    </div>
                                  </button>
                                ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Alternative message when seat map is hidden */}
                  {showSeatDisclaimer && (
                    <div className="bg-gray-50 p-8 rounded-lg text-center border-2 border-dashed border-gray-300">
                      <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                      <p className="text-gray-600 mb-2">
                        Seat map is not available for pre-selection on this flight.
                      </p>
                      <p className="text-sm text-gray-500">
                        You will be able to select your seats during check-in at the airport.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Summary and Legend */}
          <div className="w-96">
            {/* Selected Seat Display */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-900 mb-2">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : '—'}
                </div>
                <div className="text-sm text-gray-600">
                  {selectedSeats.length === 1 ? 'Selected Seat' : 'Selected Seats'}
                </div>
                {selectedSeats.length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    Total: {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''}
                  </div>
                )}
              </div>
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

// function processSeatMapData(seatMapData: any) {
//   throw new Error('Function not implemented.');
// }
// function fetchSeatMap() {
//   throw new Error('Function not implemented.');
// }

