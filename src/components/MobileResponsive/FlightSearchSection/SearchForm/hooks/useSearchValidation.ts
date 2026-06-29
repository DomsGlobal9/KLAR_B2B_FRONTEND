// SearchForm/hooks/useSearchValidation.ts
import { useState, useCallback } from 'react';

type TripType = 'oneway' | 'round' | 'multi';

interface ValidationErrors {
  from?: string;
  to?: string;
  roundFrom?: string;
  roundTo?: string;
  departDate?: string;
  returnDate?: string;
  multiCity?: { [key: number]: { from?: string; to?: string } };
  [key: string]: any;
}

export const useSearchValidation = () => {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  // ===== CITY VALIDATION =====
  const validateCities = useCallback(
    (fromVal: string, toVal: string, type: TripType, segmentId?: number) => {
      const newErrors = { ...errors };
      const errorMsg = 'Origin and destination cannot be same';

      if (fromVal && toVal && fromVal.toLowerCase() === toVal.toLowerCase()) {
        if (type === 'oneway') {
          newErrors.from = errorMsg;
          newErrors.to = errorMsg;
        } else if (type === 'round') {
          newErrors.roundFrom = errorMsg;
          newErrors.roundTo = errorMsg;
        } else if (type === 'multi' && segmentId !== undefined) {
          if (!newErrors.multiCity) newErrors.multiCity = {};
          newErrors.multiCity[segmentId] = { from: errorMsg, to: errorMsg };
        }
      } else {
        if (type === 'oneway') {
          delete newErrors.from;
          delete newErrors.to;
        } else if (type === 'round') {
          delete newErrors.roundFrom;
          delete newErrors.roundTo;
        } else if (type === 'multi' && segmentId !== undefined) {
          if (newErrors.multiCity) {
            delete newErrors.multiCity[segmentId];
            if (Object.keys(newErrors.multiCity).length === 0) {
              delete newErrors.multiCity;
            }
          }
        }
      }

      setErrors(newErrors);
    },
    [errors],
  );

  // ===== DATE VALIDATION =====
  const validateDates = useCallback(
    (
      departDate: string,
      returnDate: string | null,
      type: TripType,
      segments?: any[], // ← Using 'any' to fix TypeScript errors
    ) => {
      const newErrors = { ...errors };
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const isPastDate = (dateStr: string) => {
        const date = new Date(dateStr);
        date.setHours(0, 0, 0, 0);
        return date < today;
      };

      const isDateAfter = (date1: string, date2: string) => {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        d1.setHours(0, 0, 0, 0);
        d2.setHours(0, 0, 0, 0);
        return d1 > d2;
      };

      // ONE WAY
      if (type === 'oneway') {
        if (departDate && isPastDate(departDate)) {
          newErrors.departDate = 'Departure date cannot be in the past';
        } else {
          delete newErrors.departDate;
        }
      }

      // ROUND TRIP
      if (type === 'round') {
        if (departDate && isPastDate(departDate)) {
          newErrors.departDate = 'Departure date cannot be in the past';
        } else {
          delete newErrors.departDate;
        }

        if (returnDate) {
          if (isPastDate(returnDate)) {
            newErrors.returnDate = 'Return date cannot be in the past';
          } else if (departDate && isDateAfter(returnDate, departDate)) {
            newErrors.returnDate = 'Return date cannot be before departure date';
          } else {
            delete newErrors.returnDate;
          }
        }
      }

      // MULTI CITY
      if (type === 'multi' && segments) {
        // Clear existing segment date errors
        Object.keys(newErrors).forEach((key) => {
          if (key.startsWith('segment_') && key.endsWith('_date')) {
            delete newErrors[key];
          }
        });

        let hasError = false;

        for (let i = 0; i < segments.length; i++) {
          const segment = segments[i];
          const dateStr = segment.departureDate;
          const errorKey = `segment_${segment.id}_date`;

          if (dateStr) {
            if (isPastDate(dateStr)) {
              newErrors[errorKey] = 'Date cannot be in the past';
              hasError = true;
            } else if (i > 0) {
              const prevSegment = segments[i - 1];
              if (prevSegment.departureDate) {
                const prevDate = new Date(prevSegment.departureDate);
                prevDate.setHours(0, 0, 0, 0);
                const currentDate = new Date(dateStr);
                currentDate.setHours(0, 0, 0, 0);

                if (currentDate < prevDate) {
                  newErrors[errorKey] =
                    `Date must be same or after previous segment (${prevSegment.departureDate})`;
                  hasError = true;
                }
              }
            }
          }
        }

        if (!hasError) {
          Object.keys(newErrors).forEach((key) => {
            if (key.startsWith('segment_') && key.endsWith('_date')) {
              delete newErrors[key];
            }
          });
        }
      }

      setErrors(newErrors);
    },
    [errors],
  );

  // ===== MARK FIELD AS TOUCHED =====
  const markTouched = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  // ===== GET FIELD ERROR =====
  const getFieldError = useCallback(
    (field: string, segmentId?: number) => {
      if (segmentId !== undefined) {
        return errors.multiCity?.[segmentId]?.[field as 'from' | 'to'] || '';
      }
      return (errors[field as keyof ValidationErrors] as string) || '';
    },
    [errors],
  );

  // ===== GET DATE ERROR =====
  const getDateError = useCallback(
    (segmentId?: number) => {
      if (segmentId !== undefined) {
        return (errors[`segment_${segmentId}_date`] as string) || '';
      }
      return errors.departDate || errors.returnDate || '';
    },
    [errors],
  );

  // ===== GET MIN DATE FOR MULTI CITY =====
  const getMinDate = useCallback((segments: any[], currentIndex: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];

    if (currentIndex === 0) {
      return todayStr;
    }

    const prevSegment = segments[currentIndex - 1];
    if (prevSegment && prevSegment.departureDate) {
      return prevSegment.departureDate;
    }

    return todayStr;
  }, []);

  // ===== CLEAR ALL ERRORS =====
  const clearErrors = useCallback(() => {
    setErrors({});
    setTouched({});
  }, []);

  return {
    errors,
    touched,
    validateCities,
    validateDates,
    markTouched,
    getFieldError,
    getDateError,
    getMinDate,
    clearErrors,
    setErrors,
  };
};
