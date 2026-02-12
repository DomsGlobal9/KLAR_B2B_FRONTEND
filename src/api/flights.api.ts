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

    return {
        id: flight.flightId,
        searchId: flight.segmentId,
        airline: flight.airline?.name || "Unknown",
        airlineCode: flight.airline?.code,
        flightNumber: safeString(flight.flightNumber),
        departure: {
            airport: safeString(flight.departure?.airportCode),
            time: safeString(flight.departure?.time),
            date: safeString(flight.departure?.date)
        },
        arrival: {
            airport: safeString(flight.arrival?.airportCode),
            time: safeString(flight.arrival?.time),
            date: safeString(flight.arrival?.date)
        },
        duration: typeof flight.duration === 'number' ? formatDuration(flight.duration) : safeString(flight.duration),
        price: typeof flight.lowestFare === 'number' ? flight.lowestFare : 0,
        stops: flight.stops === 0 ? "Non-stop" : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`,
        stopsCount: typeof flight.stops === 'number' ? flight.stops : 0,
        refundable: flight.refundable !== false,
        baggage: safeString(flight.baggage) || "15 Kg",
        class: safeString(flight.cabinClass) || "Economy",
        fareOptionsCount: typeof flight.fareOptionsCount === 'number' ? flight.fareOptionsCount : 0
    };
};

export const searchFlights = async (params: any) => {
    // If caller passes a pre-built `searchQuery`, use it but coerce types.
    let searchQuery: any;

    if (params && params.searchQuery) {
        const sq = params.searchQuery;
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
            }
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
                ADULT: adultCount,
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

    const payload = { searchQuery };

    const response = await flightsAPI.post("/flights/search", payload);

    if (response.data && response.data.data && Array.isArray(response.data.data.flights)) {
        return {
            ...response.data,
            data: {
                ...response.data.data,
                flights: response.data.data.flights.map(transformFlight)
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
