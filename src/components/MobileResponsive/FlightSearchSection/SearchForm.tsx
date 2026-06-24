import React, { useState } from 'react';
import OnewayLogo from '../../../../public/logo/OnewayLogo.png';
import Round from '../../../../public/logo/RoundLogo.png';
import Multi from '../../../../public/logo/MultiLogo.png';
import SearchLogo from '../../../../public/logo/si_inflight-line.png';
import BestPrice from '../../../../public/logo/BestPrice.png';
import Flexible from '../../../../public/logo/Flexible.png';
import Secure from '../../../../public/logo/Secure.png';
import OneWayForm from './SearchForm/OneWayForm';
import RoundTripForm from './SearchForm/RoundTripForm';
import { DateField, TravellerOptions, TravellerField } from './SearchForm/IndividualComp';
import MultiCityForm, { CitySegment } from './SearchForm/MultiCityForm';
import { useSearchValidation } from './SearchForm/hooks/useSearchValidation';

type TripType = 'round' | 'oneway' | 'multi';

interface SearchFormProps {
  tripType: TripType;
  setTripType: (type: TripType) => void;
  onSearch?: (data: any) => void;
  isLoading?: boolean;
}

const SearchForm: React.FC<SearchFormProps> = ({
  tripType,
  setTripType,
  onSearch,
  isLoading = false
}) => {
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState({
    adults: 1,
    children: 0,
    infants: 0
  });
  const [travelClass, setTravelClass] = useState('Economy');
  const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);

  const [roundFrom, setRoundFrom] = useState('');
  const [roundFromCode, setRoundFromCode] = useState('');
  const [roundFromAirportName, setRoundFromAirportName] = useState('');
  const [roundTo, setRoundTo] = useState('');
  const [roundToCode, setRoundToCode] = useState('');
  const [roundToAirportName, setRoundToAirportName] = useState('');

  const [from, setFrom] = useState('');
  const [fromCode, setFromCode] = useState('');
  const [fromAirportName, setFromAirportName] = useState('');
  const [to, setTo] = useState('');
  const [toCode, setToCode] = useState('');
  const [toAirportName, setToAirportName] = useState('');

  const [multiCitySegments, setMultiCitySegments] = useState<CitySegment[]>([
    { id: 1, from: '', fromCode: '', to: '', toCode: '', departureDate: '' },
    { id: 2, from: '', fromCode: '', to: '', toCode: '', departureDate: '' }
  ]);

  // ===== VALIDATION HOOK =====
  const {
    errors,
    touched,
    validateCities,
    validateDates,
    markTouched,
    getFieldError,
    getDateError,
    getMinDate,
  } = useSearchValidation();

  const totalPassengers = passengers.adults + passengers.children + passengers.infants;

  const tabs = [
    { id: 'oneway', label: 'One Way', icon: OnewayLogo },
    { id: 'round', label: 'Round Trip', icon: Round },
    { id: 'multi', label: 'Multi City', icon: Multi },
  ];

  // ===== HANDLERS WITH VALIDATION =====

  const handleFromChange = (city: string, code: string, airportName: string) => {
    setFrom(city);
    setFromCode(code);
    setFromAirportName(airportName);
    validateCities(city, to, 'oneway');
    markTouched('from');
  };

  const handleToChange = (city: string, code: string, airportName: string) => {
    setTo(city);
    setToCode(code);
    setToAirportName(airportName);
    validateCities(from, city, 'oneway');
    markTouched('to');
  };

  const handleRoundFromChange = (city: string, code: string, airportName: string) => {
    setRoundFrom(city);
    setRoundFromCode(code);
    setRoundFromAirportName(airportName);
    validateCities(city, roundTo, 'round');
    markTouched('roundFrom');
  };

  const handleRoundToChange = (city: string, code: string, airportName: string) => {
    setRoundTo(city);
    setRoundToCode(code);
    setRoundToAirportName(airportName);
    validateCities(roundFrom, city, 'round');
    markTouched('roundTo');
  };

  // ===== DATE HANDLERS WITH VALIDATION =====
  const handleDepartDateChange = (date: string) => {
    setDepartDate(date);
    if (tripType === 'oneway') {
      validateDates(date, null, 'oneway');
    } else if (tripType === 'round') {
      validateDates(date, returnDate, 'round');
    }
    markTouched('departDate');
  };

  const handleReturnDateChange = (date: string) => {
    setReturnDate(date);
    validateDates(departDate, date, 'round');
    markTouched('returnDate');
  };

  const addCitySegment = () => {
    if (multiCitySegments.length < 4) {
      const newId = Math.max(...multiCitySegments.map(s => s.id)) + 1;
      setMultiCitySegments([...multiCitySegments, {
        id: newId,
        from: '',
        fromCode: '',
        to: '',
        toCode: '',
        departureDate: ''
      }]);
    }
  };

  const removeCitySegment = (id: number) => {
    if (multiCitySegments.length > 2) {
      setMultiCitySegments(multiCitySegments.filter(segment => segment.id !== id));
    }
  };

  // ===== FIXED: updateCitySegment with past date blocking =====
  const updateCitySegment = (id: number, field: string, value: string) => {
    // ===== BLOCK PAST DATES =====
    if (field === 'departureDate' && value) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = new Date(value);
      selectedDate.setHours(0, 0, 0, 0);
      
      // If selected date is before today, don't update
      if (selectedDate < today) {
        return;
      }
    }
    // ===== END OF BLOCK =====

    setMultiCitySegments(multiCitySegments.map(segment =>
      segment.id === id ? { ...segment, [field]: value } : segment
    ));

    // City validation for from/to
    if (field === 'from' || field === 'to') {
      const segment = multiCitySegments.find(s => s.id === id);
      if (segment) {
        const from = field === 'from' ? value : segment.from;
        const to = field === 'to' ? value : segment.to;
        validateCities(from, to, 'multi', id);
        markTouched(`segment_${id}_${field}`);
      }
    }

    // Date validation
    if (field === 'departureDate') {
      const updatedSegments = multiCitySegments.map(segment =>
        segment.id === id ? { ...segment, [field]: value } : segment
      );
      validateDates('', null, 'multi', updatedSegments);
      markTouched(`segment_${id}_date`);
    }
  };

  const handleSwap = () => {
    if (tripType === 'oneway') {
      setFrom(to);
      setFromCode(toCode);
      setFromAirportName(toAirportName);
      setTo(from);
      setToCode(fromCode);
      setToAirportName(fromAirportName);
    } else if (tripType === 'round') {
      setRoundFrom(roundTo);
      setRoundFromCode(roundToCode);
      setRoundFromAirportName(roundToAirportName);
      setRoundTo(roundFrom);
      setRoundToCode(roundFromCode);
      setRoundToAirportName(roundFromAirportName);
    }
  };

  // ===== SEARCH WITH VALIDATION =====
  const handleSearchClick = () => {
    if (isLoading) return;

    // ===== VALIDATION CHECKS =====

    // ONE WAY VALIDATION
    if (tripType === 'oneway') {
      if (from && to && from.toLowerCase() === to.toLowerCase()) {
        alert('Origin and destination cannot be same');
        return;
      }
      if (!from || !to || !departDate) {
        alert('Please fill in all fields (From, To, and Departure Date)');
        return;
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const depDate = new Date(departDate);
      depDate.setHours(0, 0, 0, 0);
      if (depDate < today) {
        alert('Departure date cannot be in the past');
        return;
      }
    }

    // ROUND TRIP VALIDATION
    else if (tripType === 'round') {
      if (roundFrom && roundTo && roundFrom.toLowerCase() === roundTo.toLowerCase()) {
        alert('Origin and destination cannot be same');
        return;
      }
      if (!roundFrom || !roundTo || !departDate || !returnDate) {
        alert('Please fill in all fields (From, To, Departure Date, and Return Date)');
        return;
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const depDate = new Date(departDate);
      depDate.setHours(0, 0, 0, 0);
      const retDate = new Date(returnDate);
      retDate.setHours(0, 0, 0, 0);

      if (depDate < today) {
        alert('Departure date cannot be in the past');
        return;
      }
      if (retDate < today) {
        alert('Return date cannot be in the past');
        return;
      }
      if (retDate < depDate) {
        alert('Return date cannot be before departure date');
        return;
      }
    }

    // MULTI CITY VALIDATION
    else if (tripType === 'multi') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < multiCitySegments.length; i++) {
        const seg = multiCitySegments[i];

        if (seg.from && seg.to && seg.from.toLowerCase() === seg.to.toLowerCase()) {
          alert(`Segment ${i + 1}: Origin and destination cannot be same`);
          return;
        }
        if (!seg.from || !seg.to || !seg.departureDate) {
          alert(`Segment ${i + 1}: Please fill in all fields`);
          return;
        }
        const segDate = new Date(seg.departureDate);
        segDate.setHours(0, 0, 0, 0);
        if (segDate < today) {
          alert(`Segment ${i + 1}: Date cannot be in the past`);
          return;
        }
        if (i > 0) {
          const prevSeg = multiCitySegments[i - 1];
          if (prevSeg.departureDate) {
            const prevDate = new Date(prevSeg.departureDate);
            prevDate.setHours(0, 0, 0, 0);
            if (segDate < prevDate) {
              alert(`Segment ${i + 1}: Date must be same or after Segment ${i} (${prevSeg.departureDate})`);
              return;
            }
          }
        }
      }
    }

    // ===== REST OF YOUR EXISTING CODE =====
    let formData: any = {
      tripType: tripType,
      passengers: passengers,
      travelClass: travelClass
    };

    if (tripType === 'oneway') {
      formData = {
        ...formData,
        from: from,
        fromCode: fromCode,
        to: to,
        toCode: toCode,
        departDate: departDate
      };
    } else if (tripType === 'round') {
      formData = {
        ...formData,
        from: roundFrom,
        fromCode: roundFromCode,
        to: roundTo,
        toCode: roundToCode,
        departDate: departDate,
        returnDate: returnDate
      };
    } else if (tripType === 'multi') {
      formData = {
        ...formData,
        segments: multiCitySegments
      };
    }

    if (onSearch) {
      onSearch(formData);
    } else {
      console.log('No search handler provided');
    }
  };

  const renderTripForm = () => {
    switch (tripType) {
      case 'oneway':
        return (
          <OneWayForm
            from={from}
            fromCode={fromCode}
            fromAirportName={fromAirportName}
            to={to}
            toCode={toCode}
            toAirportName={toAirportName}
            onFromChange={handleFromChange}
            onFromCodeChange={setFromCode}
            onToChange={handleToChange}
            onToCodeChange={setToCode}
            onSwap={handleSwap}
            errors={{ from: getFieldError('from'), to: getFieldError('to') }}
            touched={{ from: touched.from, to: touched.to }}
          />
        );
      case 'round':
        return (
          <RoundTripForm
            from={roundFrom}
            fromCode={roundFromCode}
            fromAirportName={roundFromAirportName}
            to={roundTo}
            toCode={roundToCode}
            toAirportName={roundToAirportName}
            onFromChange={handleRoundFromChange}
            onFromCodeChange={setRoundFromCode}
            onToChange={handleRoundToChange}
            onToCodeChange={setRoundToCode}
            onSwap={handleSwap}
            errors={{ from: getFieldError('roundFrom'), to: getFieldError('roundTo') }}
            touched={{ from: touched.roundFrom, to: touched.roundTo }}
          />
        );
      case 'multi':
        return (
          <MultiCityForm
            segments={multiCitySegments}
            onUpdateSegment={updateCitySegment}
            onAddSegment={addCitySegment}
            onRemoveSegment={removeCitySegment}
            errors={errors.multiCity || {}}
            touched={touched}
            dateErrors={Object.keys(errors)
              .filter(key => key.startsWith('segment_') && key.endsWith('_date'))
              .reduce((acc, key) => {
                const id = parseInt(key.split('_')[1]);
                acc[id] = errors[key] as string;
                return acc;
              }, {} as { [key: number]: string })}
            minDates={multiCitySegments.reduce((acc, seg, index) => {
              acc[seg.id] = getMinDate(multiCitySegments, index);
              return acc;
            }, {} as { [key: number]: string })}
          />
        );
      default:
        return null;
    }
  };

 const renderBottomSection = () => {
  // Multi City - no date fields here (dates are inside segments)
  if (tripType === 'multi') {
    return null;
  }

  // One Way - Show only Departure Date (full width)
  if (tripType === 'oneway') {
    return (
      <div className="grid grid-cols-1 gap-3 mt-4">
        <DateField
          label="Departure Date"
          value={departDate}
          min={new Date().toISOString().split('T')[0]}
          onChange={handleDepartDateChange}
          error={getDateError()}
          touched={touched.departDate}
        />
      </div>
    );
  }

  // Round Trip - Show both Departure and Return Date (keep as is)
  return (
    <div className="grid grid-cols-2 gap-3 mt-4">
      <DateField
        label="Departure Date"
        value={departDate}
        min={new Date().toISOString().split('T')[0]}
        onChange={handleDepartDateChange}
        error={getDateError()}
        touched={touched.departDate}
      />
      <DateField
        label="Return Date"
        value={returnDate}
        min={departDate || new Date().toISOString().split('T')[0]}
        onChange={handleReturnDateChange}
        error={getDateError()}
        touched={touched.returnDate}
      />
    </div>
  );
};

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
      <div className="flex gap-1 bg-white rounded-xl p-1 mb-5 border border-[#7F0909]/30" style={{ borderWidth: '0.6px' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTripType(tab.id as TripType)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-0.5 ${tripType === tab.id
              ? 'bg-[#F5E7E7] text-[#7F0909] border border-[#7F0909]'
              : 'text-gray-400 hover:bg-gray-100'
              }`}
            style={tripType === tab.id ? { borderWidth: '0.6px' } : {}}
          >
            <img
              src={tab.icon}
              alt={tab.label}
              className={`w-4 h-4 object-contain ${tripType === tab.id
                ? 'filter brightness-0 saturate-100 invert-[20%] sepia-[80%] saturate-[1000%] hue-rotate-[320deg]'
                : 'filter grayscale opacity-50'
                }`}
            />
            {tab.label}
          </button>
        ))}
      </div>

      {renderTripForm()}
      {renderBottomSection()}

      <TravellerField
        label="Travellers & Class"
        totalPassengers={totalPassengers}
        travelClass={travelClass}
        showDropdown={showTravellerDropdown}
        onToggle={() => setShowTravellerDropdown(!showTravellerDropdown)}
        onClose={() => setShowTravellerDropdown(false)}
      >
        <TravellerOptions
          adults={passengers.adults}
          children={passengers.children}
          infants={passengers.infants}
          travelClass={travelClass}
          onAdultChange={(count) => setPassengers(prev => ({ ...prev, adults: count }))}
          onChildChange={(count) => setPassengers(prev => ({ ...prev, children: count }))}
          onInfantChange={(count) => setPassengers(prev => ({ ...prev, infants: count }))}
          onClassChange={setTravelClass}
        />
      </TravellerField>

      <button
        onClick={handleSearchClick}
        disabled={isLoading}
        className={`w-full mt-5 py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-100 transition-colors duration-200 flex items-center justify-center gap-3 ${isLoading
          ? 'bg-gray-400 text-white cursor-not-allowed'
          : 'bg-[#7F0909] text-white hover:bg-blue-700'
          }`}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Searching Flights...</span>
          </>
        ) : (
          <>
            <span>Search Flights</span>
            <img src={SearchLogo} alt="search" className="w-7 h-7 object-contain" />
          </>
        )}
      </button>

      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-200">
        <div className="flex flex-col items-center text-center">
          <img src={BestPrice} alt="Best Price" className="w-6 h-6 object-contain mb-1" />
          <span className="text-xs font-semibold text-gray-700">Best Price</span>
          <span className="text-xs font-semibold text-gray-700">Guarantee</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <img src={Flexible} alt="Flexible" className="w-6 h-6 object-contain mb-1" />
          <span className="text-xs font-semibold text-gray-700">Flexible</span>
          <span className="text-xs font-semibold text-gray-700">Booking</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <img src={Secure} alt="Secure" className="w-6 h-6 object-contain mb-1" />
          <span className="text-xs font-semibold text-gray-700">Secure</span>
          <span className="text-xs font-semibold text-gray-700">Payments</span>
        </div>
      </div>
    </div>
  );
};

export default SearchForm;