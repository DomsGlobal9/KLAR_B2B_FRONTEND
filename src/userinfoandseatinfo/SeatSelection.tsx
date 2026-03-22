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

import { createInstantBooking, getBookingDetails } from '../api/flights.api';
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
  segmentId?: string;
}

interface FlightSegment {
  segmentId: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  departureTime?: string;
  arrivalTime?: string;
}

interface SegmentMealOption {
  code: string;
  amount: number;
  desc: string;
  iswca: boolean;
}

interface SegmentBaggageOption {
  code: string;
  amount: number;
  desc: string;
  iswca: boolean;
}

interface SegmentSelections {
  [segmentId: string]: {
    selectedSeats: string[];
    selectedSeatPrices: Array<{ seatId: string; price: number; segmentId: string; seatNumber?: string }>;
    selectedMeals: { [key: string]: number };
    selectedMealsPerTraveler: Array<{ [key: string]: number }>;
    selectedBaggage: { [key: string]: number };
    selectedBaggagePerTraveler: Array<{ [key: string]: number }>;
  };
}

export default function SeatSelection({ onBack, onContinue, seatMapData, bookingData }: SeatSelectionProps) {
  const [activeMainTab, setActiveMainTab] = useState('flights');
  const [activeSubTab, setActiveSubTab] = useState<'seat' | 'baggage' | 'meal'>('seat');
  const [selectedClass, setSelectedClass] = useState<'economy' | 'business' | 'first'>('economy');
  const [travelerInfo, setTravelerInfo] = useState<any>(null);

  // Multi-segment state
  const [segments, setSegments] = useState<FlightSegment[]>([]);
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState(0);
  const [segmentSeats, setSegmentSeats] = useState<{ [segmentId: string]: Seat[] }>({});
  const [segmentSelections, setSegmentSelections] = useState<SegmentSelections>({});

  // Segment-specific meal and baggage options from API
  const [segmentMealOptions, setSegmentMealOptions] = useState<{ [segmentId: string]: SegmentMealOption[] }>({});
  const [segmentBaggageOptions, setSegmentBaggageOptions] = useState<{ [segmentId: string]: SegmentBaggageOption[] }>({});

  // Global state
  const [travelerCount, setTravelerCount] = useState(0);
  const [maxSelections, setMaxSelections] = useState(0);
  const [showSeatLimitWarning, setShowSeatLimitWarning] = useState(false);
  const [showBaggageLimitWarning, setShowBaggageLimitWarning] = useState(false);
  const [selectedTravelerForAddons, setSelectedTravelerForAddons] = useState(0);
  const [showTimerExpiredModal, setShowTimerExpiredModal] = useState(false);
  const [showSeatDisclaimer, setShowSeatDisclaimer] = useState(false);
  const [makedPrice, setMakedPrice] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10 * 60);
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingError, setBookingError] = useState<string | React.ReactNode | null>(null);

  // Helper to get current segment data
  const currentSegment = segments[selectedSegmentIndex];
  const currentSegmentId = currentSegment?.segmentId || '';
  const currentSeats = segmentSeats[currentSegmentId] || [];
  const currentSelections = segmentSelections[currentSegmentId] || {
    selectedSeats: [],
    selectedSeatPrices: [],
    selectedMeals: {},
    selectedMealsPerTraveler: Array(travelerCount).fill({}),
    selectedBaggage: {},
    selectedBaggagePerTraveler: Array(travelerCount).fill({}),
  };

  // Get current segment's specific options
  const currentSegmentMeals = segmentMealOptions[currentSegmentId] || [];
  const currentSegmentBaggage = segmentBaggageOptions[currentSegmentId] || [];

  // Check if current segment has meals/baggage available
  const hasMealsForCurrentSegment = currentSegmentMeals.length > 0;
  const hasBaggageForCurrentSegment = currentSegmentBaggage.length > 0;

  // Format time
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Load segments and their specific options from sessionStorage
 // Load segments and their specific options from sessionStorage
useEffect(() => {
  const loadSegments = () => {
    const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');

    const flightSegments: FlightSegment[] = [];
    const segmentIdsSet = new Set<string>();
    const mealsPerSegment: { [segmentId: string]: SegmentMealOption[] } = {};
    const baggagePerSegment: { [segmentId: string]: SegmentBaggageOption[] } = {};

    // First, get segments from priceData flights
    if (priceData?.data?.flights && Array.isArray(priceData.data.flights)) {
      priceData.data.flights.forEach((flight: any) => {
        const segmentId = flight.segmentId;
        if (segmentId) {
          segmentIdsSet.add(segmentId);
          
          // Extract fare options for this flight
          const fareOptions = flight.fareOptions?.[0];
          
          if (fareOptions) {
            // Get meals for this segment - check different possible structures
            if (fareOptions.meals) {
              let mealsList: any[] = [];
              
              // Case 1: meals is directly an array
              if (Array.isArray(fareOptions.meals)) {
                mealsList = fareOptions.meals;
              }
              // Case 2: meals is an object with segmentId as key
              else if (typeof fareOptions.meals === 'object' && fareOptions.meals[segmentId]) {
                mealsList = fareOptions.meals[segmentId];
              }
              // Case 3: meals is an object with the segmentId as a property
              else if (typeof fareOptions.meals === 'object') {
                // Look for any array value in the meals object
                const mealValues = Object.values(fareOptions.meals);
                if (mealValues.length > 0 && Array.isArray(mealValues[0])) {
                  mealsList = mealValues[0];
                } else if (mealValues.length > 0 && typeof mealValues[0] === 'object') {
                  mealsList = mealValues;
                }
              }
              
              if (Array.isArray(mealsList) && mealsList.length > 0) {
                mealsPerSegment[segmentId] = mealsList.map((meal: any) => ({
                  code: meal.code || meal.mealCode || '',
                  amount: meal.amount || meal.price || 0,
                  desc: meal.desc || meal.description || meal.mealName || '',
                  iswca: meal.iswca || false
                }));
                console.log(`Loaded ${mealsList.length} meals for segment ${segmentId}:`, mealsPerSegment[segmentId]);
              }
            }
            
            // Get baggage for this segment - check different possible structures
            if (fareOptions.baggageOptions) {
              let baggageList: any[] = [];
              
              // Case 1: baggageOptions is directly an array
              if (Array.isArray(fareOptions.baggageOptions)) {
                baggageList = fareOptions.baggageOptions;
              }
              // Case 2: baggageOptions is an object with segmentId as key
              else if (typeof fareOptions.baggageOptions === 'object' && fareOptions.baggageOptions[segmentId]) {
                baggageList = fareOptions.baggageOptions[segmentId];
              }
              // Case 3: baggageOptions is an object with the segmentId as a property
              else if (typeof fareOptions.baggageOptions === 'object') {
                // Look for any array value in the baggageOptions object
                const baggageValues = Object.values(fareOptions.baggageOptions);
                if (baggageValues.length > 0 && Array.isArray(baggageValues[0])) {
                  baggageList = baggageValues[0];
                } else if (baggageValues.length > 0 && typeof baggageValues[0] === 'object') {
                  baggageList = baggageValues;
                }
              }
              
              if (Array.isArray(baggageList) && baggageList.length > 0) {
                baggagePerSegment[segmentId] = baggageList.map((bag: any) => ({
                  code: bag.code || bag.baggageCode || '',
                  amount: bag.amount || bag.price || 0,
                  desc: bag.desc || bag.description || bag.baggageName || '',
                  iswca: bag.iswca || false
                }));
                console.log(`Loaded ${baggageList.length} baggage options for segment ${segmentId}:`, baggagePerSegment[segmentId]);
              }
            }
          }
          
          // Add segment info
          let departureDisplay = 'N/A';
          let arrivalDisplay = 'N/A';
          
          if (typeof flight.departure === 'object' && flight.departure !== null) {
            departureDisplay = flight.departure.airportCode || flight.departure.airportName || 'N/A';
          } else if (typeof flight.departure === 'string') {
            departureDisplay = flight.departure;
          }
          
          if (typeof flight.arrival === 'object' && flight.arrival !== null) {
            arrivalDisplay = flight.arrival.airportCode || flight.arrival.airportName || 'N/A';
          } else if (typeof flight.arrival === 'string') {
            arrivalDisplay = flight.arrival;
          }
          
          const existingSegment = flightSegments.find(s => s.segmentId === segmentId);
          if (!existingSegment) {
            flightSegments.push({
              segmentId: segmentId,
              flightNumber: flight.flightNumber || `Flight ${segmentId}`,
              departure: departureDisplay,
              arrival: arrivalDisplay,
              departureTime: flight.departure?.time,
              arrivalTime: flight.arrival?.time,
            });
          }
        }
      });
    }

    // Also get segments from seatMapData
    if (seatMapData?.data?.flights && Array.isArray(seatMapData.data.flights)) {
      seatMapData.data.flights.forEach((flight: any) => {
        const segmentId = flight.segmentId;
        if (segmentId) {
          segmentIdsSet.add(segmentId);
          
          const existingSegment = flightSegments.find(s => s.segmentId === segmentId);
          if (!existingSegment) {
            let departureDisplay = 'N/A';
            let arrivalDisplay = 'N/A';
            
            if (typeof flight.departure === 'object' && flight.departure !== null) {
              departureDisplay = flight.departure.airportCode || flight.departure.airportName || 'N/A';
            } else if (typeof flight.departure === 'string') {
              departureDisplay = flight.departure;
            }
            
            if (typeof flight.arrival === 'object' && flight.arrival !== null) {
              arrivalDisplay = flight.arrival.airportCode || flight.arrival.airportName || 'N/A';
            } else if (typeof flight.arrival === 'string') {
              arrivalDisplay = flight.arrival;
            }
            
            flightSegments.push({
              segmentId: segmentId,
              flightNumber: flight.flightNumber || `Flight ${segmentId}`,
              departure: departureDisplay,
              arrival: arrivalDisplay,
              departureTime: flight.departure?.time,
              arrivalTime: flight.arrival?.time,
            });
          }
        }
      });
    }

    // Add any remaining segments from meal/baggage options
    Array.from(segmentIdsSet).forEach(segmentId => {
      const existingSegment = flightSegments.find(s => s.segmentId === segmentId);
      if (!existingSegment) {
        flightSegments.push({
          segmentId: segmentId,
          flightNumber: `Flight ${segmentId}`,
          departure: 'N/A',
          arrival: 'N/A',
        });
      }
    });

    // Sort segments by segmentId to maintain consistent order
    flightSegments.sort((a, b) => a.segmentId.localeCompare(b.segmentId));

    if (flightSegments.length === 0) {
      flightSegments.push({
        segmentId: 'SEG1',
        flightNumber: 'Flight 1',
        departure: 'Departure',
        arrival: 'Arrival',
      });
    }

    console.log('Loaded segments:', flightSegments);
    console.log('Meals per segment:', mealsPerSegment);
    console.log('Baggage per segment:', baggagePerSegment);

    setSegments(flightSegments);
    setSegmentMealOptions(mealsPerSegment);
    setSegmentBaggageOptions(baggagePerSegment);

    const initialSelections: SegmentSelections = {};
    flightSegments.forEach(segment => {
      initialSelections[segment.segmentId] = {
        selectedSeats: [],
        selectedSeatPrices: [],
        selectedMeals: {},
        selectedMealsPerTraveler: Array(travelerCount).fill({}),
        selectedBaggage: {},
        selectedBaggagePerTraveler: Array(travelerCount).fill({}),
      };
    });
    setSegmentSelections(initialSelections);
  };

  loadSegments();
}, [travelerCount]); // Add travelerCount as dependency to re-initialize when count changes

  // Load traveler count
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
          totalTravelers = parsedInfo.filter((p: any) => p.age >= 2).length;
        }

        if (totalTravelers === 0) {
          totalTravelers = 1;
        }

        setTravelerCount(totalTravelers);
        setMaxSelections(totalTravelers);
      } catch (error) {
        console.error('Error parsing traveler info:', error);
        setTravelerCount(1);
        setMaxSelections(1);
      }
    } else {
      setTravelerCount(1);
      setMaxSelections(1);
    }
  }, []);

  // Initialize per-traveler arrays for all segments when travelerCount changes
  useEffect(() => {
    if (travelerCount > 0) {
      setSegmentSelections(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(segmentId => {
          updated[segmentId] = {
            ...updated[segmentId],
            selectedMealsPerTraveler: Array(travelerCount).fill({}),
            selectedBaggagePerTraveler: Array(travelerCount).fill({}),
          };
        });
        return updated;
      });
    }
  }, [travelerCount]);

  // Countdown timer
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
      setShowTimerExpiredModal(true);
    }
  }, [timeLeft]);

  // Load seat map data
  useEffect(() => {
    if (seatMapData) {
      console.log('Using seat map data from props:', seatMapData);
      processSeatMapData(seatMapData);
    } else {
      const storedSeatMap = sessionStorage.getItem('seatMapResponse');
      if (storedSeatMap) {
        try {
          const parsedData = JSON.parse(storedSeatMap);
          if (parsedData.data && !parsedData.error) {
            processSeatMapData(parsedData.data);
          }
        } catch (error) {
          console.error('Error parsing stored seat map:', error);
        }
      }
    }
  }, [seatMapData]);

  // Process seat map data for all segments
  const processSeatMapData = (apiResponse: any) => {
    try {
      if (!apiResponse?.data?.flights || !Array.isArray(apiResponse.data.flights)) {
        console.error('Invalid seat map data structure:', apiResponse);
        return;
      }

      const columnMap: { [key: number]: string } = {
        1: 'A', 2: 'B', 3: 'C', 4: 'D', 5: 'E', 6: 'F'
      };

      const seatsBySegment: { [segmentId: string]: Seat[] } = {};

      apiResponse.data.flights.forEach((flight: any) => {
        const segmentId = flight.segmentId;
        const mappedSeats: Seat[] = [];

        if (flight.seatMap?.rows) {
          flight.seatMap.rows.forEach((row: any) => {
            row.seats.forEach((apiSeat: any) => {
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
                isWindow: apiSeat.isWindow || false,
                segmentId: segmentId,
              });
            });
          });

          seatsBySegment[segmentId] = mappedSeats.sort((a, b) => {
            if (a.row !== b.row) return a.row - b.row;
            return a.column.localeCompare(b.column);
          });
        }
      });

      setSegmentSeats(seatsBySegment);
      console.log('Seats loaded for segments:', Object.keys(seatsBySegment));
    } catch (error) {
      console.error('Failed to process seat map data:', error);
    }
  };

  // Check seat availability disclaimer
  useEffect(() => {
    const hasAvailableSeats = currentSeats.some(seat =>
      seat.status === 'available' || seat.status === 'free'
    );
    if (currentSeats.length > 0 && !hasAvailableSeats) {
      setShowSeatDisclaimer(true);
    } else {
      setShowSeatDisclaimer(false);
    }
  }, [currentSeats]);

  const handleTimerExpiredRedirect = () => {
    sessionStorage.removeItem('travelerInfo');
    sessionStorage.removeItem('seatMapResponse');
    sessionStorage.removeItem('priceAvailabilityResponse');
    sessionStorage.removeItem('seatSelection');
    setShowTimerExpiredModal(false);
    navigate('/');
  };

  // Handle seat click with segment awareness
  const handleSeatClick = (seat: Seat) => {
    const segmentId = seat.segmentId || currentSegmentId;
    const segmentSelection = segmentSelections[segmentId] || {
      selectedSeats: [],
      selectedSeatPrices: [],
      selectedMeals: {},
      selectedMealsPerTraveler: Array(travelerCount).fill({}),
      selectedBaggage: {},
      selectedBaggagePerTraveler: Array(travelerCount).fill({}),
    };

    if (seat.status === 'available' || seat.status === 'free' || seat.status === 'selected') {
      const isSelected = segmentSelection.selectedSeats.includes(seat.id);

      if (isSelected) {
        setShowSeatLimitWarning(false);

        setSegmentSelections(prev => ({
          ...prev,
          [segmentId]: {
            ...prev[segmentId],
            selectedSeats: prev[segmentId]?.selectedSeats.filter(id => id !== seat.id) || [],
            selectedSeatPrices: prev[segmentId]?.selectedSeatPrices.filter(item => item.seatId !== seat.id) || [],
          }
        }));

        setSegmentSeats(prev => ({
          ...prev,
          [segmentId]: prev[segmentId]?.map(s => ({
            ...s,
            status: s.id === seat.id ? (s.price === 0 ? 'free' : 'available') : s.status
          })) || []
        }));
      } else {
        if (segmentSelection.selectedSeats.length >= maxSelections) {
          setShowSeatLimitWarning(true);
          setTimeout(() => setShowSeatLimitWarning(false), 3000);
          return;
        }

        setShowSeatLimitWarning(false);

        setSegmentSelections(prev => ({
          ...prev,
          [segmentId]: {
            ...prev[segmentId],
            selectedSeats: [...(prev[segmentId]?.selectedSeats || []), seat.id],
            selectedSeatPrices: [...(prev[segmentId]?.selectedSeatPrices || []), {
              seatId: seat.id,
              price: seat.price || 0,
              segmentId: segmentId,
              seatNumber: seat.id
            }],
          }
        }));

        setSegmentSeats(prev => ({
          ...prev,
          [segmentId]: prev[segmentId]?.map(s => ({
            ...s,
            status: s.id === seat.id ? 'selected' : s.status
          })) || []
        }));
      }
    }
  };

  // Handle meal selection for specific segment and traveler
  const updateMealCount = (mealCode: string, increment: boolean, segmentId: string, travelerIndex: number, price: number) => {
    setSegmentSelections(prev => {
      const currentSegmentSelection = prev[segmentId] || {
        selectedSeats: [],
        selectedSeatPrices: [],
        selectedMeals: {},
        selectedMealsPerTraveler: Array(travelerCount).fill({}),
        selectedBaggage: {},
        selectedBaggagePerTraveler: Array(travelerCount).fill({}),
      };

      const currentTravelerMeals = currentSegmentSelection.selectedMealsPerTraveler[travelerIndex] || {};
      const currentCount = currentTravelerMeals[mealCode] || 0;

      let newTravelerMeals;
      if (increment) {
        newTravelerMeals = { ...currentTravelerMeals, [mealCode]: currentCount + 1 };
      } else {
        if (currentCount <= 1) {
          const { [mealCode]: _, ...rest } = currentTravelerMeals;
          newTravelerMeals = rest;
        } else {
          newTravelerMeals = { ...currentTravelerMeals, [mealCode]: currentCount - 1 };
        }
      }

      const newMealsPerTraveler = [...currentSegmentSelection.selectedMealsPerTraveler];
      newMealsPerTraveler[travelerIndex] = newTravelerMeals;

      const overallMeals: { [key: string]: number } = {};
      newMealsPerTraveler.forEach(travelerMeal => {
        Object.entries(travelerMeal).forEach(([id, count]) => {
          overallMeals[id] = (overallMeals[id] || 0) + (count as number);
        });
      });

      return {
        ...prev,
        [segmentId]: {
          ...currentSegmentSelection,
          selectedMeals: overallMeals,
          selectedMealsPerTraveler: newMealsPerTraveler,
        }
      };
    });
  };

  // Handle baggage selection for specific segment and traveler
  const updateBaggageCount = (baggageCode: string, increment: boolean, segmentId: string, travelerIndex: number, price: number) => {
    setSegmentSelections(prev => {
      const currentSegmentSelection = prev[segmentId] || {
        selectedSeats: [],
        selectedSeatPrices: [],
        selectedMeals: {},
        selectedMealsPerTraveler: Array(travelerCount).fill({}),
        selectedBaggage: {},
        selectedBaggagePerTraveler: Array(travelerCount).fill({}),
      };

      const currentTravelerBaggage = currentSegmentSelection.selectedBaggagePerTraveler[travelerIndex] || {};
      const currentCount = currentTravelerBaggage[baggageCode] || 0;

      const travelerTotal = Object.values(currentTravelerBaggage).reduce((sum, count) => sum + (count as number), 0);

      let newTravelerBaggage;
      if (increment) {
        if (travelerTotal >= 1) {
          setShowBaggageLimitWarning(true);
          setTimeout(() => setShowBaggageLimitWarning(false), 3000);
          return prev;
        }
        newTravelerBaggage = { ...currentTravelerBaggage, [baggageCode]: currentCount + 1 };
      } else {
        if (currentCount <= 1) {
          const { [baggageCode]: _, ...rest } = currentTravelerBaggage;
          newTravelerBaggage = rest;
        } else {
          newTravelerBaggage = { ...currentTravelerBaggage, [baggageCode]: currentCount - 1 };
        }
      }

      const newBaggagePerTraveler = [...currentSegmentSelection.selectedBaggagePerTraveler];
      newBaggagePerTraveler[travelerIndex] = newTravelerBaggage;

      const overallBaggage: { [key: string]: number } = {};
      newBaggagePerTraveler.forEach(travelerBag => {
        Object.entries(travelerBag).forEach(([id, count]) => {
          overallBaggage[id] = (overallBaggage[id] || 0) + (count as number);
        });
      });

      return {
        ...prev,
        [segmentId]: {
          ...currentSegmentSelection,
          selectedBaggage: overallBaggage,
          selectedBaggagePerTraveler: newBaggagePerTraveler,
        }
      };
    });
  };

  // Calculate total for a specific segment
  // Calculate total for a specific segment
const calculateSegmentTotal = (segmentId: string) => {
  const selection = segmentSelections[segmentId];
  if (!selection) return 0;

  const seatTotal = selection.selectedSeatPrices.reduce((sum, item) => sum + item.price, 0);

  // Get segment-specific meal and baggage options
  const segmentMeals = segmentMealOptions[segmentId] || [];
  const segmentBaggage = segmentBaggageOptions[segmentId] || [];

  // Calculate meal total for this segment using segment-specific options
  let mealTotal = 0;
  Object.entries(selection.selectedMeals).forEach(([mealCode, quantity]) => {
    const meal = segmentMeals.find(m => m.code === mealCode);
    if (meal) {
      mealTotal += (meal.amount || 0) * (quantity as number);
    }
  });

  // Calculate baggage total for this segment using segment-specific options
  let baggageTotal = 0;
  Object.entries(selection.selectedBaggage).forEach(([bagCode, quantity]) => {
    const bag = segmentBaggage.find(b => b.code === bagCode);
    if (bag) {
      baggageTotal += (bag.amount || 0) * (quantity as number);
    }
  });

  return seatTotal + mealTotal + baggageTotal;
};

  // Build travelers array with segment-specific SSR selections
  const buildTravelersArray = (): any[] => {
    const travelers: any[] = [];

    for (let i = 0; i < travelerCount; i++) {
      const ssrSelections: {
        seat?: Array<{ segmentId: string; code: string }>;
        baggage?: Array<{ segmentId: string; code: string }>;
        meal?: Array<{ segmentId: string; code: string }>;
      } = {};

      const seatSelections: Array<{ segmentId: string; code: string }> = [];
      segments.forEach(segment => {
        const segmentSelection = segmentSelections[segment.segmentId];
        const seatId = segmentSelection?.selectedSeats[i];
        if (seatId) {
          seatSelections.push({
            segmentId: segment.segmentId,
            code: seatId
          });
        }
      });
      if (seatSelections.length > 0) {
        ssrSelections.seat = seatSelections;
      }

      const mealSelections: Array<{ segmentId: string; code: string }> = [];
      segments.forEach(segment => {
        const segmentSelection = segmentSelections[segment.segmentId];
        const travelerMeals = segmentSelection?.selectedMealsPerTraveler[i] || {};
        Object.entries(travelerMeals).forEach(([mealCode, quantity]) => {
          for (let q = 0; q < (quantity as number); q++) {
            mealSelections.push({
              segmentId: segment.segmentId,
              code: mealCode
            });
          }
        });
      });
      if (mealSelections.length > 0) {
        ssrSelections.meal = mealSelections;
      }

      const baggageSelections: Array<{ segmentId: string; code: string }> = [];
      segments.forEach(segment => {
        const segmentSelection = segmentSelections[segment.segmentId];
        const travelerBaggage = segmentSelection?.selectedBaggagePerTraveler[i] || {};
        Object.entries(travelerBaggage).forEach(([bagCode, quantity]) => {
          for (let q = 0; q < (quantity as number); q++) {
            baggageSelections.push({
              segmentId: segment.segmentId,
              code: bagCode
            });
          }
        });
      });
      if (baggageSelections.length > 0) {
        ssrSelections.baggage = baggageSelections;
      }

      let travelerBase = {};
      if (travelerInfo?.travelers && Array.isArray(travelerInfo.travelers)) {
        travelerBase = travelerInfo.travelers[i] || {};
      } else {
        const adults = parseInt(travelerInfo?.travelers?.adults) || 0;
        const children = parseInt(travelerInfo?.travelers?.children) || 0;
        if (i < adults) {
          travelerBase = {
            type: 'adult',
            title: travelerInfo?.[`adultsTitle${i + 1}`] || 'Mr',
            firstName: travelerInfo?.[`adultsFirstName${i + 1}`] || '',
            lastName: travelerInfo?.[`adultsLastName${i + 1}`] || '',
            dateOfBirth: travelerInfo?.[`adultsDob${i + 1}`] || '',
            pnum: travelerInfo?.[`adultsPnum${i + 1}`] || '',
            ed: travelerInfo?.[`adultsEd${i + 1}`] || '',
            pnat: travelerInfo?.[`adultsNationality${i + 1}`] || 'IN',
            pid: travelerInfo?.[`adultsPid${i + 1}`] || '',
            di: travelerInfo?.[`adultsDi${i + 1}`] || '',
          };
        } else {
          const childIndex = i - adults + 1;
          travelerBase = {
            type: 'child',
            title: travelerInfo?.[`childrenTitle${childIndex}`] || 'Master',
            firstName: travelerInfo?.[`childrenFirstName${childIndex}`] || '',
            lastName: travelerInfo?.[`childrenLastName${childIndex}`] || '',
            dateOfBirth: travelerInfo?.[`childrenDob${childIndex}`] || '',
            pnum: travelerInfo?.[`childrenPnum${childIndex}`] || '',
            ed: travelerInfo?.[`childrenEd${childIndex}`] || '',
            pnat: travelerInfo?.[`childrenNationality${childIndex}`] || 'IN',
            pid: travelerInfo?.[`childrenPid${childIndex}`] || '',
            di: travelerInfo?.[`childrenDi${childIndex}`] || '',
          };
        }
      }

      travelers.push({
        ...travelerBase,
        ...(Object.keys(ssrSelections).length > 0 && { ssrSelections })
      });
    }

    return travelers;
  };

  const handleContinue = async () => {
  let totalSeatsSelected = 0;
  segments.forEach(segment => {
    const segmentSelection = segmentSelections[segment.segmentId];
    totalSeatsSelected += segmentSelection?.selectedSeats.length || 0;
  });

  const expectedTotalSeats = travelerCount * segments.length;
  if (totalSeatsSelected < expectedTotalSeats) {
    alert(`Please select seats for all travelers on all flights. Need ${expectedTotalSeats} seat(s) total, selected ${totalSeatsSelected}`);
    return;
  }

  setIsProcessing(true);
  setBookingError(null);

  try {
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
    const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');

    const bookingId = seatMapData?.data?.bookingId || priceData?.data?.bookingId || '';
    
    // Calculate base total from price data
    const baseTotal = priceData?.data?.totalPrice?.totalFare || 0;

    // Calculate total addons across all segments
    let totalAddons = 0;
    segments.forEach(segment => {
      totalAddons += calculateSegmentTotal(segment.segmentId);
    });

    // Calculate total WITHOUT markup for createInstantBooking
    const totalWithoutMarkup = baseTotal + totalAddons;
    
    // Calculate total WITH markup for getBookingDetails
    const totalWithMarkup = totalWithoutMarkup + (makedPrice || 0);

    const contactDetails = travelerInfo?.contactDetails || {};
    const deliveryPhone = contactDetails.mobileNumber
      ? (contactDetails.countryCode || '') + contactDetails.mobileNumber
      : (travelerInfo?.phone || '');

    const travelers = buildTravelersArray();

    // ========== API 1: CREATE INSTANT BOOKING ==========
    // Send total WITHOUT markup
    const bookingPayload = {
      bookingId,
      totalAmount: totalWithoutMarkup, // Send amount WITHOUT markup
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

    console.log('📤 CREATE INSTANT BOOKING (without markup):', {
      bookingId,
      totalAmount: totalWithoutMarkup,
      markupPrice: makedPrice,
      totalWithMarkup: totalWithMarkup
    });

    sessionStorage.setItem('seatSelection', JSON.stringify({
      segments,
      segmentSelections,
      class: selectedClass,
      totalWithMarkup,
      totalWithoutMarkup,
      segmentMealOptions,
      segmentBaggageOptions,
    }));

    const response = await createInstantBooking(bookingPayload);
    console.log('✅ Create instant booking response:', response);
    sessionStorage.setItem('bookingResponse', JSON.stringify(response));

    // ========== API 2: GET BOOKING DETAILS ==========
    // Send total WITH markup
    try {
      const priceId = priceData?.data?.priceId ||
        priceData?.data?.priceIds?.[0] ||
        (priceData?.data?.flights?.[0]?.fareOptions?.[0]?.fareId) ||
        '';

      console.log('📤 GET BOOKING DETAILS (with markup):', {
        bookingId,
        paymentAmount: totalWithMarkup,
        markupPrice: makedPrice,
        totalWithoutMarkup: totalWithoutMarkup
      });

      const bookingDetailsPayload = {
        bookingId,
        status: "CONFIRMED",
        paymentInfos: [{ amount: totalWithMarkup, priceId: priceId }], // Send amount WITH markup
        markupPrice: makedPrice || 0,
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
          ssrBaggageInfos: t.ssrSelections?.baggage?.map((b: any) => ({ key: b.segmentId, code: b.code })) || [],
          ssrMealInfos: t.ssrSelections?.meal?.map((m: any) => ({ key: m.segmentId, code: m.code })) || [],
          ssrSeatInfos: t.ssrSelections?.seat?.map((s: any) => ({ key: s.segmentId, code: s.code })) || []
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

      await getBookingDetails(bookingDetailsPayload);
      console.log('✅ Booking details API successful with markup price:', makedPrice);

    } catch (err) {
      console.warn("Booking details API failed, continuing to confirmation:", err);
      // Don't throw error, just log it
    }

    // Navigate to confirmation page
    if (onContinue) {
      onContinue();
    } else {
      navigate('/booking-confirmation', {
        state: {
          bookingData: response,
          bookingId,
          totalAmount: totalWithMarkup, // Send total with markup to confirmation page
          totalWithoutMarkup: totalWithoutMarkup, // Also send without markup for reference
          segments,
          segmentSelections,
          markupPrice: makedPrice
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
    } else if (error.response?.data?.errors?.[0]?.message) {
      errorMessage = error.response.data.errors[0].message;
    }

    setBookingError(errorMessage);
  } finally {
    setIsProcessing(false);
  }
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

  // Group seats by row
  const seatsByRow = currentSeats.reduce((acc, seat) => {
    if (!acc[seat.row]) {
      acc[seat.row] = [];
    }
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<number, Seat[]>);

  const steps = [
    { id: 1, name: 'Flights' },
    { id: 2, name: 'Traveller Information' },
    { id: 3, name: 'Seat & Meal' },
    { id: 4, name: 'Payment method' },
    { id: 5, name: 'Booking Confirmed' },
  ];

  const currentStep = 3;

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

            {/* Segment Tabs */}
            <div className="mb-6">
              <div className="flex gap-3 overflow-x-auto pb-2">
                {segments.map((segment, index) => {
                  const segmentSelection = segmentSelections[segment.segmentId];
                  const seatsSelected = segmentSelection?.selectedSeats.length || 0;
                  const mealsSelected = Object.values(segmentSelection?.selectedMeals || {}).reduce((sum, count) => sum + (count as number), 0);
                  const baggageSelected = Object.values(segmentSelection?.selectedBaggage || {}).reduce((sum, count) => sum + (count as number), 0);

                  const departureDisplay = typeof segment.departure === 'string' ? segment.departure : 'N/A';
                  const arrivalDisplay = typeof segment.arrival === 'string' ? segment.arrival : 'N/A';

                  return (
                    <button
                      key={segment.segmentId}
                      onClick={() => {
                        setSelectedSegmentIndex(index);
                        setSelectedTravelerForAddons(0);
                      }}
                      className={`px-5 py-3 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedSegmentIndex === index
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-200'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                        }`}
                    >
                      <div className="flex flex-col items-start">
                        <div className="flex items-center gap-2">
                          <Plane className="w-4 h-4" />
                          <span className="font-bold">{segment.flightNumber}</span>
                        </div>
                        <div className="text-xs mt-1 opacity-80">
                          {departureDisplay} → {arrivalDisplay}
                        </div>
                        <div className="flex gap-2 mt-1 text-xs">
                          <span className={`${seatsSelected === travelerCount ? 'text-green-300' : 'text-white/70'}`}>
                            🪑 {seatsSelected}/{travelerCount}
                          </span>
                          {mealsSelected > 0 && <span>🍽️ {mealsSelected}</span>}
                          {baggageSelected > 0 && <span>🧳 {baggageSelected}</span>}
                        </div>
                        <div className="text-[10px] mt-0.5 opacity-70">
                          ID: {segment.segmentId}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Flight Info for Current Segment */}
            {currentSegment && (
              <div className="mb-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-blue-900">{currentSegment.flightNumber}</div>
                    <div className="text-sm text-blue-700">
                      {currentSegment.departure} → {currentSegment.arrival}
                    </div>
                    <div className="text-xs text-blue-500 mt-1">
                      Segment ID: {currentSegment.segmentId}
                    </div>
                    {currentSegment.departureTime && currentSegment.arrivalTime && (
                      <div className="text-xs text-blue-600 mt-1">
                        {currentSegment.departureTime} - {currentSegment.arrivalTime}
                      </div>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-blue-800">
                    Segment {selectedSegmentIndex + 1} of {segments.length}
                  </div>
                </div>
              </div>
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
                {currentSelections.selectedSeats.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full text-xs">
                    {currentSelections.selectedSeats.length}/{travelerCount}
                  </span>
                )}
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
                {Object.values(currentSelections.selectedBaggage).reduce((sum, count) => sum + (count as number), 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full text-xs">
                    {Object.values(currentSelections.selectedBaggage).reduce((sum, count) => sum + (count as number), 0)}
                  </span>
                )}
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
                {Object.values(currentSelections.selectedMeals).reduce((sum, count) => sum + (count as number), 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full text-xs">
                    {Object.values(currentSelections.selectedMeals).reduce((sum, count) => sum + (count as number), 0)}
                  </span>
                )}
              </button>

              <button className="ml-auto text-blue-600 hover:text-blue-700 text-sm font-medium">
                Skip to Payment &gt;
              </button>
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Seat Tab */}
              {activeSubTab === 'seat' && (
                <div>
                  {showSeatLimitWarning && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        You can only select up to {maxSelections} seat(s) for {travelerCount} traveler(s) on this flight.
                      </p>
                    </div>
                  )}

                  {currentSelections.selectedSeats.length > 0 && currentSelections.selectedSeats.length < travelerCount && (
                    <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        Please select {travelerCount - currentSelections.selectedSeats.length} more seat(s) for the remaining traveler(s) on this flight.
                      </p>
                    </div>
                  )}

                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Select seats for {travelerCount} traveler(s) on this flight. Selected: {currentSelections.selectedSeats.length} / {travelerCount}
                    </p>
                  </div>

                  {!showSeatDisclaimer && currentSeats.length > 0 ? (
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
                  ) : (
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

              {/* Baggage Tab - Display segment-specific baggage options */}
              {activeSubTab === 'baggage' && (
                <div className="space-y-3">
                  <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm text-purple-700 flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span className="font-medium">Baggage Selection for {currentSegment?.flightNumber} (Segment ID: {currentSegmentId})</span>
                    </p>
                  </div>

                  {!hasBaggageForCurrentSegment ? (
                    <div className="p-8 text-center">
                      <div className="mb-4">
                        <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-amber-600" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No Baggage Options Available</h3>
                      <p className="text-gray-600 mb-4">
                        No baggage pre-selection options available for this flight segment.
                        Standard baggage allowance applies as per your ticket.
                      </p>
                    </div>
                  ) : currentSegmentBaggage.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="animate-pulse">
                        <div className="mx-auto w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-40 mx-auto mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-48 mx-auto"></div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {showBaggageLimitWarning && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg animate-pulse">
                          <p className="text-sm text-red-600 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Maximum 1 baggage item per traveler allowed.
                          </p>
                        </div>
                      )}

                      {travelerCount > 1 && (
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                          {Array.from({ length: travelerCount }, (_, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedTravelerForAddons(i)}
                              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForAddons === i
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

                      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                        <p className="text-sm text-blue-700 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium">Traveler {selectedTravelerForAddons + 1} on {currentSegment?.flightNumber}:</span>
                          <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold ml-2">
                            {Object.values(currentSelections.selectedBaggagePerTraveler[selectedTravelerForAddons] || {}).reduce((sum, count) => sum + (count as number), 0)}
                          </span>
                          <span>/ 1 item selected</span>
                        </p>
                      </div>

                      {currentSegmentBaggage.map((baggage) => {
                        const quantity = currentSelections.selectedBaggagePerTraveler[selectedTravelerForAddons]?.[baggage.code] || 0;
                        const pricePerItem = baggage.amount || 0;
                        const isSelected = quantity > 0;
                        const travelerHasReachedLimit = Object.values(currentSelections.selectedBaggagePerTraveler[selectedTravelerForAddons] || {}).reduce((sum, count) => sum + (count as number), 0) >= 1;

                        const handleAdd = () => updateBaggageCount(baggage.code, true, currentSegmentId, selectedTravelerForAddons, pricePerItem);
                        const handleRemove = () => updateBaggageCount(baggage.code, false, currentSegmentId, selectedTravelerForAddons, pricePerItem);

                        return (
                          <div
                            key={baggage.code}
                            className={`group relative flex items-center justify-between p-5 border-2 rounded-xl transition-all duration-300 hover:shadow-lg ${isSelected
                              ? 'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md'
                              : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'
                              }`}
                          >
                            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all duration-300 ${isSelected ? 'bg-gradient-to-b from-orange-500 to-amber-500' : 'bg-transparent'}`}></div>

                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${isSelected
                                ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md'
                                : 'bg-orange-100 text-orange-600 group-hover:scale-110 group-hover:bg-orange-200'
                                }`}>
                                <Package className="w-7 h-7" />
                              </div>
                              <div>
                                <div className="font-bold text-gray-900 text-lg">{baggage.desc}</div>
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
                                <div className="text-xs text-gray-400 mt-1">
                                  Code: {baggage.code}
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
                                      onClick={handleRemove}
                                      className="relative w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 active:scale-95"
                                      title="Remove"
                                    >
                                      <span className="text-xl font-light">×</span>
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={handleAdd}
                                  disabled={travelerHasReachedLimit}
                                  className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-300 transform hover:scale-110 active:scale-95 ${!travelerHasReachedLimit
                                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600 shadow-lg hover:shadow-xl'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                                  title="Add"
                                >
                                  <span className="relative z-10">+</span>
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

                      {travelerCount > 1 && (
                        <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl">
                          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                            Summary by Traveler - {currentSegment?.flightNumber}
                          </h4>
                          <div className="space-y-3">
                            {Array.from({ length: travelerCount }, (_, i) => {
                              const itemCount = Object.values(currentSelections.selectedBaggagePerTraveler[i] || {}).reduce((sum, count) => sum + (count as number), 0);
                              return (
                                <div key={i} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTravelerForAddons === i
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

              {/* Meal Tab - Display segment-specific meal options */}
              {activeSubTab === 'meal' && (
                <div className="space-y-3">
                  <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm text-purple-700 flex items-center gap-2">
                      <Utensils className="w-4 h-4" />
                      <span className="font-medium">Meal Selection for {currentSegment?.flightNumber} (Segment ID: {currentSegmentId})</span>
                    </p>
                  </div>

                  {!hasMealsForCurrentSegment ? (
                    <div className="p-8 text-center">
                      <div className="mb-4">
                        <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                          <Utensils className="w-8 h-8 text-amber-600" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No Meal Options Available</h3>
                      <p className="text-gray-600 mb-4">
                        No meal pre-selection options available for this flight segment.
                        Meal service may be available during the flight.
                      </p>
                    </div>
                  ) : currentSegmentMeals.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="animate-pulse">
                        <div className="mx-auto w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-32 mx-auto mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-48 mx-auto"></div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                        <p className="text-sm text-blue-700 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium">Selected meals for {currentSegment?.flightNumber}:</span>
                          <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold">
                            {Object.values(currentSelections.selectedMeals).reduce((sum, count) => sum + (count as number), 0)}
                          </span>
                          <span>item(s)</span>
                        </p>
                      </div>

                      {travelerCount > 1 && (
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                          {Array.from({ length: travelerCount }, (_, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedTravelerForAddons(i)}
                              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForAddons === i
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

                      {travelerCount > 1 && (
                        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                          <p className="text-sm text-blue-700 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">Traveler {selectedTravelerForAddons + 1} on {currentSegment?.flightNumber}:</span>
                            <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold ml-2">
                              {Object.values(currentSelections.selectedMealsPerTraveler[selectedTravelerForAddons] || {}).reduce((sum, count) => sum + (count as number), 0)}
                            </span>
                            <span>item(s) selected</span>
                          </p>
                        </div>
                      )}

                      {currentSegmentMeals.map((meal) => {
                        const quantity = currentSelections.selectedMealsPerTraveler[selectedTravelerForAddons]?.[meal.code] || 0;
                        const pricePerItem = meal.amount || 0;
                        const isSelected = quantity > 0;
                        const isFree = pricePerItem === 0;

                        const handleAdd = () => updateMealCount(meal.code, true, currentSegmentId, selectedTravelerForAddons, pricePerItem);
                        const handleRemove = () => updateMealCount(meal.code, false, currentSegmentId, selectedTravelerForAddons, pricePerItem);

                        return (
                          <div
                            key={meal.code}
                            className={`group relative flex items-center justify-between p-5 border-2 rounded-xl transition-all duration-300 hover:shadow-lg ${isSelected
                              ? isFree
                                ? 'border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md'
                                : 'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md'
                              : isFree
                                ? 'border-gray-200 hover:border-green-200 hover:bg-green-50/30'
                                : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'
                              }`}
                          >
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
                                <div className="font-bold text-gray-900 text-lg">{meal.desc}</div>
                                <div className="text-sm text-gray-600 flex items-center gap-2">
                                  <span className={`font-medium ${isFree ? 'text-green-600' : ''}`}>
                                    {isFree ? 'Free' : `INR ${pricePerItem}`}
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
                                <div className="text-xs text-gray-400 mt-1">
                                  Code: {meal.code}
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
                                    onClick={handleRemove}
                                    className="relative w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 active:scale-95"
                                    title="Remove"
                                  >
                                    <span className="text-xl font-light">×</span>
                                  </button>
                                </>
                              )}
                              <button
                                onClick={handleAdd}
                                className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-lg hover:shadow-xl ${isFree
                                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600'
                                  : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600'
                                  }`}
                                title="Add"
                              >
                                <span className="relative z-10">+</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {travelerCount > 1 && (
                        <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl">
                          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                            Summary by Traveler - {currentSegment?.flightNumber}
                          </h4>
                          <div className="space-y-3">
                            {Array.from({ length: travelerCount }, (_, i) => {
                              const itemCount = Object.values(currentSelections.selectedMealsPerTraveler[i] || {}).reduce((sum, count) => sum + (count as number), 0);
                              return (
                                <div key={i} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTravelerForAddons === i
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
            </div>
          </div>

          {/* Right Side - Summary and Legend */}
          <div className="w-96">
            {/* Selected Seat Display */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-900 mb-2">
                  {currentSelections.selectedSeats.length > 0 ? currentSelections.selectedSeats.join(', ') : '—'}
                </div>
                <div className="text-sm text-gray-600">
                  {currentSelections.selectedSeats.length === 1 ? 'Selected Seat' : 'Selected Seats'} - {currentSegment?.flightNumber || 'Flight'}
                </div>
                {currentSelections.selectedSeats.length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    Total: {currentSelections.selectedSeats.length} seat{currentSelections.selectedSeats.length > 1 ? 's' : ''}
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
                const baseTotal = pricing?.totalPrice?.totalFare || 0;

                let totalAddons = 0;
                segments.forEach(segment => {
                  totalAddons += calculateSegmentTotal(segment.segmentId);
                });

                const serviceTax = pricing?.totalPrice?.breakdown?.serviceTax || 0;
                const otherTax = pricing?.totalPrice?.breakdown?.otherTax || 0;
                const totalWithAddons = baseTotal + totalAddons;
                const totalWithMarkup = totalWithAddons + (makedPrice || 0);

                return (
                  <>
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Base Fare ({selectedClass.charAt(0).toUpperCase() + selectedClass.slice(1)})</span>
                        <span className="text-gray-900">INR {baseTotal.toFixed(2)}</span>
                      </div>

                      {/* Per-segment breakdown */}
                      <div className="pl-4 space-y-2 border-l-2 border-blue-200">
                        {segments.map(segment => {
                          const segTotal = calculateSegmentTotal(segment.segmentId);
                          const segSelection = segmentSelections[segment.segmentId];
                          const seatTotal = segSelection?.selectedSeatPrices.reduce((sum, item) => sum + item.price, 0) || 0;

                          let mealTotal = 0;
                          Object.entries(segSelection?.selectedMeals || {}).forEach(([mealCode, quantity]) => {
                            const meal = segmentMealOptions[segment.segmentId]?.find(m => m.code === mealCode);
                            if (meal) {
                              mealTotal += (meal.amount || 0) * (quantity as number);
                            }
                          });

                          let baggageTotal = 0;
                          Object.entries(segSelection?.selectedBaggage || {}).forEach(([bagCode, quantity]) => {
                            const bag = segmentBaggageOptions[segment.segmentId]?.find(b => b.code === bagCode);
                            if (bag) {
                              baggageTotal += (bag.amount || 0) * (quantity as number);
                            }
                          });

                          return segTotal > 0 ? (
                            <div key={segment.segmentId} className="text-xs">
                              <div className="font-semibold text-gray-700">{segment.flightNumber}</div>
                              <div className="flex justify-between text-gray-500">
                                <span>Addons</span>
                                <span>INR {segTotal.toFixed(2)}</span>
                              </div>
                              {seatTotal > 0 && (
                                <div className="flex justify-between pl-4">
                                  <span>Seats</span>
                                  <span>INR {seatTotal.toFixed(2)}</span>
                                </div>
                              )}
                              {mealTotal > 0 && (
                                <div className="flex justify-between pl-4">
                                  <span>Meals</span>
                                  <span>INR {mealTotal.toFixed(2)}</span>
                                </div>
                              )}
                              {baggageTotal > 0 && (
                                <div className="flex justify-between pl-4">
                                  <span>Baggage</span>
                                  <span>INR {baggageTotal.toFixed(2)}</span>
                                </div>
                              )}
                            </div>
                          ) : null;
                        })}
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Insurance</span>
                        <span className="text-gray-900">INR 0.00</span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Service Tax</span>
                        <span className="text-gray-900">INR {serviceTax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Other Tax</span>
                        <span className="text-gray-900">INR {otherTax.toFixed(2)}</span>
                      </div>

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
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                              setMakedPrice(value === '' ? 0 : parseFloat(value));
                            }
                          }}
                          className="w-32 px-3 py-1.5 text-right border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-lg font-bold text-gray-900">Total Amount</span>
                        <span className="text-2xl font-bold text-blue-600">
                          INR {totalWithMarkup.toFixed(2)}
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

      {/* Timer Expired Modal */}
      {showTimerExpiredModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100 mb-4">
                <svg className="h-10 w-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Session Expired</h3>
              <p className="text-gray-600 mb-6">
                Your booking session has expired due to inactivity.
                Please start your booking again to continue.
              </p>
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