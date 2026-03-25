export const applyFilters = (flights: any[], filters: any) => {
  if (!flights || flights.length === 0) return [];

  return flights.filter((f) => {

    // Stops
    if (filters.nonStop && f.stops !== 0) return false;
    if (filters.oneStop && f.stops !== 1) return false;

    // Price
    if (f.price < filters.priceMin || f.price > filters.priceMax) return false;

    // Airline (FIXED)
    const selectedAirlines = [];
    if (filters.indigo) selectedAirlines.push("IndiGo");
    if (filters.airIndia) selectedAirlines.push("AI Express");

    if (selectedAirlines.length && !selectedAirlines.includes(f.airline)) {
      return false;
    }

    // Arrival time (SAFE CHECK)
    if (f.arrival?.date && f.arrival?.time) {
      const hour = new Date(`${f.arrival.date}T${f.arrival.time}`).getHours();

      if (filters.arrivalBefore6 && hour >= 6) return false;
      if (filters.arrival6to12 && (hour < 6 || hour >= 12)) return false;
      if (filters.arrival12to6 && (hour < 12 || hour >= 18)) return false;
      if (filters.arrivalAfter6 && hour < 18) return false;
    }

    return true;
  });
};