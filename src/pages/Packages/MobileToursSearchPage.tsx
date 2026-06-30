// import React, { useState } from 'react';
// import { MobileToursAndPackagesSearchSection } from './MobileToursAndPackagesSearchSection';

// const MobileToursSearchPage = () => {
//   const [from, setFrom] = useState('');
//   const [to, setTo] = useState('');
//   const [departureDate, setDepartureDate] = useState('');
//   const [returnDate, setReturnDate] = useState('');
//   // ... define all other state variables required by MobileSearchProps here

//   return (
//     <MobileToursAndPackagesSearchSection 
//       from={from}
//       setFrom={setFrom}
//       to={to}
//       setTo={setTo}
//       departureDate={departureDate}
//       // ... pass all remaining properties here
//     />
//   );
// };

//   export default MobileToursSearchPage;
































import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileToursAndPackagesSearchSection } from './MobileToursAndPackagesSearchSection';
import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';

const MobileToursSearchPage: React.FC = () => {
  const navigate = useNavigate();

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = getTodayDate();

  // --- State Declarations ---
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departureDate, setDepartureDate] = useState(today);
  const [returnDate, setReturnDate] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [travelClass, setTravelClass] = useState('');
  const [fareType, setFareType] = useState('Regular');
  const [showTravelerCard, setShowTravelerCard] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [isSearching, setIsSearching] = useState(false);

  // --- Refs ---
  const travelerCardRef = useRef<HTMLDivElement>(null);
  const travelerButtonRef = useRef<HTMLButtonElement>(null);

  // --- Logic & Handlers ---
  const totalTravelers = adults + children + infants;

  const validateTravelerCounts = () => {
    if (children > adults || infants > adults) {
      return { isValid: false, error: 'Children/Infants cannot exceed adults' };
    }
    return { isValid: true, error: null };
  };

  const runValidation = () => {
    const validationParams = {
      tripType: 'return',
      from,
      to,
      departureDate,
      returnDate,
      adults,
      children,
      infants,
      today,
    };
    const result = FlightSearchValidator.validate(validationParams);
    setValidationErrors(result.errors);
    return result.isValid;
  };

  const markFieldAsTouched = (field: string) => {
    setTouchedFields((prev) => new Set(prev).add(field));
    runValidation();
  };

  const getFieldError = (field: string): string | undefined => {
    if (!touchedFields.has(field)) return undefined;
    return validationErrors.find((error) => error.field === field)?.message;
  };

  const handleToursSearch = async () => {
    if (isSearching) return;
    const allFields = new Set<string>(['from', 'to', 'departureDate', 'returnDate', 'travelers']);
    setTouchedFields(allFields);

    const isValid = runValidation();
    if (!isValid) return;

    setIsSearching(true);
    try {
      const extractCode = (loc: string) => {
        const match = loc.match(/\(([A-Z]{3})\)/);
        return match ? match[1] : loc.trim();
      };

      const segmentsForStorage = [
        { from, to, date: departureDate },
        { from: to, to: from, date: returnDate },
      ];

      const routeInfos = [
        {
          fromCityOrAirport: { code: extractCode(from) },
          toCityOrAirport: { code: extractCode(to) },
          travelDate: departureDate,
        },
        {
          fromCityOrAirport: { code: extractCode(to) },
          toCityOrAirport: { code: extractCode(from) },
          travelDate: returnDate,
        },
      ];

      const cabinClassMap: Record<string, string> = {
        Economy: 'ECONOMY',
        'Premium Economy': 'PREMIUM_ECONOMY',
        Business: 'BUSINESS',
        'First Class': 'FIRST',
      };

      const params = {
        tripType: 'round-trip',
        from,
        to,
        departureDate,
        returnDate,
        segments: segmentsForStorage,
        travelers: `${adults + children + infants}`,
        class: travelClass ? cabinClassMap[travelClass] || '' : '',
        fareType,
        travelerDetails: { adults, children, infants, total: adults + children + infants },
        searchQuery: {
          cabinClass: travelClass ? cabinClassMap[travelClass] || '' : '',
          paxInfo: {
            ADULT: adults.toString(),
            CHILD: children.toString(),
            INFANT: infants.toString(),
          },
          routeInfos,
        },
      };

      sessionStorage.setItem('toursSearchParams', JSON.stringify(params));
      navigate('/packages/search');
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setTimeout(() => setIsSearching(false), 1000);
    }
  };

  return (
    <MobileToursAndPackagesSearchSection
      from={from}
      setFrom={setFrom}
      to={to}
      setTo={setTo}
      departureDate={departureDate}
      setDepartureDate={setDepartureDate}
      returnDate={returnDate}
      setReturnDate={setReturnDate}
      adults={adults}
      setAdults={setAdults}
      childrenCount={children}
      setChildren={setChildren}
      infants={infants}
      setInfants={setInfants}
      travelClass={travelClass}
      setTravelClass={setTravelClass}
      fareType={fareType}
      setFareType={setFareType}
      totalTravelers={totalTravelers}
      showTravelerCard={showTravelerCard}
      setShowTravelerCard={setShowTravelerCard}
      travelerButtonRef={travelerButtonRef}
      travelerCardRef={travelerCardRef}
      validateTravelerCounts={validateTravelerCounts}
      getFieldError={getFieldError}
      markFieldAsTouched={markFieldAsTouched}
      handleToursSearch={handleToursSearch}
      isSearching={isSearching}
      today={today}
    />
  );
};

export default MobileToursSearchPage;