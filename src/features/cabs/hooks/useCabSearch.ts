import { useState } from 'react';

export const useCabSearch = () => {
  const [params, setParamsState] = useState<any>(() => {
    try {
      const stored = sessionStorage.getItem('cabSearchParams');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const setParams = (newParams: any) => {
    setParamsState(newParams);
    sessionStorage.setItem('cabSearchParams', JSON.stringify(newParams));
  };

  const reset = () => {
    setParamsState(null);
    sessionStorage.removeItem('cabSearchParams');
  };

  const isValid = !!(params?.from && params?.to && params?.pickupDate && params?.passengers);

  return { params, setParams, isValid, reset };
};
