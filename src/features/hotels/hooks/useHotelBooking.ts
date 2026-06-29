import { useState } from 'react';

type BookingStep = 'idle' | 'precheck' | 'commit' | 'confirmed' | 'error';

export const useHotelBooking = () => {
  const [step, setStep] = useState<BookingStep>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const precheck = async (precheckParams: any) => {
    setIsLoading(true);
    setStep('precheck');
    setError(null);
    try {
      // TODO: Call precheckBooking from hotelBookingService
      // const result = await hotelBookingService.precheckBooking(precheckParams);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsLoading(false);
      return true;
    } catch (err: any) {
      setError(err.message || 'Precheck failed');
      setStep('error');
      setIsLoading(false);
      return false;
    }
  };

  const commit = async (commitParams: any) => {
    setIsLoading(true);
    setStep('commit');
    setError(null);
    try {
      // TODO: Call commitBooking from hotelBookingService
      // const result = await hotelBookingService.commitBooking(commitParams);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setBookingId('TEST_BOOKING_123'); // Mock result
      setStep('confirmed');
      setIsLoading(false);
      return true;
    } catch (err: any) {
      setError(err.message || 'Booking commit failed');
      setStep('error');
      setIsLoading(false);
      return false;
    }
  };

  return { step, isLoading, error, precheck, commit, bookingId };
};
