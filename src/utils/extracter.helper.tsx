export const extractSeatPrice = (seatId: string, segmentId: string): number => {
    const seatMapData = JSON.parse(sessionStorage.getItem('seatMapResponse') || '{}');
    const flights = seatMapData?.data?.flights || [];

    for (const flight of flights) {
        if (flight.segmentId !== segmentId) continue;
        const rows = flight.seatMap?.rows || [];
        for (const row of rows) {
            const seat = row.seats?.find((s: any) => s.seatNo === seatId);
            if (seat) {
                console.log(`Seat ${seatId} on segment ${segmentId}: ₹${seat.price}`);
                return seat.price || 0;
            }
        }
    }
    console.warn(`Seat ${seatId} on segment ${segmentId} not found, using 0`);
    return 0;
};

export const extractMealPrice = (mealId: string, segmentId: string, priceData: any): number => {
    const flights = priceData?.data?.flights || [];
    for (const flight of flights) {
        if (flight.segmentId !== segmentId) continue;
        const fareOptions = flight.fareOptions?.[0];
        if (!fareOptions?.meals) continue;
        const segmentMealsData = fareOptions.meals[segmentId];
        if (!segmentMealsData) continue;

        const match = mealId.match(/\d+$/);
        if (match) {
            const idx = parseInt(match[0]);
            if (segmentMealsData[idx]) {
                const price = segmentMealsData[idx].amount || 0;
                console.log(`Meal ${mealId} on segment ${segmentId}: ₹${price}`);
                return price;
            }
        }
    }
    console.warn(`Meal ${mealId} on segment ${segmentId} not found, using 0`);
    return 0;
};

export const extractBaggagePrice = (baggageId: string, segmentId: string, priceData: any): number => {
    const flights = priceData?.data?.flights || [];
    for (const flight of flights) {
        if (flight.segmentId !== segmentId) continue;
        const fareOptions = flight.fareOptions?.[0];
        if (!fareOptions?.baggageOptions) continue;
        const segmentBaggageData = fareOptions.baggageOptions[segmentId];
        if (!segmentBaggageData) continue;

        const match = baggageId.match(/\d+$/);
        if (match) {
            const idx = parseInt(match[0]);
            if (segmentBaggageData[idx]) {
                const price = segmentBaggageData[idx].amount || 0;
                console.log(`Baggage ${baggageId} on segment ${segmentId}: ₹${price}`);
                return price;
            }
        }
    }
    console.warn(`Baggage ${baggageId} on segment ${segmentId} not found, using 0`);
    return 0;
};

// export const calculateTotalBaseFare = (priceData: any): number => {
//   const flights = priceData?.data?.flights || [];
//   let total = 0;
//   for (const flight of flights) {
//     const fareOption = flight.fareOptions?.[0];
//     if (fareOption) {
//       total += fareOption.totalFare || fareOption.baseFare || 0;
//     }
//   }
//   console.log(`Total Base Fare from all segments: ₹${total}`);
//   return total;
// };

export const calculateTotalBaseFare = (priceData: any): number => {
    // Use the totalFare from the response directly
    // DO NOT sum individual segments
    const totalFare = priceData?.data?.totalPrice?.totalFare || 0;
    console.log(`Total Base Fare from API: ₹${totalFare}`);
    return totalFare;
};

export const calculateSeatTotal = (
    selectedSeatPrices: Array<{ seatId: string, price: number, segmentId?: string, seatNumber?: string }>
): number => {
    let total = 0;
    for (const seat of selectedSeatPrices) {
        total += seat.price || 0;
    }
    console.log(`Seat Total from selectedSeatPrices: ₹${total}`);
    return total;
};

export const calculateMealTotal = (
    selectedMealsPerTravelerPerSegment: any,
    priceData: any
): { total: number; itemCount: number } => {
    let total = 0;
    let itemCount = 0;

    Object.values(selectedMealsPerTravelerPerSegment).forEach((travelerSelections: any) => {
        Object.entries(travelerSelections || {}).forEach(([segmentId, segmentMeals]: [string, any]) => {
            Object.entries(segmentMeals || {}).forEach(([mealId, quantity]: [string, any]) => {
                if (quantity <= 0) return;
                const price = extractMealPrice(mealId, segmentId, priceData);
                if (price > 0) {
                    total += price * quantity;
                    itemCount += quantity;
                }
            });
        });
    });

    console.log(`Meal Total: ₹${total} (${itemCount} items)`);
    return { total, itemCount };
};

export const calculateBaggageTotal = (
    selectedBaggagePerTravelerPerSegment: any,
    priceData: any
): { total: number; itemCount: number } => {
    let total = 0;
    let itemCount = 0;

    Object.values(selectedBaggagePerTravelerPerSegment).forEach((travelerSelections: any) => {
        Object.entries(travelerSelections || {}).forEach(([segmentId, segmentBaggage]: [string, any]) => {
            Object.entries(segmentBaggage || {}).forEach(([baggageId, quantity]: [string, any]) => {
                if (quantity <= 0) return;
                const price = extractBaggagePrice(baggageId, segmentId, priceData);
                if (price > 0) {
                    total += price * quantity;
                    itemCount += quantity;
                }
            });
        });
    });

    console.log(`Baggage Total: ₹${total} (${itemCount} items)`);
    return { total, itemCount };
};