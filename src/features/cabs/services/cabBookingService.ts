// This service manages cab booking business logic to keep UI components clean

export const cabBookingService = {
  buildBookingPayload: (cab: any, searchParams: any, traveller: any, markup: any) => {
    return {
      journeyInfo: {
        journeyType: searchParams.tripType,
        pickupTime: searchParams.pickupDate,
      },
      routeDetail: {
        pickup: searchParams.from,
        drop: searchParams.to,
      },
      quotationInfo: {
        quotationId: cab.rawQuote?.quotationId,
        vehicleType: cab.vehicleName,
      },
      pricingInfo: {
        baseFare: cab.price,
        markup: markup,
      },
      passengerDetail: {
        title: traveller.title,
        firstName: traveller.firstName,
        lastName: traveller.lastName,
        email: traveller.email,
        phone: traveller.phone,
      },
      // ...other required fields
    };
  },

  submitCabBooking: async (payload: any) => {
    // Call the actual cab.api.ts createCabBooking method here
    console.log('Submitting cab booking payload', payload);
    return { id: 'test_cab_id', status: 'CONFIRMED' };
  },

  handleWalletDebit: async (amount: number, description: string) => {
    // Implement wallet deduction logic
    console.log(`Debiting ₹${amount} for ${description}`);
    return { success: true };
  },

  handleWalletRefund: async (amount: number) => {
    // Auto-refund on failure
    console.log(`Refunding ₹${amount}`);
    return { success: true };
  },
};
