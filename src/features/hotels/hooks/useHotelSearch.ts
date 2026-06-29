import { useState, useEffect } from 'react';

export const useHotelSearch = () => {
  const [params, setParamsState] = useState<any>(() => {
    try {
      const stored = sessionStorage.getItem('hotelSearchParams');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const setParams = (newParams: any) => {
    setParamsState(newParams);
    sessionStorage.setItem('hotelSearchParams', JSON.stringify(newParams));
  };

  const reset = () => {
    setParamsState(null);
    sessionStorage.removeItem('hotelSearchParams');
  };

  // Simple nights calculation
  const nights =
    params?.checkIn && params?.checkOut
      ? Math.round(
          (new Date(params.checkOut).getTime() - new Date(params.checkIn).getTime()) /
            (1000 * 3600 * 24),
        )
      : 0;

  const isValid = !!(params?.destination && params?.checkIn && params?.checkOut && params?.rooms);

  return { params, setParams, nights, isValid, reset };
};
