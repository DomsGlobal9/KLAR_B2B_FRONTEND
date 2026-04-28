// FlightModificationModal.tsx
import React, { useState, useEffect } from 'react';
import { searchOneWayFlights, searchReturnFlights, searchMultiCityFlights } from '../../../api/flightService.api';
import ModificationFlightDisplayCard from '../../flights/components/Flight_Modification/ModificationFlightDisplayCard';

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

// Helper function to format date as YYYY-MM-DD
const formatDateForAPI = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Traveler interface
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
    
    // Traveler states
    const [travelers, setTravelers] = useState<TravelerFormData[]>([]);
    const [nameErrors, setNameErrors] = useState<{ [key: string]: string }>({});
    const [showAddTraveler, setShowAddTraveler] = useState(false);
    const [newTravelerType, setNewTravelerType] = useState<'ADULT' | 'CHILD' | 'INFANT'>('ADULT');
    const [activeTab, setActiveTab] = useState<'booking' | 'travelers'>('booking');

    // Extract data from actual API response
    const order = bookingData?.data?.order || bookingData?.order;
    const itemInfos = bookingData?.data?.itemInfos || bookingData?.itemInfos;
    const airInfo = itemInfos?.AIR;
    const tripInfos = airInfo?.TripInformation || [];
    const segments = tripInfos[0]?.SegmentInformation || [];
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    // Determine journey type
    const getJourneyType = () => {
        if (tripInfos.length > 1) {
            const firstTrip = tripInfos[0];
            const secondTrip = tripInfos[1];

            if (firstTrip?.SegmentInformation?.[0]?.DepartureAirport?.SSRCode ===
                secondTrip?.SegmentInformation?.[0]?.ArrivalAirport?.SSRCode &&
                firstTrip?.SegmentInformation?.[0]?.ArrivalAirport?.SSRCode ===
                secondTrip?.SegmentInformation?.[0]?.DepartureAirport?.SSRCode) {
                return 'round';
            } else if (tripInfos.length > 2) {
                return 'multi';
            }
            return 'round';
        }
        return 'oneway';
    };

    // Get passenger counts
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

    // Get cabin class
    const getCabinClass = () => {
        return segments[0]?.BaggageInfo?.tI?.[0]?.FareDetails?.CabinClass || 'Economy';
    };

    // Get route information from original booking
    const getRouteInfos = (selectedDateObj: any) => {
        const journeyType = getJourneyType();
        const routeInfos = [];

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
            tripInfos.forEach((trip: any, index: number) => {
                const tripSegments = trip?.SegmentInformation || [];
                const firstSeg = tripSegments[0];
                const lastSeg = tripSegments[tripSegments.length - 1];

                routeInfos.push({
                    fromCityOrAirport: { code: firstSeg?.DepartureAirport?.SSRCode },
                    toCityOrAirport: { code: lastSeg?.ArrivalAirport?.SSRCode },
                    travelDate: formatDateForAPI(selectedDateObj?.dates?.[index] || new Date(firstSeg?.DepartureTime))
                });
            });
        }

        return routeInfos;
    };

    // Get search modifiers with valid fare type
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

    // Current flight details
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

    // Get passenger details from original booking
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

    // Get all PNRs from different segments
    const allPnrs = originalTravellers.reduce((acc: any, traveller: any) => {
        if (traveller.pnrDetails) {
            Object.entries(traveller.pnrDetails).forEach(([segment, pnr]) => {
                if (!acc[segment]) acc[segment] = [];
                if (pnr) acc[segment].push(pnr);
            });
        }
        return acc;
    }, {});

    // Get contact info
    const deliveryInfo = order?.DeliveryInformation;
    const emergencyContact = order?.EmergencyContactInformation;
    const email = deliveryInfo?.Emails?.[0] || emergencyContact?.Emails?.[0] || 'N/A';
    const phone = deliveryInfo?.Contacts?.[0] || emergencyContact?.Contacts?.[0] || 'N/A';
    const emergencyName = emergencyContact?.EmergencyContactName || 'N/A';

    // Check if flight is connecting
    const isConnectingFlight = segments.length > 1;
    const layoverInfo = isConnectingFlight ? segments.slice(0, -1).map((segment, idx) => {
        const nextSegment = segments[idx + 1];
        const layoverDuration = nextSegment ?
            (new Date(nextSegment.DepartureTime).getTime() - new Date(segment.ArrivalTime).getTime()) / (1000 * 60) : 0;
        return {
            from: segment.ArrivalAirport?.city,
            fromCode: segment.ArrivalAirport?.SSRCode,
            duration: layoverDuration,
            terminal: segment.ArrivalAirport?.terminal
        };
    }) : [];

    // Date range helper functions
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

    const validatePassportDates = (issueDate: string, expiryDate: string): boolean => {
        if (!issueDate || !expiryDate) return true;
        const issue = new Date(issueDate);
        const expiry = new Date(expiryDate);
        return expiry > issue;
    };

    // Initialize travelers from booking data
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
            // Default traveler if no data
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

    // Fetch available dates for modification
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

    // Traveler management functions
    const updateTraveler = (index: number, field: keyof TravelerFormData, value: string) => {
        const updatedTravelers = [...travelers];
        updatedTravelers[index] = { ...updatedTravelers[index], [field]: value };
        setTravelers(updatedTravelers);
    };

    const addTraveler = () => {
        const newTraveler: TravelerFormData = {
            type: newTravelerType,
            title: newTravelerType === 'CHILD' || newTravelerType === 'INFANT' ? 'Master' : 'Mr',
            firstName: '',
            lastName: '',
            dateOfBirth: '',
            passportNumber: '',
            passportNationality: 'IN',
            passportIssueDate: '',
            passportExpiryDate: ''
        };
        setTravelers([...travelers, newTraveler]);
        setShowAddTraveler(false);
        setNewTravelerType('ADULT');
    };

    const removeTraveler = (index: number) => {
        if (travelers.length > 1) {
            const updatedTravelers = travelers.filter((_, i) => i !== index);
            setTravelers(updatedTravelers);
        }
    };

    const validateTravelers = (): boolean => {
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
            } else if (!isDateValidForType(traveler.dateOfBirth, traveler.type)) {
                newErrors[`dob_${index}`] = `Invalid date of birth for ${traveler.type.toLowerCase()}`;
                hasErrors = true;
            }

            const hasAnyPassportField = traveler.passportNumber ||
                traveler.passportIssueDate ||
                traveler.passportExpiryDate;

            if (hasAnyPassportField) {
                if (!traveler.passportNumber) {
                    newErrors[`passport_${index}`] = 'Passport number is required when filling passport details';
                    hasErrors = true;
                } else if (traveler.passportNumber.length < 6 || traveler.passportNumber.length > 9) {
                    newErrors[`passport_${index}`] = 'Passport number must be between 6-9 characters';
                    hasErrors = true;
                }

                if (!traveler.passportIssueDate) {
                    newErrors[`passport_issue_${index}`] = 'Passport issue date is required';
                    hasErrors = true;
                }

                if (!traveler.passportExpiryDate) {
                    newErrors[`passport_expiry_${index}`] = 'Passport expiry date is required';
                    hasErrors = true;
                }

                if (traveler.passportIssueDate && traveler.passportExpiryDate) {
                    if (!validatePassportDates(traveler.passportIssueDate, traveler.passportExpiryDate)) {
                        newErrors[`passport_dates_${index}`] = 'Passport expiry date must be after issue date';
                        hasErrors = true;
                    }
                }
            }
        });

        setNameErrors(newErrors);
        return !hasErrors;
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

            console.log('Fetching flights with params:', {
                journeyType,
                passengerCounts,
                cabinClass,
                routeInfos,
                searchModifiers
            });

            let response = null;

            if (journeyType === 'oneway') {
                const payload = {
                    cabinClass,
                    paxInfo: passengerCounts,
                    routeInfos,
                    searchModifiers
                };
                response = await searchOneWayFlights(payload);
                console.log('One-way API response:', response);

            } else if (journeyType === 'round') {
                const payload = {
                    cabinClass,
                    paxInfo: passengerCounts,
                    routeInfos,
                    searchModifiers
                };
                response = await searchReturnFlights(payload);
                console.log('Return API response:', response);

            } else if (journeyType === 'multi') {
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
                console.log('Multi-city API response:', response);
            }

            if (response && response.success === false) {
                const errorMessages = response.errors?.map((err: any) => err.message).join(', ');
                throw new Error(errorMessages || 'Failed to fetch flights');
            }

            const flights = transformFlightData(response, journeyType);
            console.log(`Transformed ${flights.length} flights for display`);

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
            const sampleFlights = getSampleFlights();
            setAvailableFlights(sampleFlights);
        } finally {
            setLoadingFlights(false);
        }
    };

    const transformFlightData = (apiResponse: any, journeyType: string) => {
        const flights = [];

        try {
            if (apiResponse?.success === true && apiResponse?.data?.flights) {
                const flightResults = apiResponse.data.flights;
                console.log(`Found ${flightResults.length} flights from API`);

                if (journeyType === 'oneway') {
                    flightResults.forEach((flight: any, index: number) => {
                        const durationMatch = flight.duration?.match(/(\d+)h\s*(\d*)m?/);
                        const hours = durationMatch ? parseInt(durationMatch[1]) : 0;
                        const minutes = durationMatch ? parseInt(durationMatch[2] || '0') : 0;

                        flights.push({
                            id: flight.flightKey || index + 1,
                            airline: flight.airline || 'Unknown Airline',
                            code: flight.flightNumber || 'N/A',
                            departureTime: flight.from?.time || 'N/A',
                            arrivalTime: flight.to?.time || 'N/A',
                            price: flight.price || currentPrice,
                            stops: flight.stops === 0 ? 'Non Stop' : flight.stops === 1 ? '1 Stop' : `${flight.stops} Stops`,
                            from: flight.from?.airportCode || fromCode,
                            to: flight.to?.airportCode || toCode,
                            fromCity: flight.from?.city,
                            toCity: flight.to?.city,
                            duration: flight.duration || `${hours}h ${minutes}m`,
                            departureDateTime: flight.from?.date,
                            arrivalDateTime: flight.to?.date,
                            isRecommended: index === 0,
                            segments: [],
                            flightKey: flight.flightKey,
                            cabinClass: flight.cabinClass,
                            departureDate: flight.from?.date,
                            arrivalDate: flight.to?.date,
                            departureDay: flight.from?.day,
                            arrivalDay: flight.to?.day
                        });
                    });
                } else if (journeyType === 'round') {
                    flightResults.forEach((flight: any, index: number) => {
                        flights.push({
                            id: flight.flightKey || index + 1,
                            outbound: {
                                airline: flight.airline,
                                code: flight.flightNumber,
                                departureTime: flight.from?.time,
                                arrivalTime: flight.to?.time,
                                from: flight.from?.airportCode,
                                to: flight.to?.airportCode,
                                duration: flight.duration,
                                date: flight.from?.date
                            },
                            return: null,
                            price: flight.price,
                            isRecommended: index === 0,
                            airline: flight.airline,
                            code: flight.flightNumber,
                            departureTime: flight.from?.time,
                            arrivalTime: flight.to?.time,
                            from: flight.from?.airportCode,
                            to: flight.to?.airportCode,
                            duration: flight.duration,
                            stops: flight.stops === 0 ? 'Non Stop' : `${flight.stops} Stop`
                        });
                    });
                }
            } else {
                console.warn('Unexpected API response structure:', apiResponse);
                return getSampleFlights();
            }
        } catch (error) {
            console.error('Error transforming flight data:', error);
            return getSampleFlights();
        }

        if (flights.length === 0) {
            console.warn('No flights transformed, using sample data');
            return getSampleFlights();
        }

        return flights;
    };

    const getSampleFlights = () => {
        return [
            {
                id: 1,
                airline: currentAirline?.AirlineName || 'Air India',
                code: currentFlightNumber || 'AI 2960',
                departureTime: formatTime(departureTime),
                arrivalTime: formatTime(arrivalTime),
                price: currentPrice - 200,
                stops: isConnectingFlight ? `${segments.length - 1} Stop` : 'Non Stop',
                from: fromCode,
                to: toCode,
                duration: `${Math.floor(totalDuration / 60)}h ${totalDuration % 60}m`,
                departureDateTime: departureTime,
                arrivalDateTime: arrivalTime,
                isRecommended: true,
                segments: segments.map((seg: any, idx: number) => ({
                    airline: seg.FlightDetails?.AirlineInfo?.AirlineName,
                    flightNumber: seg.FlightDetails?.FirstName,
                    from: seg.DepartureAirport?.city,
                    fromCode: seg.DepartureAirport?.SSRCode,
                    to: seg.ArrivalAirport?.city,
                    toCode: seg.ArrivalAirport?.SSRCode,
                    departureTime: formatTime(seg.DepartureTime),
                    arrivalTime: formatTime(seg.ArrivalTime),
                    duration: seg.Duration,
                    isInternational: seg.IsInternationalAndDomestic
                }))
            },
            {
                id: 2,
                airline: 'IndiGo',
                code: '6E 2345',
                departureTime: '08:00 AM',
                arrivalTime: formatTime(arrivalTime),
                price: currentPrice - 100,
                stops: isConnectingFlight ? `${segments.length - 1} Stop` : 'Non Stop',
                from: fromCode,
                to: toCode,
                duration: `${Math.floor(totalDuration / 60)}h ${totalDuration % 60}m`,
                departureDateTime: departureTime,
                isRecommended: false,
                segments: []
            },
            {
                id: 3,
                airline: 'SpiceJet',
                code: 'SG 8876',
                departureTime: '07:30 PM',
                arrivalTime: formatTime(arrivalTime),
                price: currentPrice + 300,
                stops: '1 Stop',
                from: fromCode,
                to: toCode,
                duration: '4h 30m',
                departureDateTime: departureTime,
                isRecommended: false,
                segments: []
            }
        ];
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
        if (!selectedDate || !selectedFlight) {
            alert('Please select a new date and flight');
            return;
        }

        if (!validateTravelers()) {
            alert('Please fix the errors in traveler information');
            setActiveTab('travelers');
            return;
        }

        setIsLoading(true);
        try {
            const modificationData = {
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
                journeyType: getJourneyType()
            };

            await onConfirm(modificationData);
            onClose();
        } catch (error) {
            console.error('Modification failed:', error);
            alert('Failed to modify booking. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Traveler Form Card Component
    const TravelerFormCard = ({ traveler, index }: { traveler: TravelerFormData; index: number }) => {
        const dateRange = getDateRangeForType(traveler.type);
        
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-gray-900">
                        {traveler.type} {index + 1}
                    </h4>
                    {travelers.length > 1 && (
                        <button
                            onClick={() => removeTraveler(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                        >
                            Remove
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <select
                            value={traveler.title}
                            onChange={(e) => updateTraveler(index, 'title', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="Mr">Mr</option>
                            <option value="Ms">Ms</option>
                            <option value="Mrs">Mrs</option>
                            <option value="Master">Master</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                        <input
                            type="text"
                            value={traveler.firstName}
                            onChange={(e) => updateTraveler(index, 'firstName', validateNameInput(e.target.value, 'firstName'))}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                nameErrors[`firstName_${index}`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {nameErrors[`firstName_${index}`] && (
                            <p className="text-red-500 text-xs mt-1">{nameErrors[`firstName_${index}`]}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                        <input
                            type="text"
                            value={traveler.lastName}
                            onChange={(e) => updateTraveler(index, 'lastName', validateNameInput(e.target.value, 'lastName'))}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                nameErrors[`lastName_${index}`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {nameErrors[`lastName_${index}`] && (
                            <p className="text-red-500 text-xs mt-1">{nameErrors[`lastName_${index}`]}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                        <input
                            type="date"
                            value={traveler.dateOfBirth}
                            min={dateRange.min}
                            max={dateRange.max}
                            onChange={(e) => updateTraveler(index, 'dateOfBirth', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                nameErrors[`dob_${index}`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {nameErrors[`dob_${index}`] && (
                            <p className="text-red-500 text-xs mt-1">{nameErrors[`dob_${index}`]}</p>
                        )}
                    </div>

                    {/* Passport Details Section */}
                    <div className="md:col-span-2">
                        <details className="mt-2">
                            <summary className="text-sm text-blue-600 cursor-pointer hover:text-blue-800">
                                Passport Details (Optional)
                            </summary>
                            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Passport Number</label>
                                    <input
                                        type="text"
                                        value={traveler.passportNumber}
                                        onChange={(e) => updateTraveler(index, 'passportNumber', e.target.value.toUpperCase())}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter passport number"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nationality</label>
                                    <input
                                        type="text"
                                        value={traveler.passportNationality}
                                        onChange={(e) => updateTraveler(index, 'passportNationality', e.target.value.toUpperCase())}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        placeholder="IN"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Passport Issue Date</label>
                                    <input
                                        type="date"
                                        value={traveler.passportIssueDate}
                                        onChange={(e) => updateTraveler(index, 'passportIssueDate', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Passport Expiry Date</label>
                                    <input
                                        type="date"
                                        value={traveler.passportExpiryDate}
                                        onChange={(e) => updateTraveler(index, 'passportExpiryDate', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </details>
                    </div>
                </div>
            </div>
        );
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
                            className={`py-3 px-4 font-medium text-sm transition-colors ${
                                activeTab === 'booking'
                                    ? 'text-blue-600 border-b-2 border-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Current Booking
                        </button>
                        <button
                            onClick={() => setActiveTab('travelers')}
                            className={`py-3 px-4 font-medium text-sm transition-colors ${
                                activeTab === 'travelers'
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

                    {/* Travelers Section - Editable */}
                    {activeTab === 'travelers' && (
                        <div className="mb-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Traveler Information</h3>
                                <button
                                    onClick={() => setShowAddTraveler(!showAddTraveler)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                                >
                                    + Add Traveler
                                </button>
                            </div>

                            {/* Add Traveler Form */}
                            {showAddTraveler && (
                                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                    <div className="flex items-center gap-4">
                                        <select
                                            value={newTravelerType}
                                            onChange={(e) => setNewTravelerType(e.target.value as any)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg"
                                        >
                                            <option value="ADULT">Adult</option>
                                            <option value="CHILD">Child (2-11 years)</option>
                                            <option value="INFANT">Infant (0-2 years)</option>
                                        </select>
                                        <button
                                            onClick={addTraveler}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                        >
                                            Add
                                        </button>
                                        <button
                                            onClick={() => setShowAddTraveler(false)}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Traveler Forms */}
                            {travelers.map((traveler, index) => (
                                <TravelerFormCard key={index} traveler={traveler} index={index} />
                            ))}

                            {/* Summary */}
                            <div className="bg-blue-50 rounded-lg p-4 mt-4">
                                <h4 className="font-semibold text-gray-900 mb-2">Passenger Summary</h4>
                                <div className="flex gap-4 text-sm">
                                    <span>Adults: {travelers.filter(t => t.type === 'ADULT').length}</span>
                                    <span>Children: {travelers.filter(t => t.type === 'CHILD').length}</span>
                                    <span>Infants: {travelers.filter(t => t.type === 'INFANT').length}</span>
                                    <span>Total: {travelers.length}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Choose New Travel Date - Only show when booking tab is active */}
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

                                            <button
                                                onClick={() => {
                                                    const container = document.querySelector('.overflow-x-auto');
                                                    if (container) container.scrollBy({ left: -200, behavior: 'smooth' });
                                                }}
                                                className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white rounded-full shadow-lg p-2 hover:bg-gray-100"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => {
                                                    const container = document.querySelector('.overflow-x-auto');
                                                    if (container) container.scrollBy({ left: 200, behavior: 'smooth' });
                                                }}
                                                className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-white rounded-full shadow-lg p-2 hover:bg-gray-100"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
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
                                    ) : (
                                        <div className="space-y-3 max-h-[500px] overflow-y-auto">
                                            {availableFlights.map((flight, index) => (
                                                <ModificationFlightDisplayCard
                                                    key={flight.id || index}
                                                    flight={flight}
                                                    currentPrice={currentPrice}
                                                    isSelected={selectedFlight?.id === flight.id}
                                                    onSelect={() => handleFlightSelect(flight)}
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
                            disabled={!selectedDate || !selectedFlight || isLoading || (activeTab === 'booking' && !selectedFlight)}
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
        </div>
    );
};

export default FlightModificationModal;