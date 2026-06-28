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
import { getSeatDetails, getMealsAndBaggages, initLocalBooking } from '@/api/flightService.api';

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
  IsRefundableSegment?: boolean;
  NumberOfStops?: number;
  TotalPriceList?: any[];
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

interface SelectedItem {
  segmentId: string;
  code: string;
  price: number;
  description?: string;
}

interface SelectedSeatItem extends SelectedItem {
  seatNo: string;
  isLegroom?: boolean;
  isAisle?: boolean;
  isExitRow?: boolean;
}

const MobileAncillaryDetailsPage: React.FC<FlightDetailsPageProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mealOptions, setMealOptions] = useState<SSRItem[]>([]);
  const [baggageOptions, setBaggageOptions] = useState<SSRItem[]>([]);
  const [flightDetails, setFlightDetails] = useState<any>(null);
  const [tripType, setTripType] = useState<'oneway' | 'roundtrip' | 'multicity'>('oneway');
  const [flightSegments, setFlightSegments] = useState<any[]>([]);
  const [priceInfo, setPriceInfo] = useState<any>(null);
  const [adultCount, setAdultCount] = useState(1);
  const [openSections, setOpenSections] = useState<string[]>(['flight']);
  const [segmentIds, setSegmentIds] = useState<string[]>([]);

  const [selectedBaggage, setSelectedBaggage] = useState<{ [key: string]: SelectedItem | null }>({});
  const [selectedMeals, setSelectedMeals] = useState<{ [key: string]: SelectedItem | null }>({});
  const [selectedSeats, setSelectedSeats] = useState<{ [key: string]: SelectedSeatItem | null }>({});
  const [activePassenger, setActivePassenger] = useState<number>(0);

  const [seatData, setSeatData] = useState<SeatResponse | null>(null);
  const [ancillaryData, setAncillaryData] = useState<AncillaryResponse | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [seatList, setSeatList] = useState<{ [segmentId: string]: SeatInfo[] }>({});
  const [segmentMealOptions, setSegmentMealOptions] = useState<{ [segmentId: string]: SSRItem[] }>({});
  const [segmentBaggageOptions, setSegmentBaggageOptions] = useState<{ [segmentId: string]: SSRItem[] }>({});
  const [baggageSegmentIndex, setBaggageSegmentIndex] = useState<number>(0);
  const [mealSegmentIndex, setMealSegmentIndex] = useState<number>(0);
  const [seatSegmentIndex, setSeatSegmentIndex] = useState<number>(0);

  const [travelers, setTravelers] = useState<TravelerFormData[]>([]);
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [showGST, setShowGST] = useState(false);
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
  const [nameErrors, setNameErrors] = useState<{ [key: string]: string }>({});
  const [bookingId, setBookingId] = useState<string>('');

  useEffect(() => {
    const sectionsToKeepOpen = ['baggage', 'seat', 'meals'];
    const updatedSections = [...openSections];
    let hasChanges = false;

    sectionsToKeepOpen.forEach(section => {
      if (!updatedSections.includes(section)) {
        updatedSections.push(section);
        hasChanges = true;
      }
    });

    if (hasChanges) {
      setOpenSections(updatedSections);
    }
  }, [activePassenger]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const reviewDataStr = sessionStorage.getItem('reviewData');
        if (reviewDataStr) {
          const data = JSON.parse(reviewDataStr);
          setReviewData(data);

          const sessionId = data?.data?.sessionId;
          const bookingIdFromStorage = data?.data?.mappedData?.bookingId;
          setBookingId(bookingIdFromStorage);

          console.log('📦 Review Data Loaded:', data);
          console.log('🔑 Session ID:', sessionId);
          console.log('🎫 Booking ID:', bookingIdFromStorage);

          // Get ALL TripInformation (not just first)
          const tripInfoArray = data?.data?.mappedData?.TripInformation || [];
          const segmentIdsArray: string[] = [];
          const allSegments: any[] = [];

          // Determine trip type
          let tripTypeDetected: 'oneway' | 'roundtrip' | 'multicity' = 'oneway';

          // Process all trips and their segments
          tripInfoArray.forEach((trip: any, tripIndex: number) => {
            const segmentInfoArray = trip.SegmentInformation || [];

            // Detect trip type based on number of trips/segments
            if (tripInfoArray.length > 1) {
              tripTypeDetected = 'multicity';
            } else if (segmentInfoArray.length > 1) {
              // Check if it's a round trip (returning to origin)
              const firstSeg = segmentInfoArray[0];
              const lastSeg = segmentInfoArray[segmentInfoArray.length - 1];
              const origin = firstSeg.DepartureAirport?.city;
              const destination = lastSeg.ArrivalAirport?.city;
              if (origin === destination && segmentInfoArray.length === 2) {
                tripTypeDetected = 'roundtrip';
              } else {
                tripTypeDetected = 'multicity';
              }
            }

            segmentInfoArray.forEach((segmentInfo: SegmentInfo, index: number) => {
              const segId = segmentInfo.SegmentID || `SEG${tripIndex}_${index + 1}`;
              segmentIdsArray.push(segId);

              // Create segment object
              const segment = {
                id: segId,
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
                baggage: segmentInfo.TotalPriceList?.[0]?.FareDetails?.AdultFare?.BaggageInfo?.ClassCode || '7 Kg',
                checkIn: segmentInfo.TotalPriceList?.[0]?.FareDetails?.AdultFare?.BaggageInfo?.CheckInBaggage || '15 Kg',
                duration: segmentInfo.Duration || 0,
                stops: segmentInfo.NumberOfStops || 0,
                fromAirportCode: segmentInfo.DepartureAirport?.AirlineCode || '',
                toAirportCode: segmentInfo.ArrivalAirport?.AirlineCode || '',
                departureAirport: segmentInfo.DepartureAirport,
                arrivalAirport: segmentInfo.ArrivalAirport,
                segmentInfo: segmentInfo
              };

              allSegments.push(segment);

              // Keep first segment for backward compatibility
              if (tripIndex === 0 && index === 0) {
                setFlightDetails(segment);
              }
            });
          });

          // Store all segments and trip type
          setFlightSegments(allSegments);
          setTripType(tripTypeDetected);
          setSegmentIds(segmentIdsArray);

          console.log('🛫 All Segments:', allSegments);
          console.log('📊 Trip Type:', tripTypeDetected);

          const searchQuery = data?.data?.mappedData?.searchQuery;
          if (searchQuery?.paxInfo) {
            const adultCount = searchQuery.paxInfo.AdultFare || searchQuery.paxInfo.ADULT || 0;
            const childCount = searchQuery.paxInfo.ChildFare || searchQuery.paxInfo.CHILD || 0;
            const infantCount = searchQuery.paxInfo.INFANT || searchQuery.paxInfo.infant || 0;
            const totalCount = adultCount + childCount + infantCount;

            setAdultCount(totalCount);

            const baggageObj: { [key: string]: SelectedItem | null } = {};
            const mealsObj: { [key: string]: SelectedItem | null } = {};
            const seatsObj: { [key: string]: SelectedSeatItem | null } = {};
            for (let i = 0; i < totalCount; i++) {
              baggageObj[`P${i + 1}`] = null;
              mealsObj[`P${i + 1}`] = null;
              seatsObj[`P${i + 1}`] = null;
            }
            setSelectedBaggage(baggageObj);
            setSelectedMeals(mealsObj);
            setSelectedSeats(seatsObj);

            const initialTravelers: TravelerFormData[] = [];
            // Add adults
            for (let i = 0; i < adultCount; i++) {
              initialTravelers.push({
                type: 'ADULT',
                title: 'Mr',
                firstName: '',
                lastName: '',
                dateOfBirth: '',
                passportNumber: '',
                passportNationality: '',
                passportIssueDate: '',
                passportExpiryDate: ''
              });
            }
            // Add children
            for (let i = 0; i < childCount; i++) {
              initialTravelers.push({
                type: 'CHILD',
                title: 'Master',
                firstName: '',
                lastName: '',
                dateOfBirth: '',
                passportNumber: '',
                passportNationality: '',
                passportIssueDate: '',
                passportExpiryDate: ''
              });
            }
            // Add infants
            for (let i = 0; i < infantCount; i++) {
              initialTravelers.push({
                type: 'INFANT',
                title: 'Master',
                firstName: '',
                lastName: '',
                dateOfBirth: '',
                passportNumber: '',
                passportNationality: '',
                passportIssueDate: '',
                passportExpiryDate: ''
              });
            }
            setTravelers(initialTravelers);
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

          if (sessionId && bookingIdFromStorage) {
            setApiLoading(true);
            setApiError(null);

            try {
              console.log('🚀 Calling APIs in parallel...');
              console.log('📤 Payload for getSeatDetails:', { bookingId: bookingIdFromStorage });
              console.log('📤 Payload for getMealsAndBaggages:', sessionId);

              const [seatResponse, ancillaryResponse] = await Promise.all([
                getSeatDetails({ bookingId: bookingIdFromStorage }),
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
                const segmentMealsMap: { [segmentId: string]: SSRItem[] } = {};
                const segmentBaggageMap: { [segmentId: string]: SSRItem[] } = {};

                // ✅ LOOP THROUGH ALL TRIPS (works for Oneway, Roundtrip, Multicity)
                ancillaryResponse.data.forEach((tripData: any, tripIndex: number) => {
                  if (tripData?.segments && Array.isArray(tripData.segments)) {

                    // ---- PROCESS MEALS (Always segment-wise) ----
                    tripData.segments.forEach((segment: any) => {
                      const segmentId = segment.segmentId;
                      if (segment.meals && Array.isArray(segment.meals)) {
                        segmentMealsMap[segmentId] = segment.meals.map((meal: any) => ({
                          AirlineCode: meal.code,
                          amount: meal.price,
                          Description: meal.description,
                          iswca: meal.isWCAG || false,
                          isEmdResynced: false
                        }));
                      }
                    });

                    let firstSegmentWithPrice: string | null = null;
                    let hasAnySegmentWithPrice = false;

                    tripData.segments.forEach((segment: any) => {
                      if (segment.baggage && Array.isArray(segment.baggage)) {
                        const hasPrice = segment.baggage.some((bag: any) => bag.price !== undefined && bag.price !== null && bag.price > 0);
                        if (hasPrice && !firstSegmentWithPrice) {
                          firstSegmentWithPrice = segment.segmentId;
                          hasAnySegmentWithPrice = true;
                        }
                      }
                    });

                    if (hasAnySegmentWithPrice) {
                      // Process each segment
                      tripData.segments.forEach((segment: any) => {
                        const segmentId = segment.segmentId;

                        if (segment.baggage && Array.isArray(segment.baggage) && segment.baggage.length > 0) {
                          // Check if this segment has its own baggage with price
                          const hasOwnPrice = segment.baggage.some((bag: any) => bag.price !== undefined && bag.price !== null && bag.price > 0);

                          if (hasOwnPrice) {
                            // This segment has its own baggage with price - use it
                            const baggageWithPrice = segment.baggage.filter(
                              (bag: any) => bag.price !== undefined && bag.price !== null && bag.price > 0
                            );
                            if (baggageWithPrice.length > 0) {
                              segmentBaggageMap[segmentId] = baggageWithPrice.map((bag: any) => ({
                                AirlineCode: bag.code,
                                amount: bag.price,
                                Description: bag.description,
                                iswca: false,
                                isEmdResynced: false
                              }));
                            }
                          } else if (firstSegmentWithPrice && firstSegmentWithPrice !== segmentId) {
                            // This segment has baggage but NO price - INHERIT from first segment with price
                            const sourceSegment = tripData.segments.find((seg: any) => seg.segmentId === firstSegmentWithPrice);
                            if (sourceSegment && sourceSegment.baggage) {
                              const inheritedBaggage = sourceSegment.baggage
                                .filter((bag: any) => bag.price !== undefined && bag.price !== null && bag.price > 0)
                                .map((bag: any) => ({
                                  AirlineCode: bag.code,
                                  amount: bag.price,
                                  Description: bag.description,
                                  iswca: false,
                                  isEmdResynced: false
                                }));
                              if (inheritedBaggage.length > 0) {
                                segmentBaggageMap[segmentId] = inheritedBaggage;
                              }
                            }
                          }
                        }
                      });
                    } else {
                      // Case: No segment has baggage with price (all journey-wide)
                      // Use first segment's baggage for ALL segments
                      const firstSegmentBaggage = tripData.segments[0]?.baggage || [];
                      if (firstSegmentBaggage.length > 0) {
                        const transformedBaggage = firstSegmentBaggage.map((bag: any) => ({
                          AirlineCode: bag.code,
                          amount: bag.price || 0,
                          Description: bag.description,
                          iswca: false,
                          isEmdResynced: false
                        }));

                        tripData.segments.forEach((segment: any) => {
                          segmentBaggageMap[segment.segmentId] = transformedBaggage;
                        });
                      }
                    }
                  }
                });

                // Set the state with all processed data
                setSegmentMealOptions(segmentMealsMap);
                setSegmentBaggageOptions(segmentBaggageMap);

                // Also set mealOptions and baggageOptions for backward compatibility
                // (Use first segment of first trip)
                if (ancillaryResponse.data.length > 0) {
                  const firstTripSegments = ancillaryResponse.data[0]?.segments || [];
                  if (firstTripSegments.length > 0) {
                    const firstSegment = firstTripSegments[0];
                    if (firstSegment.meals) {
                      const transformedMeals = firstSegment.meals.map((meal: any) => ({
                        AirlineCode: meal.code,
                        amount: meal.price,
                        Description: meal.description,
                        iswca: meal.isWCAG || false,
                        isEmdResynced: false
                      }));
                      setMealOptions(transformedMeals);
                    }
                    if (firstSegment.baggage) {
                      const transformedBaggage = firstSegment.baggage.map((bag: any) => ({
                        AirlineCode: bag.code,
                        amount: bag.price || 0,
                        Description: bag.description,
                        iswca: false,
                        isEmdResynced: false
                      }));
                      setBaggageOptions(transformedBaggage);
                    }
                  }
                }

                console.log('✅ Processed Meals Map:', segmentMealsMap);
                console.log('✅ Processed Baggage Map:', segmentBaggageMap);
              }

              if (seatResponse?.data?.tripSeatMap?.tripSeat) {
                const tripSeat = seatResponse.data.tripSeatMap.tripSeat;
                const seatSegmentIds = Object.keys(tripSeat);
                const seatMap: { [segmentId: string]: SeatInfo[] } = {};

                console.log('💺 Seat Data for segments:', seatSegmentIds);

                seatSegmentIds.forEach(segmentId => {
                  const segmentSeats = tripSeat[segmentId];
                  console.log(`💺 Segment ${segmentId} Seat Info:`, segmentSeats.sInfo);
                  console.log(`💺 Segment ${segmentId} Seat Data:`, segmentSeats.sData);

                  const totalSeats = segmentSeats.sInfo?.length || 0;
                  const bookedSeats = segmentSeats.sInfo?.filter((seat: SeatInfo) => seat.isBooked).length || 0;
                  const availableSeats = totalSeats - bookedSeats;

                  console.log(`📊 Segment ${segmentId}: Total: ${totalSeats}, Booked: ${bookedSeats}, Available: ${availableSeats}`);

                  if (segmentSeats.sInfo && segmentSeats.sInfo.length > 0) {
                    seatMap[segmentId] = segmentSeats.sInfo;
                  }
                });
                setSeatList(seatMap);
              }

              console.log('✅ Both APIs completed successfully!');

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
            console.warn('⚠️ Missing sessionId or bookingId:', { sessionId, bookingId: bookingIdFromStorage });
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

  const handleContinue = async () => {
    if (isSubmitting) return;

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
      return;
    }

    setIsSubmitting(true);

    try {
      const totalAmount = priceInfo?.totalFare || 0;

      const payload = {
        bookingId: bookingId,
        amount: totalAmount,
        email: email.trim().toLowerCase(),
        phone: `${countryCode}${mobileNumber.replace(/\s/g, '')}`,
        isHold: false,
        travellers: travelers.map((traveler, index) => {
          const passengerKey = `P${index + 1}`;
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
            ssrSeatInfos: selectedSeats[passengerKey] ? [{
              segmentId: selectedSeats[passengerKey]!.segmentId,
              code: selectedSeats[passengerKey]!.code,
              price: selectedSeats[passengerKey]!.price
            }] : [],
            ssrMealInfos: selectedMeals[passengerKey] ? [{
              segmentId: selectedMeals[passengerKey]!.segmentId,
              code: selectedMeals[passengerKey]!.code,
              price: selectedMeals[passengerKey]!.price
            }] : [],
            ssrBaggageInfos: selectedBaggage[passengerKey] ? [{
              segmentId: selectedBaggage[passengerKey]!.segmentId,
              code: selectedBaggage[passengerKey]!.code,
              price: selectedBaggage[passengerKey]!.price
            }] : []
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

      console.log('📤 Booking Init Payload:', JSON.stringify(payload, null, 2));

      const response = await initLocalBooking(payload as any);

      console.log('📥 Booking Init Response:', JSON.stringify(response, null, 2));

      if (response.success && response.data) {
        sessionStorage.setItem('bookingInitResponse', JSON.stringify(response));
        sessionStorage.setItem('bookingPayload', JSON.stringify(payload));
        sessionStorage.setItem('bookingData', JSON.stringify(response.data));
        sessionStorage.setItem('selectedItems', JSON.stringify({
          baggage: selectedBaggage,
          meals: selectedMeals,
          seats: selectedSeats
        }));

        if (response.data.bookingId) {
          sessionStorage.setItem('bookingId', response.data.bookingId);
        }

        if (response.data.travellers) {
          const travellerIds = response.data.travellers.map((t: any) => t.travellerId);
          sessionStorage.setItem('travellerIds', JSON.stringify(travellerIds));
        }

        navigate('/mobile-review-page');
      } else {
        console.error('Booking init failed:', response);
        alert('Failed to initialize booking. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Error in handleContinue:', error);

      if (error?.response?.status === 201 || error?.response?.data?.success) {
        const responseData = error?.response?.data || error?.data;
        if (responseData?.data) {
          sessionStorage.setItem('bookingInitResponse', JSON.stringify(responseData));
          sessionStorage.setItem('bookingData', JSON.stringify(responseData.data));
          sessionStorage.setItem('selectedItems', JSON.stringify({
            baggage: selectedBaggage,
            meals: selectedMeals,
            seats: selectedSeats
          }));

          if (responseData.data.bookingId) {
            sessionStorage.setItem('bookingId', responseData.data.bookingId);
          }

          navigate('/mobile-review-page');
          return;
        }
      }

      alert(error?.message || 'An error occurred while processing your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBaggageSelect = (passengerKey: string, baggageCode: string, segmentId: string, price: number, description: string) => {
    setSelectedBaggage(prev => {
      const current = prev[passengerKey];
      if (current && current.code === baggageCode && current.segmentId === segmentId) {
        return { ...prev, [passengerKey]: null };
      }
      return {
        ...prev,
        [passengerKey]: {
          segmentId,
          code: baggageCode,
          price,
          description
        }
      };
    });
  };

  const handleMealSelect = (passengerKey: string, mealCode: string, segmentId: string, price: number, description: string) => {
    setSelectedMeals(prev => {
      const current = prev[passengerKey];
      if (current && current.code === mealCode && current.segmentId === segmentId) {
        return { ...prev, [passengerKey]: null };
      }
      return {
        ...prev,
        [passengerKey]: {
          segmentId,
          code: mealCode,
          price,
          description
        }
      };
    });
  };

  const handleSeatSelect = (passengerKey: string, seat: SeatInfo, segmentId: string) => {
    setSelectedSeats(prev => {
      const current = prev[passengerKey];
      if (current && current.code === seat.seatNo && current.segmentId === segmentId) {
        return { ...prev, [passengerKey]: null };
      }

      // Create the seat object
      const seatData: any = {
        segmentId,
        code: seat.seatNo,
        price: seat.amount,
        seatNo: seat.seatNo,
        isLegroom: seat.isLegroom,
        isAisle: seat.isAisle,
      };

      // Only add isExitRow if it has a value (not undefined)
      if (seat.isExitRow !== undefined) {
        seatData.isExitRow = seat.isExitRow;
      }

      return {
        ...prev,
        [passengerKey]: seatData
      };
    });
  };

  const handleTravelerUpdate = (index: number, field: keyof TravelerFormData, value: string) => {
    const updatedTravelers = [...travelers];
    updatedTravelers[index] = {
      ...updatedTravelers[index],
      [field]: value
    } as TravelerFormData;
    setTravelers(updatedTravelers);
  };

  const isPassengerComplete = (index: number) => {
    const key = `P${index + 1}`;
    const hasBaggage = selectedBaggage[key] !== null;
    const hasSeat = selectedSeats[key] !== null;
    return hasBaggage && hasSeat;
  };

  const isTravelerComplete = (index: number) => {
    const traveler = travelers[index];
    if (!traveler) return false;
    return traveler.firstName.trim() !== '' &&
      traveler.lastName.trim() !== '' &&
      traveler.dateOfBirth !== '';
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
          {/* Display all segments */}
          <div className="space-y-4">
            {/* Trip Type Indicator */}
            <div className="flex items-center space-x-2 mb-3">
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${tripType === 'oneway' ? 'bg-blue-100 text-blue-700' :
                tripType === 'roundtrip' ? 'bg-green-100 text-green-700' :
                  'bg-purple-100 text-purple-700'
                }`}>
                {tripType === 'oneway' ? 'One Way' :
                  tripType === 'roundtrip' ? 'Round Trip' :
                    'Multi-City'}
              </span>
              {tripType === 'multicity' && (
                <span className="text-xs text-gray-500">{flightSegments.length} Segments</span>
              )}
            </div>

            {/* Show all segments */}
            {flightSegments.map((segment, index) => (
              <div key={segment.id}>
                {/* Segment label for multi-city */}
                {tripType === 'multicity' && (
                  <div className="flex items-center mb-2">
                    <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">
                      Segment {index + 1}
                    </span>
                    {index < flightSegments.length - 1 && (
                      <div className="flex-1 ml-3 text-xs text-gray-400 border-t border-gray-200"></div>
                    )}
                  </div>
                )}

                {/* Connection info between segments (for multi-city) */}
                {tripType === 'multicity' && index > 0 && (
                  <div className="mb-3 p-2 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium">Connection:</span>
                      <span className="ml-2">
                        {flightSegments[index - 1].toCity} → {segment.fromCity}
                      </span>
                    </div>
                  </div>
                )}

                {/* Round Trip labels */}
                {tripType === 'roundtrip' && index === 0 && (
                  <div className="mb-2 text-xs font-semibold text-blue-600">✈️ Departure</div>
                )}
                {tripType === 'roundtrip' && index === 1 && (
                  <div className="mb-2 text-xs font-semibold text-green-600">🛬 Return</div>
                )}

                {/* Render the flight header for this segment */}
                <MobileFlightHeader {...segment} />

                {/* Separator between segments */}
                {index < flightSegments.length - 1 && (
                  <div className={`my-4 border-t-2 border-dashed ${tripType === 'multicity' ? 'border-purple-200' : 'border-gray-200'
                    }`}></div>
                )}
              </div>
            ))}
          </div>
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
            segmentBaggageOptions={segmentBaggageOptions}
            selectedBaggage={selectedBaggage}
            onSelect={handleBaggageSelect}
            passengerKeys={passengerKeys}
            activePassenger={activePassenger}
            setActivePassenger={setActivePassenger}
            isPassengerComplete={isPassengerComplete}
            segmentIds={segmentIds}
            currentSegmentId={segmentIds[baggageSegmentIndex] || segmentIds[0] || ''}
            onSegmentChange={setBaggageSegmentIndex}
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
            onSelect={handleSeatSelect}
            passengerKeys={passengerKeys}
            activePassenger={activePassenger}
            setActivePassenger={setActivePassenger}
            isPassengerComplete={isPassengerComplete}
            selectedSeats={selectedSeats}
            segmentIds={segmentIds}
            currentSegmentId={segmentIds[seatSegmentIndex] || segmentIds[0] || ''}
            onSegmentChange={setSeatSegmentIndex}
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
            segmentMealOptions={segmentMealOptions}
            selectedMeals={selectedMeals}
            onSelect={handleMealSelect}
            passengerKeys={passengerKeys}
            activePassenger={activePassenger}
            setActivePassenger={setActivePassenger}
            isPassengerComplete={isPassengerComplete}
            segmentIds={segmentIds}
            currentSegmentId={segmentIds[mealSegmentIndex] || segmentIds[0] || ''}
            onSegmentChange={setMealSegmentIndex}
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
            travelers={travelers}
            onTravelerUpdate={handleTravelerUpdate}
            passengerKeys={passengerKeys}
            activePassenger={activePassenger}
            setActivePassenger={setActivePassenger}
            isPassengerComplete={isTravelerComplete}
            email={email}
            onEmailChange={setEmail}
            countryCode={countryCode}
            onCountryCodeChange={setCountryCode}
            mobileNumber={mobileNumber}
            onMobileNumberChange={setMobileNumber}
            showGST={showGST}
            onShowGSTChange={setShowGST}
            gstInfo={gstInfo}
            onGSTInfoChange={setGstInfo}
            emergencyContact={emergencyContact}
            onEmergencyContactChange={setEmergencyContact}
            nameErrors={nameErrors}
            onNameErrorsChange={setNameErrors}
          />
        </SectionCard>

        <MobilePriceInformation priceInfo={priceInfo} />

        <button
          onClick={handleContinue}
          disabled={isSubmitting}
          className={`w-full font-medium py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-colors mt-3 sm:mt-4 text-sm sm:text-base ${isSubmitting
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-[#001B85] hover:bg-blue-900 text-white'
            }`}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </span>
          ) : (
            'Continue'
          )}
        </button>
      </div>
    </div>
  );
};

export default MobileAncillaryDetailsPage;