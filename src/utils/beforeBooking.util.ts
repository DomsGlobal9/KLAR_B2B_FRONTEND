export const extractFlightDetailsFromOnewayReview = (data: any, tripIndex: number, segmentIndex: number) => {
    try {
        const tripInfo = data?.TripInformation?.[tripIndex] || data?.mappedData?.TripInformation?.[tripIndex];
        if (!tripInfo) return null;

        const segmentInfo = tripInfo?.SegmentInformation?.[segmentIndex];
        if (!segmentInfo) return null;

        const departureAirport = segmentInfo.DepartureAirport;
        const arrivalAirport = segmentInfo.ArrivalAirport;
        const flightDetailsData = segmentInfo.FlightDetails;
        const departureTime = segmentInfo.DepartureTime;
        const arrivalTime = segmentInfo.ArrivalTime;
        const duration = segmentInfo.Duration;
        const paxInfo = data?.searchQuery?.paxInfo || data?.mappedData?.searchQuery?.paxInfo;
        const ssrInfo = segmentInfo.ssrInfo || {};

        const totalPriceList = tripInfo?.TotalPriceList;
        const fareDetails = totalPriceList?.[0]?.FareDetails?.AdultFare;
        const baggage = fareDetails?.BaggageInfo || {};

        const totalPassengers = (paxInfo?.AdultFare || 0) + (paxInfo?.ChildFare || 0) + (paxInfo?.INFANT || 0);

        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;
        const formattedDuration = `${hours}h ${minutes}m`;

        const formatDateTime = (dateTimeStr: string) => {
            if (!dateTimeStr) return { date: '', time: '' };
            const date = new Date(dateTimeStr);
            return {
                date: date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
                time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
            };
        };

        // FIXED: Changed from 'en-US' to 'en-IN' to match DD/MM/YYYY format
        const formatDateFull = (dateTimeStr: string) => {
            if (!dateTimeStr) return '';
            const date = new Date(dateTimeStr);
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        };

        const departure = formatDateTime(departureTime);
        const arrival = formatDateTime(arrivalTime);

        const refundableType = fareDetails?.RefundableType;

        let checkInBaggage = baggage.CheckInBaggage || '';
        if (checkInBaggage) {
            checkInBaggage = checkInBaggage.replace('Kilograms', 'Kg').trim();
        }

        return {
            origin: departureAirport?.city || '',
            destination: arrivalAirport?.city || '',
            originAirport: departureAirport?.AirlineName || '',
            destinationAirport: arrivalAirport?.AirlineName || '',
            departureDate: departure.date || '',
            departureTime: departure.time || '',
            arrivalDate: formatDateFull(arrivalTime),
            arrivalTime: arrival.time || '',
            duration: formattedDuration,
            stops: segmentInfo.NumberOfStops || 0,
            airline: flightDetailsData?.AirlineInfo?.AirlineName || '',
            flightNumber: flightDetailsData?.FlightNumber || '',
            refundableType: refundableType,
            baggage: {
                checkIn: checkInBaggage || '',
                cabin: baggage.ClassCode || ''
            },
            passengerCount: totalPassengers,
            adultCount: paxInfo?.AdultFare || 0,
            childCount: paxInfo?.ChildFare || 0,
            infantCount: paxInfo?.INFANT || 0,
            baggageOptions: ssrInfo.BAGGAGE || [],
            mealOptions: ssrInfo.MEAL || []
        };
    } catch (error) {
        console.error('Error extracting flight details from onewayReviewData:', error);
        return null;
    }
};