// utils/normalizeFlights.ts

export const normalizeFlights = (searchType: string, data: any[]) => {

  if (searchType === "ONE_WAY") {
    return data.map((f) => ({
      id: f.flightId,
      airline: f.airline?.name,
      stops: f.stops,
      price: Math.min(...f.fareOptions.map((x: any) => x.totalFare)),
      departure: f.departure,
      arrival: f.arrival,
      duration: f.duration,
      raw: f
    }));
  }

  if (searchType === "RETURN") {
    return data.map((pair) => ({
      id: pair.combinationId,
      airline: pair.departure.airline,
      stops: pair.departure.stops + pair.return.stops,
      price: pair.totalFare,
      departure: pair.departure.departure,
      arrival: pair.return.arrival,
      duration: pair.departure.duration + pair.return.duration,
      raw: pair
    }));
  }

  if (searchType === "MULTI_CITY") {
    return data.flatMap((leg) =>
      leg.flights.map((f: any) => ({
        id: f.flightId,
        airline: f.airline.name,
        stops: f.stops,
        price: f.fareOptions?.[0]?.totalFare || 0,
        departure: f.departure,
        arrival: f.arrival,
        duration: f.duration,
        raw: f
      }))
    );
  }

  return [];
};