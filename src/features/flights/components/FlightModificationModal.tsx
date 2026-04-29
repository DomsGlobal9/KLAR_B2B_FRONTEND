// FlightModificationModal.tsx
import React, { useState, useEffect } from 'react';
import { searchOneWayFlights, searchReturnFlights, searchMultiCityFlights, getOnewayFareDetails } from '../../../api/flightService.api';
import ModificationOneWayFlightCard from './Flight_Modification/OneWay/ModificationOneWayFlightCard';
import ModificationRoundTripFlightCard from './Flight_Modification/RoundTrip/ModificationRoundTripFlightCard';
import ModificationMultiCityFlightCard from './Flight_Modification/MultiCity/ModificationMultiCityFlightCard';
import TravelerEditSection from './Flight_Modification/TravelerEditSection';
import TravelerFormData from '../../../../src/userinfoandseatinfo/TravellerInfo';

const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatTime = (dateTimeString: string) => {
    if (!dateTimeString) return 'N/A';
    return new Date(dateTimeString).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatFullDateTime = (dateTimeString: string) => {
    if (!dateTimeString) return 'N/A';
    return new Date(dateTimeString).toLocaleString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatDate = (dateTimeString: string) => {
    if (!dateTimeString) return 'N/A';
    return new Date(dateTimeString).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

const formatDateForAPI = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

interface DateRange {
    min: string;
    max: string;
}

const FlightModificationModal = ({ bookingData, originalBooking, onClose, onConfirm }: any) => {
    const [selectedDate, setSelectedDate] = useState<any>(null);
    const [selectedFlight, setSelectedFlight] = useState<any>(null);
    const [showFareRules, setShowFareRules] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [availableDates, setAvailableDates] = useState<any[]>([]);
    const [availableFlights, setAvailableFlights] = useState<any[]>([]);
    const [loadingDates, setLoadingDates] = useState(false);
    const [loadingFlights, setLoadingFlights] = useState(false);
    const [expandedSegment, setExpandedSegment] = useState<number | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const [visibleDays, setVisibleDays] = useState(30);
    const [allDates, setAllDates] = useState([]);
    const [selectedOnwardFlight, setSelectedOnwardFlight] = useState<any>(null);
    const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);
    const [selectedFlightKey, setSelectedFlightKey] = useState<string | null>(null);
    const [fareDetails, setFareDetails] = useState<any>(null);
    const [loadingFareDetails, setLoadingFareDetails] = useState(false);
    const [showFareDetailsModal, setShowFareDetailsModal] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);

    const [travelers, setTravelers] = useState<TravelerFormData[]>([]);
    const [activeTab, setActiveTab] = useState<'booking' | 'travelers'>('booking');

    const order = bookingData?.data?.order || bookingData?.order;
    const itemInfos = bookingData?.data?.itemInfos || bookingData?.itemInfos;
    const airInfo = itemInfos?.AIR;
    const tripInfos = airInfo?.TripInformation || [];
    const segments = tripInfos[0]?.SegmentInformation || [];
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const getJourneyType = () => {
        if (tripInfos.length === 1) {
            return 'oneway';
        } else if (tripInfos.length >= 2) {
            // Check if it's a round trip (exactly 2 trips where destinations are reversed)
            if (tripInfos.length === 2) {
                const firstTrip = tripInfos[0];
                const secondTrip = tripInfos[1];

                const firstDeparture = firstTrip?.SegmentInformation?.[0]?.DepartureAirport?.SSRCode;
                const firstArrival = firstTrip?.SegmentInformation?.[0]?.ArrivalAirport?.SSRCode;
                const secondDeparture = secondTrip?.SegmentInformation?.[0]?.DepartureAirport?.SSRCode;
                const secondArrival = secondTrip?.SegmentInformation?.[0]?.ArrivalAirport?.SSRCode;

                // Round trip only if: starting point of first = ending point of second 
                // AND ending point of first = starting point of second
                const isRoundTrip = firstDeparture === secondArrival && firstArrival === secondDeparture;

                if (isRoundTrip) {
                    return 'round';
                } else {
                    return 'multi';
                }
            } else {
                // More than 2 trips is always multi-city
                return 'multi';
            }
        }
        return 'oneway';
    };

    const handleOneWayFlightCardClick = async (flight: any) => {
        console.log('Clicked flight:', flight);
        console.log('Current session ID:', sessionId);

        // Check if session exists
        if (!sessionId) {
            alert('Session expired. Please search for flights again.');
            return;
        }

        // If flight is already selected, just return
        if (selectedFlight?.id === flight.id) {
            return;
        }

        setSelectedFlight(flight);
        setSelectedFlightKey(flight.flightKey);
        setLoadingFareDetails(true);

        try {
            // Call the fare details API with stored session ID
            const fareResponse = await getOnewayFareDetails({
                sessionId: sessionId,
                flightKey: flight.flightKey
            });

            console.log('Fare details response:', fareResponse);
            setFareDetails(fareResponse);
            setShowFareDetailsModal(true);

        } catch (error: any) {
            console.error('Failed to fetch fare details:', error);
            alert(error?.response?.data?.message || 'Failed to fetch fare details. Please try again.');
        } finally {
            setLoadingFareDetails(false);
        }
    };

    const getPassengerCounts = () => {
        const counts = {
            ADULT: 0,
            CHILD: 0,
            INFANT: 0
        };

        travelers.forEach((traveller: any) => {
            const type = traveller.type?.toUpperCase();
            if (type === 'ADULT') counts.ADULT++;
            else if (type === 'CHILD') counts.CHILD++;
            else if (type === 'INFANT') counts.INFANT++;
        });

        if (counts.ADULT === 0 && counts.CHILD === 0 && counts.INFANT === 0) {
            counts.ADULT = 1;
        }

        return counts;
    };

    const getCabinClass = () => {
        return segments[0]?.BaggageInfo?.tI?.[0]?.FareDetails?.CabinClass || 'Economy';
    };

    const currentAirline = firstSegment?.FlightDetails?.AirlineInfo;
    const currentFlightNumber = firstSegment?.FlightDetails?.FirstName;
    const departureAirport = firstSegment?.DepartureAirport;
    const arrivalAirport = lastSegment?.ArrivalAirport;
    const departureTime = firstSegment?.DepartureTime;
    const arrivalTime = lastSegment?.ArrivalTime;
    const totalDuration = segments.reduce((total: number, segment: any) => total + (segment.Duration || 0), 0);
    const currentPrice = order?.Amount || 0;
    const bookingId = order?.BookingId;
    const bookingStatus = order?.status;
    const createdOn = order?.createdOn;
    const fromCity = departureAirport?.city;
    const fromCode = departureAirport?.SSRCode;
    const fromTerminal = departureAirport?.terminal;
    const toCity = arrivalAirport?.city;
    const toCode = arrivalAirport?.SSRCode;
    const toTerminal = arrivalAirport?.terminal;
    const isConnectingFlight = segments.length > 1;

    const originalTravellers = airInfo?.TravellerInformation || [];
    const passengerDetails = originalTravellers.map((traveller: any) => ({
        name: `${traveller.Title || ''} ${traveller.FirstName || ''} ${traveller.LastName || ''}`.trim(),
        type: traveller.PaxType,
        dob: traveller.DateOfBirth,
        pnrDetails: traveller.pnrDetails || {},
        ticketNumbers: traveller.ticketNumberDetails || {},
        gdsPnrs: traveller.gdsPnrs || {},
        checkinStatus: traveller.checkinStatusMap || {},
        fareDetails: traveller.FareDetails
    }));

    const handleOnwardFlightSelect = (flight: any) => {
        setSelectedOnwardFlight(flight);
    };

    const handleReturnFlightSelect = (flight: any) => {
        setSelectedReturnFlight(flight);
    };

    // Combined flight selection for the entire round trip
    const handleRoundTripConfirm = () => {
        if (selectedOnwardFlight && selectedReturnFlight) {
            const combinedFlight = {
                ...selectedOnwardFlight,
                return: selectedReturnFlight.return,
                price: selectedOnwardFlight.price + selectedReturnFlight.price,
                id: `${selectedOnwardFlight.id}_${selectedReturnFlight.id}`,
                isRecommended: false
            };
            setSelectedFlight(combinedFlight);
        }
    };

    const allPnrs = originalTravellers.reduce((acc: any, traveller: any) => {
        if (traveller.pnrDetails) {
            Object.entries(traveller.pnrDetails).forEach(([segment, pnr]) => {
                if (!acc[segment]) acc[segment] = [];
                if (pnr) acc[segment].push(pnr);
            });
        }
        return acc;
    }, {});

    const deliveryInfo = order?.DeliveryInformation;
    const emergencyContact = order?.EmergencyContactInformation;
    const email = deliveryInfo?.Emails?.[0] || emergencyContact?.Emails?.[0] || 'N/A';
    const phone = deliveryInfo?.Contacts?.[0] || emergencyContact?.Contacts?.[0] || 'N/A';
    const emergencyName = emergencyContact?.EmergencyContactName || 'N/A';

    useEffect(() => {
        if (originalTravellers.length > 0) {
            const initialTravelers: TravelerFormData[] = originalTravellers.map((traveller: any) => ({
                type: traveller.PaxType?.toUpperCase() === 'CHILD' ? 'CHILD' :
                    traveller.PaxType?.toUpperCase() === 'INFANT' ? 'INFANT' : 'ADULT',
                title: traveller.Title || (traveller.PaxType?.toUpperCase() === 'CHILD' ? 'Master' : 'Mr'),
                firstName: traveller.FirstName || '',
                lastName: traveller.LastName || '',
                dateOfBirth: traveller.DateOfBirth ? new Date(traveller.DateOfBirth).toISOString().split('T')[0] : '',
                passportNumber: traveller.passportNumber || '',
                passportNationality: traveller.passportNationality || 'IN',
                passportIssueDate: traveller.passportIssueDate || '',
                passportExpiryDate: traveller.passportExpiryDate || ''
            }));
            setTravelers(initialTravelers);
        } else {
            setTravelers([{
                type: 'ADULT',
                title: 'Mr',
                firstName: '',
                lastName: '',
                dateOfBirth: '',
                passportNumber: '',
                passportNationality: 'IN',
                passportIssueDate: '',
                passportExpiryDate: ''
            }]);
        }
    }, [bookingData]);

    useEffect(() => {
        fetchAvailableDates();
    }, []);

    const fetchAvailableDates = async () => {
        setLoadingDates(true);
        setApiError(null);
        try {
            const startDate = new Date();
            startDate.setHours(0, 0, 0, 0);

            const generatedDates = [];
            const totalDaysToGenerate = 180;

            for (let i = 0; i < totalDaysToGenerate; i++) {
                const newDate = new Date(startDate);
                newDate.setDate(startDate.getDate() + i);

                const currentDepartureDate = new Date(departureTime);
                currentDepartureDate.setHours(0, 0, 0, 0);
                const isCurrent = newDate.getTime() === currentDepartureDate.getTime();

                generatedDates.push({
                    date: newDate,
                    dateStr: formatDate(newDate.toISOString()),
                    day: newDate.toLocaleDateString('en-US', { weekday: 'short' }),
                    price: currentPrice + (i * 200),
                    isCurrent: isCurrent,
                    fullDate: newDate
                });
            }

            setAllDates(generatedDates);
            setAvailableDates(generatedDates.slice(0, visibleDays));

        } catch (error) {
            console.error('Error fetching available dates:', error);
            setApiError('Failed to load available dates');
        } finally {
            setLoadingDates(false);
        }
    };

    const loadMoreDates = () => {
        const newVisibleDays = visibleDays + 30;
        setVisibleDays(newVisibleDays);
        setAvailableDates(allDates.slice(0, newVisibleDays));
    };

    const updateTravelers = (updatedTravelers: TravelerFormData[]) => {
        setTravelers(updatedTravelers);
    };

    const validateTravelers = (): boolean => {
        const hasAdult = travelers.some(t => t.type === 'ADULT');
        if (!hasAdult) {
            alert('At least one adult traveler is required');
            return false;
        }

        for (let i = 0; i < travelers.length; i++) {
            const traveler = travelers[i];
            if (!traveler.firstName.trim()) {
                alert(`Traveler ${i + 1}: First name is required`);
                return false;
            }
            if (!traveler.lastName.trim()) {
                alert(`Traveler ${i + 1}: Last name is required`);
                return false;
            }
            if (!traveler.dateOfBirth) {
                alert(`Traveler ${i + 1}: Date of birth is required`);
                return false;
            }
        }

        return true;
    };

    const getRouteInfos = (selectedDateObj: any) => {
        const journeyType = getJourneyType();
        const routeInfos = [];

        console.log('Getting route infos for journey type:', journeyType);
        console.log('Trip infos length:', tripInfos.length);

        if (journeyType === 'oneway') {
            routeInfos.push({
                fromCityOrAirport: { code: fromCode },
                toCityOrAirport: { code: toCode },
                travelDate: formatDateForAPI(selectedDateObj?.date || new Date(departureTime))
            });
        } else if (journeyType === 'round') {
            const outboundTrip = tripInfos[0];
            const outboundSegments = outboundTrip?.SegmentInformation || [];
            const outboundFirst = outboundSegments[0];
            const outboundLast = outboundSegments[outboundSegments.length - 1];

            routeInfos.push({
                fromCityOrAirport: { code: outboundFirst?.DepartureAirport?.SSRCode || fromCode },
                toCityOrAirport: { code: outboundLast?.ArrivalAirport?.SSRCode || toCode },
                travelDate: formatDateForAPI(selectedDateObj?.date || new Date(outboundFirst?.DepartureTime || departureTime))
            });

            const returnTrip = tripInfos[1];
            const returnSegments = returnTrip?.SegmentInformation || [];
            const returnFirst = returnSegments[0];
            const returnLast = returnSegments[returnSegments.length - 1];

            routeInfos.push({
                fromCityOrAirport: { code: returnFirst?.DepartureAirport?.SSRCode || toCode },
                toCityOrAirport: { code: returnLast?.ArrivalAirport?.SSRCode || fromCode },
                travelDate: formatDateForAPI(selectedDateObj?.returnDate || new Date(returnFirst?.DepartureTime || arrivalTime))
            });
        } else if (journeyType === 'multi') {
            // For multi-city, get all segments from all trips
            tripInfos.forEach((trip: any, index: number) => {
                const tripSegments = trip?.SegmentInformation || [];
                if (tripSegments.length > 0) {
                    const firstSeg = tripSegments[0];
                    const lastSeg = tripSegments[tripSegments.length - 1];

                    // Get the date for this specific segment
                    let travelDate;
                    if (selectedDateObj?.dates && selectedDateObj.dates[index]) {
                        travelDate = formatDateForAPI(selectedDateObj.dates[index]);
                    } else if (selectedDateObj?.date && index === 0) {
                        travelDate = formatDateForAPI(selectedDateObj.date);
                    } else {
                        travelDate = formatDateForAPI(new Date(firstSeg?.DepartureTime));
                    }

                    routeInfos.push({
                        fromCityOrAirport: { code: firstSeg?.DepartureAirport?.SSRCode },
                        toCityOrAirport: { code: lastSeg?.ArrivalAirport?.SSRCode },
                        travelDate: travelDate
                    });
                }
            });
        }

        console.log('Route infos generated:', routeInfos);
        return routeInfos;
    };

    const getSearchModifiers = () => {
        const hasConnectingFlights = segments.length > 1;
        let fareType = 'REGULAR';

        const fareDetails = segments[0]?.BaggageInfo?.tI?.[0]?.FareDetails;
        if (fareDetails?.FareType) {
            const originalFareType = fareDetails.FareType.toUpperCase();
            if (['REGULAR', 'STUDENT', 'SENIOR_CITIZEN'].includes(originalFareType)) {
                fareType = originalFareType;
            }
        }

        return {
            isDirectFlight: !hasConnectingFlights,
            isConnectingFlight: hasConnectingFlights,
            pft: fareType
        };
    };

    const fetchAvailableFlights = async (selectedDateObj: any) => {
        setLoadingFlights(true);
        setApiError(null);
        setAvailableFlights([]);

        try {
            const journeyType = getJourneyType();
            const passengerCounts = getPassengerCounts();
            const cabinClass = getCabinClass();
            const searchModifiers = getSearchModifiers();
            const routeInfos = getRouteInfos(selectedDateObj);

            console.log('=== Flight Search Debug ===');
            console.log('Journey Type detected:', journeyType);
            console.log('Number of trips:', tripInfos.length);
            console.log('Route Infos:', routeInfos);
            console.log('Passenger Counts:', passengerCounts);
            console.log('Cabin Class:', cabinClass);
            console.log('Search Modifiers:', searchModifiers);

            let response = null;

            if (journeyType === 'oneway') {
                console.log('Calling searchOneWayFlights API');
                const payload = {
                    cabinClass,
                    paxInfo: passengerCounts,
                    routeInfos,
                    searchModifiers
                };
                response = await searchOneWayFlights(payload);

                // Store session ID from response
                if (response?.data?.sessionId) {
                    setSessionId(response.data.sessionId);
                    console.log('Session ID stored from oneway search:', response.data.sessionId);
                }
            } else if (journeyType === 'round') {
                console.log('Calling searchReturnFlights API');
                const payload = {
                    cabinClass,
                    paxInfo: passengerCounts,
                    routeInfos,
                    searchModifiers
                };
                response = await searchReturnFlights(payload);

                // Store session ID from response
                if (response?.data?.sessionId) {
                    setSessionId(response.data.sessionId);
                    console.log('Session ID stored from round trip search:', response.data.sessionId);
                }
            } else if (journeyType === 'multi') {
                console.log('Calling searchMultiCityFlights API');
                const payload = {
                    cabinClass,
                    paxInfo: passengerCounts,
                    routeInfos,
                    searchModifiers: {
                        isDirectFlight: searchModifiers.isDirectFlight,
                        isConnectingFlight: searchModifiers.isConnectingFlight
                    }
                };
                response = await searchMultiCityFlights(payload);

                // Store session ID from response
                if (response?.data?.sessionId) {
                    setSessionId(response.data.sessionId);
                    console.log('Session ID stored from multi-city search:', response.data.sessionId);
                }
            }

            console.log('API Response:', response);

            if (response && response.success === false) {
                const errorMessages = response.errors?.map((err: any) => err.message).join(', ');
                throw new Error(errorMessages || 'Failed to fetch flights');
            }

            const flights = transformFlightData(response, journeyType);

            console.log('Transformed flights:', flights);
            console.log('Number of flights:', flights.length);

            if (flights.length === 0) {
                setApiError('No flights available for selected date');
            } else {
                const sortedFlights = [...flights].sort((a, b) => a.price - b.price);
                if (sortedFlights.length > 0) {
                    sortedFlights[0].isRecommended = true;
                }
                setAvailableFlights(sortedFlights);
            }

        } catch (error: any) {
            console.error('Error fetching available flights:', error);
            setApiError(error?.message || error?.response?.data?.message || 'Failed to load available flights');
        } finally {
            setLoadingFlights(false);
        }
    };

    useEffect(() => {
        console.log('=== Booking Data Debug ===');
        console.log('Trip Infos:', tripInfos);
        console.log('Number of trips:', tripInfos.length);
        console.log('Journey Type:', getJourneyType());

        // Log each trip's route
        tripInfos.forEach((trip: any, index: number) => {
            const segments = trip?.SegmentInformation || [];
            if (segments.length > 0) {
                const firstSeg = segments[0];
                const lastSeg = segments[segments.length - 1];
                console.log(`Trip ${index + 1}: ${firstSeg?.DepartureAirport?.SSRCode} -> ${lastSeg?.ArrivalAirport?.SSRCode}`);
            }
        });
    }, [tripInfos]);

    const transformFlightData = (apiResponse: any, journeyType: string) => {
        const flights = [];

        try {
            if (apiResponse?.success === true && apiResponse?.data) {

                if (journeyType === 'oneway') {
                    // Handle oneway flights
                    const flightResults = apiResponse.data.flights;
                    if (flightResults && Array.isArray(flightResults)) {
                        flightResults.forEach((flight: any, index: number) => {
                            const durationMatch = flight.duration?.match(/(\d+)h\s*(\d*)m?/);
                            const hours = durationMatch ? parseInt(durationMatch[1]) : 0;
                            const minutes = durationMatch ? parseInt(durationMatch[2] || '0') : 0;

                            flights.push({
                                id: flight.flightKey || index + 1,
                                airline: flight.airline || 'Unknown Airline',
                                code: flight.flightNumber || 'N/A',
                                flightNumber: flight.flightNumber,
                                departureTime: flight.from?.time || 'N/A',
                                arrivalTime: flight.to?.time || 'N/A',
                                price: flight.price || currentPrice,
                                stops: flight.stops === 0 ? 'Non Stop' : flight.stops === 1 ? '1 Stop' : `${flight.stops} Stops`,
                                from: flight.from?.airportCode || fromCode,
                                to: flight.to?.airportCode || toCode,
                                fromCity: flight.from?.city,
                                toCity: flight.to?.city,
                                duration: flight.duration || `${hours}h ${minutes}m`,
                                isRecommended: index === 0,
                                segments: flight.segments || [],
                                flightKey: flight.flightKey,
                                cabinClass: flight.cabinClass,
                                date: flight.from?.date,
                                departureDate: flight.from?.date,
                                arrivalDate: flight.to?.date,
                                departureDay: flight.from?.day,
                                arrivalDay: flight.to?.day,
                                journeyType: 'oneway'
                            });
                        });
                    }
                } else if (journeyType === 'round') {
                    // Handle round trip flights - separate onward and return
                    const onwardFlights = apiResponse.data.flights?.onward || [];
                    const returnFlights = apiResponse.data.flights?.return || [];

                    console.log('Onward flights:', onwardFlights.length);
                    console.log('Return flights:', returnFlights.length);

                    // Add onward flights with type 'onward'
                    onwardFlights.forEach((flight: any, index: number) => {
                        const durationMatch = flight.duration?.match(/(\d+)h\s*(\d*)m?/);
                        const hours = durationMatch ? parseInt(durationMatch[1]) : 0;
                        const minutes = durationMatch ? parseInt(durationMatch[2] || '0') : 0;

                        flights.push({
                            id: flight.flightKey || `onward_${index + 1}`,
                            airline: flight.airline,
                            code: flight.flightNumber,
                            flightNumber: flight.flightNumber,
                            departureTime: flight.from?.time,
                            arrivalTime: flight.to?.time,
                            price: flight.price,
                            stops: flight.stops || 0,
                            from: flight.from?.airportCode,
                            to: flight.to?.airportCode,
                            fromCity: flight.from?.city,
                            toCity: flight.to?.city,
                            duration: flight.duration || `${hours}h ${minutes}m`,
                            date: flight.from?.date,
                            departureDate: flight.from?.date,
                            arrivalDate: flight.to?.date,
                            departureDay: flight.from?.day,
                            arrivalDay: flight.to?.day,
                            segments: flight.segments || [],
                            flightKey: flight.flightKey,
                            cabinClass: flight.cabinClass,
                            type: 'onward',
                            isOnward: true,
                            isReturn: false,
                            journeyType: 'round'
                        });
                    });

                    // Add return flights with type 'return'
                    returnFlights.forEach((flight: any, index: number) => {
                        const durationMatch = flight.duration?.match(/(\d+)h\s*(\d*)m?/);
                        const hours = durationMatch ? parseInt(durationMatch[1]) : 0;
                        const minutes = durationMatch ? parseInt(durationMatch[2] || '0') : 0;

                        flights.push({
                            id: flight.flightKey || `return_${index + 1}`,
                            airline: flight.airline,
                            code: flight.flightNumber,
                            flightNumber: flight.flightNumber,
                            departureTime: flight.from?.time,
                            arrivalTime: flight.to?.time,
                            price: flight.price,
                            stops: flight.stops || 0,
                            from: flight.from?.airportCode,
                            to: flight.to?.airportCode,
                            fromCity: flight.from?.city,
                            toCity: flight.to?.city,
                            duration: flight.duration || `${hours}h ${minutes}m`,
                            date: flight.from?.date,
                            departureDate: flight.from?.date,
                            arrivalDate: flight.to?.date,
                            departureDay: flight.from?.day,
                            arrivalDay: flight.to?.day,
                            segments: flight.segments || [],
                            flightKey: flight.flightKey,
                            cabinClass: flight.cabinClass,
                            type: 'return',
                            isOnward: false,
                            isReturn: true,
                            journeyType: 'round'
                        });
                    });
                } else if (journeyType === 'multi') {
                    // Handle multi-city flights - API returns legs structure
                    const legsData = apiResponse.data.flights;

                    console.log('Multi-city legs data:', JSON.stringify(legsData, null, 2));

                    if (legsData && Array.isArray(legsData)) {
                        // Get all legs
                        const allLegs = legsData;

                        // Get the first leg flights
                        const firstLegFlights = allLegs.find((leg: any) => leg.legIndex === 0)?.flights || [];
                        const secondLegFlights = allLegs.find((leg: any) => leg.legIndex === 1)?.flights || [];

                        console.log('First leg flights count:', firstLegFlights.length);
                        console.log('Second leg flights count:', secondLegFlights.length);

                        // Create combinations of first leg and second leg flights
                        // For multi-city, we need to pair flights from leg 0 with flights from leg 1
                        if (firstLegFlights.length > 0 && secondLegFlights.length > 0) {
                            // Create combinations (you can limit combinations to reasonable number)
                            const maxCombinations = Math.min(firstLegFlights.length, secondLegFlights.length, 50);

                            for (let i = 0; i < maxCombinations; i++) {
                                const onwardFlight = firstLegFlights[i % firstLegFlights.length];
                                const returnFlight = secondLegFlights[i % secondLegFlights.length];

                                const totalPrice = (onwardFlight.price || 0) + (returnFlight.price || 0);

                                // Parse onward flight duration
                                const onwardDurationMatch = onwardFlight.duration?.match(/(\d+)h\s*(\d*)m?/);
                                const onwardHours = onwardDurationMatch ? parseInt(onwardDurationMatch[1]) : 0;
                                const onwardMinutes = onwardDurationMatch ? parseInt(onwardDurationMatch[2] || '0') : 0;
                                const onwardTotalMinutes = (onwardHours * 60) + onwardMinutes;

                                // Parse return flight duration
                                const returnDurationMatch = returnFlight.duration?.match(/(\d+)h\s*(\d*)m?/);
                                const returnHours = returnDurationMatch ? parseInt(returnDurationMatch[1]) : 0;
                                const returnMinutes = returnDurationMatch ? parseInt(returnDurationMatch[2] || '0') : 0;
                                const returnTotalMinutes = (returnHours * 60) + returnMinutes;

                                const totalDurationMinutes = onwardTotalMinutes + returnTotalMinutes;
                                const totalHours = Math.floor(totalDurationMinutes / 60);
                                const totalMinutes = totalDurationMinutes % 60;

                                flights.push({
                                    id: `${onwardFlight.flightKey}_${returnFlight.flightKey}`,
                                    airline: onwardFlight.airline,
                                    code: `${onwardFlight.flightNumber} + ${returnFlight.flightNumber}`,
                                    price: totalPrice,
                                    cabinClass: onwardFlight.cabinClass || 'ECONOMY',
                                    journeyType: 'multi',
                                    isRecommended: i === 0,
                                    totalDuration: `${totalHours}h ${totalMinutes}m`,
                                    totalStops: (onwardFlight.stops || 0) + (returnFlight.stops || 0),
                                    segments: [
                                        {
                                            from: onwardFlight.from?.airportCode,
                                            to: onwardFlight.to?.airportCode,
                                            fromCode: onwardFlight.from?.airportCode,
                                            toCode: onwardFlight.to?.airportCode,
                                            fromCity: onwardFlight.from?.city,
                                            toCity: onwardFlight.to?.city,
                                            departureTime: onwardFlight.from?.time,
                                            arrivalTime: onwardFlight.to?.time,
                                            duration: onwardFlight.duration,
                                            stops: onwardFlight.stops || 0,
                                            date: onwardFlight.from?.date,
                                            departureDate: onwardFlight.from?.date,
                                            arrivalDate: onwardFlight.to?.date,
                                            departureDay: onwardFlight.from?.day,
                                            arrivalDay: onwardFlight.to?.day,
                                            airline: onwardFlight.airline,
                                            flightNumber: onwardFlight.flightNumber
                                        },
                                        {
                                            from: returnFlight.from?.airportCode,
                                            to: returnFlight.to?.airportCode,
                                            fromCode: returnFlight.from?.airportCode,
                                            toCode: returnFlight.to?.airportCode,
                                            fromCity: returnFlight.from?.city,
                                            toCity: returnFlight.to?.city,
                                            departureTime: returnFlight.from?.time,
                                            arrivalTime: returnFlight.to?.time,
                                            duration: returnFlight.duration,
                                            stops: returnFlight.stops || 0,
                                            date: returnFlight.from?.date,
                                            departureDate: returnFlight.from?.date,
                                            arrivalDate: returnFlight.to?.date,
                                            departureDay: returnFlight.from?.day,
                                            arrivalDay: returnFlight.to?.day,
                                            airline: returnFlight.airline,
                                            flightNumber: returnFlight.flightNumber,
                                            nextSegmentLayover: {
                                                duration: "Layover",
                                                city: onwardFlight.to?.city,
                                                code: onwardFlight.to?.airportCode
                                            }
                                        }
                                    ]
                                });
                            }
                        } else {
                            // If only one leg, show flights from that leg
                            const singleLegFlights = allLegs[0]?.flights || [];
                            singleLegFlights.forEach((flight: any, index: number) => {
                                flights.push({
                                    id: flight.flightKey || index + 1,
                                    airline: flight.airline,
                                    code: flight.flightNumber,
                                    price: flight.price,
                                    cabinClass: flight.cabinClass,
                                    journeyType: 'multi',
                                    isRecommended: index === 0,
                                    totalDuration: flight.duration,
                                    totalStops: flight.stops || 0,
                                    segments: [{
                                        from: flight.from?.airportCode,
                                        to: flight.to?.airportCode,
                                        fromCode: flight.from?.airportCode,
                                        toCode: flight.to?.airportCode,
                                        fromCity: flight.from?.city,
                                        toCity: flight.to?.city,
                                        departureTime: flight.from?.time,
                                        arrivalTime: flight.to?.time,
                                        duration: flight.duration,
                                        stops: flight.stops || 0,
                                        date: flight.from?.date,
                                        departureDate: flight.from?.date,
                                        arrivalDate: flight.to?.date,
                                        departureDay: flight.from?.day,
                                        arrivalDay: flight.to?.day,
                                        airline: flight.airline,
                                        flightNumber: flight.flightNumber
                                    }]
                                });
                            });
                        }
                    }
                }
            } else {
                console.warn('Unexpected API response structure:', apiResponse);
            }
        } catch (error) {
            console.error('Error transforming flight data:', error);
        }

        console.log(`Transformed ${flights.length} flights for ${journeyType} journey`);
        return flights;
    };

    const handleDateSelect = (date: any) => {
        setSelectedDate(date);
        setSelectedFlight(null);
        fetchAvailableFlights(date);
    };

    const handleFlightSelect = (flight: any) => {
        setSelectedFlight(flight);
    };

    const calculateAdditionalPayable = () => {
        if (!selectedFlight) return 0;
        const priceDiff = selectedFlight.price - currentPrice;
        return priceDiff > 0 ? priceDiff : 0;
    };

    const calculateRefundAmount = () => {
        if (!selectedFlight) return 0;
        const priceDiff = currentPrice - selectedFlight.price;
        return priceDiff > 0 ? priceDiff : 0;
    };

    const handleConfirmModification = async () => {
        const journeyType = getJourneyType();

        if (journeyType === 'round') {
            if (!selectedDate || !selectedOnwardFlight || !selectedReturnFlight) {
                alert('Please select a new date, onward flight, and return flight');
                return;
            }
        } else {
            if (!selectedDate || !selectedFlight) {
                alert('Please select a new date and flight');
                return;
            }
        }

        if (!validateTravelers()) {
            alert('Please fix the errors in traveler information');
            setActiveTab('travelers');
            return;
        }

        setIsLoading(true);
        try {
            let modificationData;

            if (journeyType === 'round') {
                const totalPrice = selectedOnwardFlight.price + selectedReturnFlight.price;
                modificationData = {
                    bookingId: bookingId,
                    newDate: selectedDate.date,
                    newFlight: {
                        onward: selectedOnwardFlight,
                        return: selectedReturnFlight,
                        totalPrice: totalPrice
                    },
                    additionalAmount: totalPrice > currentPrice ? totalPrice - currentPrice : 0,
                    refundAmount: currentPrice > totalPrice ? currentPrice - totalPrice : 0,
                    originalAmount: currentPrice,
                    newAmount: totalPrice,
                    passengers: travelers,
                    originalPassengers: passengerDetails,
                    journeyType: 'round'
                };
            } else {
                modificationData = {
                    bookingId: bookingId,
                    newDate: selectedDate.date,
                    newFlight: {
                        airline: selectedFlight.airline,
                        flightNumber: selectedFlight.code,
                        departureTime: selectedFlight.departureTime,
                        price: selectedFlight.price,
                        from: selectedFlight.from,
                        to: selectedFlight.to,
                        duration: selectedFlight.duration,
                        segments: selectedFlight.segments
                    },
                    additionalAmount: calculateAdditionalPayable(),
                    refundAmount: calculateRefundAmount(),
                    originalAmount: currentPrice,
                    newAmount: selectedFlight.price,
                    passengers: travelers,
                    originalPassengers: passengerDetails,
                    journeyType: journeyType
                };
            }

            await onConfirm(modificationData);
            onClose();
        } catch (error) {
            console.error('Modification failed:', error);
            alert('Failed to modify booking. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderFlightCard = (flight: any, index: number) => {
        const journeyType = getJourneyType();
        const flightWithJourneyType = { ...flight, journeyType };

        switch (journeyType) {
            case 'round':
                // For round trip, we don't render individual cards here anymore
                // Instead we'll render them separately in the main return
                return null;
            case 'multi':
                return (
                    <ModificationMultiCityFlightCard
                        key={flight.id || index}
                        flight={flightWithJourneyType}
                        currentPrice={currentPrice}
                        isSelected={selectedFlight?.id === flight.id}
                        onSelect={() => handleFlightSelect(flight)}
                    />
                );
            default:
                return (
                    <ModificationOneWayFlightCard
                        key={flight.id || index}
                        flight={flightWithJourneyType}
                        currentPrice={currentPrice}
                        isSelected={selectedFlight?.id === flight.id}
                        onSelect={() => handleOneWayFlightCardClick(flight)}
                    />
                );
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                    <h2 className="text-xl font-bold text-gray-900">Modify Flight Booking</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="border-b border-gray-200 px-6">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setActiveTab('booking')}
                            className={`py-3 px-4 font-medium text-sm transition-colors ${activeTab === 'booking'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Current Booking
                        </button>
                        <button
                            onClick={() => setActiveTab('travelers')}
                            className={`py-3 px-4 font-medium text-sm transition-colors ${activeTab === 'travelers'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Travelers ({travelers.length})
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {/* Current Booking Section */}
                    {activeTab === 'booking' && (
                        <div className="mb-8">
                            <div className="bg-blue-50 rounded-lg p-4">
                                <div className="flex justify-between items-start mb-3">
                                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${bookingStatus === 'SUCCESS' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {bookingStatus === 'SUCCESS' ? 'Confirmed' : bookingStatus}
                                    </span>
                                    <button
                                        onClick={() => window.open('#', '_blank')}
                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                    >
                                        View Details
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Booking ID</p>
                                        <p className="font-semibold">{bookingId}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Booked On</p>
                                        <p className="font-semibold text-sm">{formatFullDateTime(createdOn)}</p>
                                    </div>
                                </div>

                                {/* PNR Information */}
                                <div className="mb-4 p-3 bg-white/50 rounded-lg">
                                    <p className="text-xs font-semibold text-gray-700 mb-2">PNR Information</p>
                                    <div className="space-y-1">
                                        {Object.entries(allPnrs).map(([segment, pnrs]: [string, any]) => (
                                            <div key={segment} className="flex justify-between text-sm">
                                                <span className="text-gray-600">{segment}:</span>
                                                <span className="font-mono font-semibold">{pnrs[0] || 'N/A'}</span>
                                            </div>
                                        ))}
                                        {Object.keys(allPnrs).length === 0 && (
                                            <p className="text-sm text-gray-500">No PNR information available</p>
                                        )}
                                    </div>
                                </div>

                                {/* Flight Segments */}
                                <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <p className="text-sm font-semibold text-gray-700">Flight Journey</p>
                                        {isConnectingFlight && (
                                            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded">
                                                {segments.length} Stops
                                            </span>
                                        )}
                                    </div>

                                    {segments.map((segment: any, idx: number) => {
                                        const isLast = idx === segments.length - 1;
                                        const segmentAirline = segment.FlightDetails?.AirlineInfo;
                                        const segmentFlightNumber = segment.FlightDetails?.FirstName;
                                        const segmentDeparture = segment.DepartureAirport;
                                        const segmentArrival = segment.ArrivalAirport;
                                        const layover = idx < segments.length - 1 ?
                                            (new Date(segments[idx + 1].DepartureTime).getTime() - new Date(segment.ArrivalTime).getTime()) / (1000 * 60) : 0;

                                        return (
                                            <div key={idx} className="relative">
                                                <div className="bg-white rounded-lg p-3 mb-2">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold">{segmentAirline?.AirlineName}</span>
                                                            <span className="text-gray-600 text-sm">{segmentFlightNumber}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => setExpandedSegment(expandedSegment === idx ? null : idx)}
                                                            className="text-xs text-blue-600 hover:text-blue-800"
                                                        >
                                                            {expandedSegment === idx ? '▼ Less' : '▶ More'}
                                                        </button>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <div className="text-center">
                                                            <p className="text-xl font-bold">{formatTime(segment.DepartureTime)}</p>
                                                            <p className="text-sm font-semibold">{segmentDeparture?.SSRCode}</p>
                                                            <p className="text-xs text-gray-600">{segmentDeparture?.city}</p>
                                                        </div>
                                                        <div className="text-center flex-1 px-4">
                                                            <p className="text-xs text-gray-500">{Math.floor(segment.Duration / 60)}h {segment.Duration % 60}m</p>
                                                            <div className="relative py-2">
                                                                <div className="w-full h-px bg-gray-300"></div>
                                                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                                                    <span className="text-xs text-gray-500">✈️</span>
                                                                </div>
                                                            </div>
                                                            <p className="text-xs text-gray-500">{segment.NumberOfStops === 0 ? 'Direct' : `${segment.NumberOfStops} Stop`}</p>
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="text-xl font-bold">{formatTime(segment.ArrivalTime)}</p>
                                                            <p className="text-sm font-semibold">{segmentArrival?.SSRCode}</p>
                                                            <p className="text-xs text-gray-600">{segmentArrival?.city}</p>
                                                        </div>
                                                    </div>

                                                    {expandedSegment === idx && (
                                                        <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                                <div>
                                                                    <p className="text-gray-600">Terminal:</p>
                                                                    <p className="font-semibold">{segmentDeparture?.terminal || 'N/A'} → {segmentArrival?.terminal || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-600">Baggage:</p>
                                                                    <p className="font-semibold">{segment.BaggageInfo?.tI?.[0]?.FareDetails?.BaggageInfo?.CheckInBaggage || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-600">Cabin Class:</p>
                                                                    <p className="font-semibold">{segment.BaggageInfo?.tI?.[0]?.FareDetails?.CabinClass || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-gray-600">Refundable:</p>
                                                                    <p className="font-semibold">{segment.IsRefundableSegment ? 'Yes' : 'No'}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {!isLast && (
                                                    <div className="text-center mb-2">
                                                        <div className="inline-block bg-gray-100 px-3 py-1 rounded-full text-xs text-gray-600">
                                                            Layover: {Math.floor(layover / 60)}h {layover % 60}m in {segmentArrival?.city} ({segmentArrival?.SSRCode})
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Original Passenger Details */}
                                <div className="mb-4">
                                    <p className="text-sm font-semibold text-gray-700 mb-2">Original Passenger Details</p>
                                    <div className="space-y-3">
                                        {passengerDetails.map((passenger: any, idx: number) => (
                                            <div key={idx} className="bg-white/50 rounded-lg p-3">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <p className="font-semibold">{passenger.name}</p>
                                                        <p className="text-xs text-gray-600">{passenger.type} • DOB: {formatDate(passenger.dob)}</p>
                                                    </div>
                                                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Passenger {idx + 1}</span>
                                                </div>

                                                {Object.keys(passenger.pnrDetails).length > 0 && (
                                                    <div className="mt-2 text-sm">
                                                        <p className="text-gray-600 font-medium">PNR Numbers:</p>
                                                        {Object.entries(passenger.pnrDetails).map(([segment, pnr]: [string, any]) => (
                                                            <div key={segment} className="flex justify-between text-xs ml-2">
                                                                <span className="text-gray-500">{segment}:</span>
                                                                <span className="font-mono">{pnr}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {Object.keys(passenger.ticketNumbers).length > 0 && (
                                                    <div className="mt-2 text-sm">
                                                        <p className="text-gray-600 font-medium">Ticket Numbers:</p>
                                                        {Object.entries(passenger.ticketNumbers).map(([segment, ticket]: [string, any]) => (
                                                            <div key={segment} className="flex justify-between text-xs ml-2">
                                                                <span className="text-gray-500">{segment}:</span>
                                                                <span className="font-mono">{ticket}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Contact Information */}
                                <div className="mb-4 p-3 bg-white/50 rounded-lg">
                                    <p className="text-xs font-semibold text-gray-700 mb-2">Contact Information</p>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <p className="text-gray-600">Email:</p>
                                            <p className="font-semibold">{email}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Phone:</p>
                                            <p className="font-semibold">{phone}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-gray-600">Emergency Contact:</p>
                                            <p className="font-semibold">{emergencyName}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Price Summary */}
                                <div className="mt-4 pt-4 border-t border-blue-200">
                                    <div className="flex justify-between items-center">
                                        <p className="text-gray-600">Total Paid</p>
                                        <p className="text-2xl font-bold text-green-600">{formatCurrency(currentPrice)}</p>
                                    </div>
                                    <div className="flex justify-between items-center mt-2 text-sm">
                                        <p className="text-gray-600">Base Fare</p>
                                        <p className="font-semibold">{formatCurrency(airInfo?.totalPriceInfo?.totalFareDetail?.FareComponents?.BaseFare || 0)}</p>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <p className="text-gray-600">Taxes & Fees</p>
                                        <p className="font-semibold">{formatCurrency(airInfo?.totalPriceInfo?.totalFareDetail?.FareComponents?.TotalAdditionalFare || 0)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Travelers Section */}
                    {activeTab === 'travelers' && (
                        <TravelerEditSection
                            travelers={travelers}
                            onUpdateTravelers={updateTravelers}
                        />
                    )}

                    {/* Choose New Travel Date */}
                    {activeTab === 'booking' && (
                        <>
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">1. Choose New Travel Date</h3>
                                {loadingDates ? (
                                    <div className="text-center py-8">
                                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                        <p className="text-gray-500 mt-2">Loading available dates...</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="relative">
                                            <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 pb-4">
                                                <div className="flex gap-3 min-w-max">
                                                    {availableDates.map((date, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => handleDateSelect(date)}
                                                            className={`flex-shrink-0 w-24 p-3 rounded-lg text-center transition-all ${selectedDate?.dateStr === date.dateStr
                                                                ? 'bg-blue-600 text-white ring-2 ring-blue-300'
                                                                : date.isCurrent
                                                                    ? 'bg-green-100 border-2 border-green-500'
                                                                    : 'bg-gray-50 hover:bg-gray-100'
                                                                }`}
                                                        >
                                                            <p className="text-xs font-medium">{date.day}</p>
                                                            <p className="text-sm font-bold">{date.dateStr}</p>
                                                            <p className="text-xs mt-1">{formatCurrency(date.price)}</p>
                                                            {date.isCurrent && (
                                                                <p className="text-[10px] mt-1 font-semibold">(Current)</p>
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {allDates.length > availableDates.length && (
                                            <div className="text-center mt-4">
                                                <button
                                                    onClick={loadMoreDates}
                                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                                                >
                                                    Load More Dates
                                                </button>
                                            </div>
                                        )}

                                        {selectedDate && (
                                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
                                                {calculateAdditionalPayable() > 0 ? (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-gray-700">Additional Amount Payable</span>
                                                        <span className="text-xl font-bold text-orange-600">{formatCurrency(calculateAdditionalPayable())}</span>
                                                    </div>
                                                ) : calculateRefundAmount() > 0 ? (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-gray-700">Refund Amount</span>
                                                        <span className="text-xl font-bold text-green-600">{formatCurrency(calculateRefundAmount())}</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-gray-700">No price difference</span>
                                                        <span className="text-xl font-bold text-blue-600">Same Price</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Select New Flight */}
                            {selectedDate && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                        2. Select New Flight
                                        <span className="text-sm font-normal text-gray-500 ml-2">
                                            Showing {availableFlights.length} flights for {selectedDate.dateStr}
                                        </span>
                                    </h3>

                                    {loadingFlights ? (
                                        <div className="text-center py-8">
                                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                            <p className="text-gray-500 mt-2">Loading available flights...</p>
                                        </div>
                                    ) : apiError ? (
                                        <div className="text-center py-8 bg-red-50 rounded-lg">
                                            <p className="text-red-600">{apiError}</p>
                                            <button
                                                onClick={() => fetchAvailableFlights(selectedDate)}
                                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                            >
                                                Retry
                                            </button>
                                        </div>
                                    ) : availableFlights.length === 0 ? (
                                        <div className="text-center py-8 bg-yellow-50 rounded-lg">
                                            <p className="text-yellow-600">No flights available for selected date</p>
                                        </div>
                                    ) : getJourneyType() === 'round' ? (
                                        // Two-column layout for round trip
                                        <div>
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                {/* Onward Flights Column */}
                                                <div>
                                                    <div className="sticky top-0 bg-white pt-2 pb-4 z-10">
                                                        <div className="flex items-center justify-between mb-4">
                                                            <h4 className="text-md font-semibold text-blue-600 flex items-center gap-2">
                                                                <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                                                                Onward Flights
                                                            </h4>
                                                            <span className="text-xs text-gray-500">
                                                                {availableFlights.filter(f => !f.isReturn).length} flights available
                                                            </span>
                                                        </div>
                                                        <div className="border-b border-gray-200"></div>
                                                    </div>
                                                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                                                        {availableFlights
                                                            .filter(flight => !flight.isReturn)
                                                            .map((flight, index) => (
                                                                <ModificationRoundTripFlightCard
                                                                    key={flight.id || index}
                                                                    flight={{ ...flight, journeyType: 'round', isOnward: true }}
                                                                    currentPrice={currentPrice}
                                                                    isSelected={selectedOnwardFlight?.id === flight.id}
                                                                    onSelect={() => handleOnwardFlightSelect(flight)}
                                                                />
                                                            ))}
                                                        {availableFlights.filter(f => !f.isReturn).length === 0 && (
                                                            <div className="text-center py-8 bg-gray-50 rounded-lg">
                                                                <p className="text-gray-500">No onward flights available</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Return Flights Column */}
                                                <div>
                                                    <div className="sticky top-0 bg-white pt-2 pb-4 z-10">
                                                        <div className="flex items-center justify-between mb-4">
                                                            <h4 className="text-md font-semibold text-green-600 flex items-center gap-2">
                                                                <span className="inline-block w-2 h-2 bg-green-600 rounded-full"></span>
                                                                Return Flights
                                                            </h4>
                                                            <span className="text-xs text-gray-500">
                                                                {availableFlights.filter(f => f.isReturn).length} flights available
                                                            </span>
                                                        </div>
                                                        <div className="border-b border-gray-200"></div>
                                                    </div>
                                                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                                                        {availableFlights
                                                            .filter(flight => flight.isReturn)
                                                            .map((flight, index) => (
                                                                <ModificationRoundTripFlightCard
                                                                    key={flight.id || index}
                                                                    flight={{ ...flight, journeyType: 'round', isReturn: true }}
                                                                    currentPrice={currentPrice}
                                                                    isSelected={selectedReturnFlight?.id === flight.id}
                                                                    onSelect={() => handleReturnFlightSelect(flight)}
                                                                />
                                                            ))}
                                                        {availableFlights.filter(f => f.isReturn).length === 0 && (
                                                            <div className="text-center py-8 bg-gray-50 rounded-lg">
                                                                <p className="text-gray-500">No return flights available</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Selected Flight Summary */}
                                            {(selectedOnwardFlight || selectedReturnFlight) && (
                                                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                                                    <h5 className="font-semibold text-gray-900 mb-3">Selected Flights Summary</h5>
                                                    <div className="space-y-2">
                                                        {selectedOnwardFlight && (
                                                            <div className="flex justify-between items-center text-sm">
                                                                <span className="text-gray-600">Onward Flight:</span>
                                                                <span className="font-medium">
                                                                    {selectedOnwardFlight.airline} {selectedOnwardFlight.code} - {selectedOnwardFlight.from} → {selectedOnwardFlight.to}
                                                                </span>
                                                                <span className="font-bold text-green-600">{formatCurrency(selectedOnwardFlight.price)}</span>
                                                            </div>
                                                        )}
                                                        {selectedReturnFlight && (
                                                            <div className="flex justify-between items-center text-sm">
                                                                <span className="text-gray-600">Return Flight:</span>
                                                                <span className="font-medium">
                                                                    {selectedReturnFlight.airline} {selectedReturnFlight.code} - {selectedReturnFlight.from} → {selectedReturnFlight.to}
                                                                </span>
                                                                <span className="font-bold text-green-600">{formatCurrency(selectedReturnFlight.price)}</span>
                                                            </div>
                                                        )}
                                                        {selectedOnwardFlight && selectedReturnFlight && (
                                                            <>
                                                                <div className="border-t border-blue-200 my-2"></div>
                                                                <div className="flex justify-between items-center">
                                                                    <span className="font-semibold text-gray-900">Total Price:</span>
                                                                    <span className="text-2xl font-bold text-green-600">
                                                                        {formatCurrency(selectedOnwardFlight.price + selectedReturnFlight.price)}
                                                                    </span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : getJourneyType() === 'multi' ? (
                                        // Grid layout for multi-city - THIS IS THE FIXED PART
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto">
                                            {availableFlights.map((flight, index) => (
                                                <ModificationMultiCityFlightCard
                                                    key={flight.id || index}
                                                    flight={{ ...flight, journeyType: 'multi' }}
                                                    currentPrice={currentPrice}
                                                    isSelected={selectedFlight?.id === flight.id}
                                                    onSelect={() => handleFlightSelect(flight)}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        // Layout for oneway
                                        <div className="space-y-3 max-h-[500px] overflow-y-auto">
                                            {availableFlights.map((flight, index) => (
                                                <ModificationOneWayFlightCard
                                                    key={flight.id || index}
                                                    flight={{ ...flight, journeyType: 'oneway' }}
                                                    currentPrice={currentPrice}
                                                    isSelected={selectedFlight?.id === flight.id}
                                                    onSelect={() => handleOneWayFlightCardClick(flight)}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}

                    {/* Important Information */}
                    <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-3">Important Information</h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li>• Date change fees may apply as per airline policy</li>
                            <li>• Cancellation charges may vary as per airline rules</li>
                            <li>• Refund will be processed as per airline policy</li>
                            <li>• Please review fare rules before confirming</li>
                            <li>• Modification is subject to seat availability</li>
                            <li>• PNR will be updated after modification confirmation</li>
                        </ul>
                        <button
                            onClick={() => setShowFareRules(true)}
                            className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                            View Fare Rules
                        </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 border-t border-gray-200 pt-6">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmModification}
                            disabled={
                                isLoading ||
                                (activeTab === 'booking' &&
                                    (getJourneyType() === 'round'
                                        ? (!selectedDate || !selectedOnwardFlight || !selectedReturnFlight)
                                        : (!selectedDate || !selectedFlight)
                                    )
                                )
                            }
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </span>
                            ) : (
                                'Confirm Modification'
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Fare Rules Modal */}
            {showFareRules && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[70] p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-xl font-bold mb-4">Fare Rules</h3>
                        <div className="space-y-3 text-sm text-gray-600">
                            <p>• Date change fee: As per airline policy + fare difference</p>
                            <p>• Cancellation fee: As per airline cancellation policy</p>
                            <p>• No-show fee: 100% of fare as per airline rules</p>
                            <p>• Name change not permitted on this fare type</p>
                            <p>• Refund will be processed as per airline policy</p>
                            <p>• Modification allowed up to 2 hours before departure</p>
                        </div>
                        <button
                            onClick={() => setShowFareRules(false)}
                            className="mt-6 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {showFareDetailsModal && fareDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[70] p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Flight Fare Details</h3>
                            <button
                                onClick={() => setShowFareDetailsModal(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Flight Summary */}
                            <div className="bg-blue-50 rounded-lg p-4">
                                <h4 className="font-semibold text-gray-900 mb-2">Flight Summary</h4>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-sm text-gray-600">{selectedFlight?.airline}</p>
                                        <p className="font-bold text-lg">{selectedFlight?.code}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-600">Total Price</p>
                                        <p className="font-bold text-xl text-green-600">{formatCurrency(selectedFlight?.price)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Fare Breakdown */}
                            {fareDetails?.data && (
                                <div className="border rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Fare Breakdown</h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Base Fare</span>
                                            <span className="font-medium">{formatCurrency(fareDetails.data.baseFare || fareDetails.data.BaseFare || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Taxes & Fees</span>
                                            <span className="font-medium">{formatCurrency(fareDetails.data.taxes || fareDetails.data.Taxes || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Surcharges</span>
                                            <span className="font-medium">{formatCurrency(fareDetails.data.surcharges || fareDetails.data.Surcharges || 0)}</span>
                                        </div>
                                        <div className="border-t pt-2 mt-2">
                                            <div className="flex justify-between font-semibold">
                                                <span>Total</span>
                                                <span className="text-green-600">{formatCurrency(fareDetails.data.totalPrice || fareDetails.data.TotalPrice || selectedFlight?.price)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Fare Rules */}
                            {fareDetails?.fareRules && (
                                <div className="border rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Fare Rules</h4>
                                    <ul className="space-y-2 text-sm text-gray-600">
                                        {Array.isArray(fareDetails.fareRules) ? (
                                            fareDetails.fareRules.map((rule: string, idx: number) => (
                                                <li key={idx}>• {rule}</li>
                                            ))
                                        ) : (
                                            <>
                                                <li>• Date change fee: As per airline policy + fare difference</li>
                                                <li>• Cancellation fee: As per airline cancellation policy</li>
                                                <li>• No-show fee: 100% of fare as per airline rules</li>
                                                <li>• Name change not permitted on this fare type</li>
                                                <li>• Refund will be processed as per airline policy</li>
                                            </>
                                        )}
                                    </ul>
                                </div>
                            )}

                            {/* Loading State */}
                            {loadingFareDetails && (
                                <div className="text-center py-8">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                    <p className="text-gray-500 mt-2">Loading fare details...</p>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setShowFareDetailsModal(false)}
                            className="mt-6 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FlightModificationModal;