import axios from "axios";

const flightsAPI = axios.create({
    baseURL: "http://localhost:5372/api",
    timeout: 20000,
    headers: {
        "Content-Type": "application/json",
        "apikey": "312879d86166f2-27d9-4b96-ae2b-292a8d0108f8"
    },
});

const transformFlight = (flight: any) => {
    const formatDuration = (mins: number) => {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return `${h > 0 ? `${h}h ` : ''}${m}m`;
    };

    const safeString = (val: any): string => {
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return String(val);
        return '';
    };

    // Extract fare options from the API response
    const fareOptions = Array.isArray(flight.fareOptions) ? flight.fareOptions : [];

    // Calculate the lowest fare from fareOptions
    const lowestFare = fareOptions.length > 0
        ? Math.min(...fareOptions.map((fo: any) => fo.totalFare || fo.netFare || Infinity))
        : 0;

    // Get the cheapest fare option for default values
    const cheapestFare = fareOptions.length > 0
        ? fareOptions.reduce((min: any, fo: any) => (fo.totalFare || fo.netFare || Infinity) < (min.totalFare || min.netFare || Infinity) ? fo : min, fareOptions[0])
        : null;

    // Extract departure/arrival time in HH:MM format from datetime strings
    const extractTime = (dateTimeStr: string): string => {
        if (!dateTimeStr) return '';
        // Handle "2026-02-13T18:00" format
        if (dateTimeStr.includes('T')) {
            const timePart = dateTimeStr.split('T')[1];
            return timePart || '';
        }
        return dateTimeStr;
    };

    return {
        id: flight.flightId,
        searchId: flight.segmentId,
        airline: flight.airline?.name || "Unknown",
        airlineCode: flight.airline?.code,
        flightNumber: safeString(flight.flightNumber),
        departure: {
            airport: safeString(flight.departure?.airportCode),
            airportName: safeString(flight.departure?.airportName),
            city: safeString(flight.departure?.city),
            terminal: safeString(flight.departure?.terminal),
            time: extractTime(safeString(flight.departure?.time)),
            date: safeString(flight.departure?.date)
        },
        arrival: {
            airport: safeString(flight.arrival?.airportCode),
            airportName: safeString(flight.arrival?.airportName),
            city: safeString(flight.arrival?.city),
            terminal: safeString(flight.arrival?.terminal),
            time: extractTime(safeString(flight.arrival?.time)),
            date: safeString(flight.arrival?.date)
        },
        duration: typeof flight.duration === 'number' ? formatDuration(flight.duration) : safeString(flight.duration),
        durationMinutes: typeof flight.duration === 'number' ? flight.duration : 0,
        price: lowestFare,
        stops: flight.stops === 0 ? "Non-stop" : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`,
        stopsCount: typeof flight.stops === 'number' ? flight.stops : 0,
        refundable: cheapestFare?.refundable !== false,
        baggage: safeString(cheapestFare?.baggage?.checked || cheapestFare?.baggage?.cabin) || "15 Kg",
        cabinBaggage: safeString(cheapestFare?.baggage?.cabin) || "7 Kg",
        class: safeString(cheapestFare?.cabinClass) || "Economy",
        fareOptionsCount: fareOptions.length,
        fareOptions: fareOptions.map((fo: any) => ({
            id: fo.id,
            fareIdentifier: fo.fareIdentifier,
            cabinClass: fo.cabinClass,
            bookingClass: fo.bookingClass,
            fareBasis: fo.fareBasis,
            baseFare: fo.baseFare,
            taxesAndFees: fo.taxesAndFees,
            totalFare: fo.totalFare,
            netFare: fo.netFare,
            refundable: fo.refundable,
            baggage: fo.baggage,
            seatAvailability: fo.seatAvailability,
            isCorporateFare: fo.isCorporateFare
        })),
        isLcc: flight.airline?.isLcc || false,
        isInternational: flight.isInternational || false
    };
};

export const searchFlights = async (params: any) => {
    // If caller passes a pre-built `searchQuery`, use it but coerce types.
    let searchQuery: any;
    let requestedSearchType: string | undefined;

    if (params && params.searchQuery) {
        const sq = params.searchQuery;
        requestedSearchType = sq.searchType;
        const toNumber = (v: any) => {
            if (typeof v === 'number') return v;
            if (typeof v === 'string') return parseInt(v) || 0;
            return 0;
        };

        searchQuery = {
            cabinClass: sq.cabinClass?.toUpperCase(),
            paxInfo: {
                ADULT: toNumber(sq.paxInfo?.ADULT),
                CHILD: toNumber(sq.paxInfo?.CHILD),
                INFANT: toNumber(sq.paxInfo?.INFANT)
            },
            routeInfos: Array.isArray(sq.routeInfos)
                ? sq.routeInfos.map((r: any) => ({
                    fromCityOrAirport: { code: r.fromCityOrAirport?.code },
                    toCityOrAirport: { code: r.toCityOrAirport?.code },
                    travelDate: r.travelDate
                }))
                : [],
            searchModifiers: {
                isDirectFlight: Boolean(sq.searchModifiers?.isDirectFlight),
                isConnectingFlight: Boolean(sq.searchModifiers?.isConnectingFlight),
                pft: sq.searchModifiers?.pft?.toUpperCase() || sq.pft || 'REGULAR'
            },
            searchType: sq.searchType
        };
    } else {
        const adultCount = typeof params.travelers === 'string'
            ? (parseInt(params.travelers.split(' ')[0]) || 1)
            : (params.travelers || 1);

        const fromCode = params.fromCode || params.from?.split('(')[1]?.split(')')[0] || "BOM";
        const toCode = params.toCode || params.to?.split('(')[1]?.split(')')[0] || "DEL";

        const routeInfos = [
            {
                fromCityOrAirport: { code: fromCode },
                toCityOrAirport: { code: toCode },
                travelDate: params.departureDate
            }
        ];

        // If returnDate is provided, add the return journey
        if (params.returnDate) {
            routeInfos.push({
                fromCityOrAirport: { code: toCode },
                toCityOrAirport: { code: fromCode },
                travelDate: params.returnDate
            });
        }

        searchQuery = {
            cabinClass: params.class?.toUpperCase(),
            paxInfo: {
                ADULT: Number(adultCount),
                CHILD: 0,
                INFANT: 0
            },
            routeInfos,
            searchModifiers: {
                isDirectFlight: false,
                isConnectingFlight: true,
                pft: params.fareType?.toUpperCase() || "REGULAR"
            }
        };
    }

    const page = params.page || 1;
    const limit = params.limit || 10;
    const payload = { searchQuery };

    const response = await flightsAPI.post(`/flights/search?page=${page}&limit=${limit}`, payload);

    console.log('API Response Raw:', JSON.stringify(response.data, null, 2));

    if (response.data && response.data.data && Array.isArray(response.data.data.flights)) {
        const responseData = response.data.data;
        const searchType = responseData.searchType;
        const flights = responseData.flights;

        // If explicitly requested MULTICITY but got RETURN structure (onward/return combinations)
        // OR if it's a native MULTICITY response
        // A Leg has 'legNumber' or 'flights' array inside it.
        const isNativeMultiCity = searchType === 'MULTICITY' || (flights.length > 0 && (flights[0].legNumber !== undefined || Array.isArray(flights[0].flights)));

        // Check if we have Return-style bundled flights (onward + return) but want MultiCity Legs
        const isBundledReturn = (searchType === 'RETURN' || (flights.length > 0 && flights[0].onward && flights[0].return));

        if (isNativeMultiCity) {
            return response.data;
        }

        if (isBundledReturn && requestedSearchType === 'MULTICITY') {
            // Manually split bundled combinations into Legs
            // Use filtering to get unique flights for each leg
            const leg0Flights = new Map<string, any>();
            const leg1Flights = new Map<string, any>();

            flights.forEach((combo: any) => {
                const onward = combo.onward || combo.outbound;
                const ret = combo.return;

                if (onward) {
                    const tFlight = transformFlight(onward);
                    // Use flightNumber + departure time as unique key
                    const key = `${tFlight.flightNumber}-${tFlight.departure?.time}`;
                    if (!leg0Flights.has(key)) {
                        leg0Flights.set(key, tFlight);
                    }
                }
                if (ret) {
                    const tFlight = transformFlight(ret);
                    const key = `${tFlight.flightNumber}-${tFlight.departure?.time}`;
                    if (!leg1Flights.has(key)) {
                        leg1Flights.set(key, tFlight);
                    }
                }
            });

            return {
                ...response.data,
                data: {
                    ...response.data.data,
                    searchType: 'MULTICITY', // Force type to MULTICITY so UI renders it
                    flights: [
                        { legNumber: 0, flights: Array.from(leg0Flights.values()) },
                        { legNumber: 1, flights: Array.from(leg1Flights.values()) }
                    ]
                }
            };
        }

        return {
            ...response.data,
            data: {
                ...response.data.data,
                flights: response.data.data.flights.reduce((acc: any[], f: any) => {
                    const outboundFlight = f.outbound || f.onward;
                    if (outboundFlight && f.return) {
                        acc.push(transformFlight(outboundFlight));
                        acc.push(transformFlight(f.return));
                    } else {
                        acc.push(transformFlight(f));
                    }
                    return acc;
                }, [])
            }
        };
    }

    return response.data;
};

export const reviewFlight = async (searchId: string, priceIds: string[]) => {
    const payload = { searchId, priceIds };
    const response = await flightsAPI.post("/api/flightsreview/review", payload);
    return response.data;
};

export const revalidateFlight = async (reviewId: string) => {
    const payload = { reviewId };
    const response = await flightsAPI.post("/api/flightsreview/revalidate", payload);
    return response.data;
};

export const getFlightSegmentDetails = async (segmentId: string, payload: any) => {
    const response = await flightsAPI.post(`/flights/segment/${segmentId.split(",")[0]}`, payload);
    return response.data;
};
