import React, { useState, useEffect } from 'react';
import AsyncSelect from 'react-select/async';
import { MapPin, Loader2 } from 'lucide-react';

interface CabLocationAutocompleteProps {
  value: string;
  onChange: (value: string, details?: { lat: number, long: number, city?: string, country?: string }) => void;
  placeholder?: string;
  className?: string;
  contextCity?: string; 
}

/**
 * CabLocationAutocomplete - Free OpenStreetMap (Photon) version
 * No API key required, zero-config, worldwide coverage.
 */
export default function CabLocationAutocomplete({
  value,
  onChange,
  placeholder = 'Search location...',
  className = '',
}: CabLocationAutocompleteProps) {
  const [valueState, setValueState] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Sync internal state with external value string
  useEffect(() => {
    if (!value) {
      setValueState(null);
    } else if (typeof value === 'string' && (!valueState || valueState.label !== value)) {
      setValueState({ label: value, value: null });
    }
  }, [value]);

  /**
   * Fetches suggestions from Photon (OpenStreetMap) API
   */
  const loadOptions = async (inputValue: string) => {
    if (inputValue.length < 3) return [];

    try {
        // Photon API is free and fast
        const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(inputValue)}&limit=10`);
        const data = await response.json();

        if (!data.features) return [];

        return data.features.map((feature: any) => {
            const props = feature.properties;
            const name = props.name || '';
            const city = props.city || props.state || '';
            const country = props.country || '';
            
            // Construct a clean, professional label
            const labelParts = [name, city, country].filter(p => p !== '' && p !== name);
            const fullLabel = labelParts.length > 0 ? `${name}, ${labelParts.join(', ')}` : name;

            return {
                label: fullLabel,
                value: feature, // Full GeoJSON feature for resolution
            };
        });
    } catch (error) {
        console.error("Photon Autocomplete fetch error:", error);
        return [];
    }
  };

  /**
   * Handles selection and extracts coordinates/metadata
   */
  const handleSelect = (selection: any) => {
    if (!selection) {
      setValueState(null);
      onChange('');
      return;
    }

    setValueState(selection);
    const feature = selection.value;
    const description = selection.label;

    if (feature && feature.geometry && feature.geometry.coordinates) {
        // Photon returns [longitude, latitude]
        const [long, lat] = feature.geometry.coordinates;
        
        const props = feature.properties;
        const city = props.city || props.state || props.name || '';
        const country = props.country || '';

        onChange(description, { 
            lat, 
            long, 
            city, 
            country 
        });
    } else {
        onChange(description);
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10 pl-1 pointer-events-none">
        {isLoading ? (
          <Loader2 className="w-4 h-4 text-orange-500 animate-spin" />
        ) : (
          <MapPin className="w-4 h-4 text-gray-400" />
        )}
      </div>
      <AsyncSelect
        cacheOptions
        loadOptions={loadOptions}
        value={valueState}
        onChange={handleSelect}
        onInputChange={(val) => {
            if (val.length > 0) setIsLoading(true);
            else setIsLoading(false);
        }}
        // Stop loading spinner once options are loaded
        noOptionsMessage={({ inputValue }) => {
            if (inputValue.length < 3) return "Type at least 3 characters...";
            return "No locations found";
        }}
        onBlur={() => setIsLoading(false)}
        placeholder={placeholder}
        isClearable
        className="free-places-autocomplete"
        classNamePrefix="react-select"
        styles={{
          input: (provided) => ({
            ...provided,
            color: '#374151',
            fontSize: '14px',
            fontWeight: '500',
            paddingLeft: '24px',
          }),
          placeholder: (provided) => ({
            ...provided,
            color: '#9ca3af',
            fontSize: '14px',
            fontWeight: '500',
            paddingLeft: '24px',
          }),
          control: (provided) => ({
            ...provided,
            backgroundColor: 'transparent',
            border: 'none',
            boxShadow: 'none',
            minHeight: '40px',
          }),
          singleValue: (provided) => ({
            ...provided,
            color: '#374151',
            fontSize: '14px',
            fontWeight: '600',
            paddingLeft: '24px',
          }),
          menu: (provided) => ({
            ...provided,
            borderRadius: '12px',
            marginTop: '8px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
            border: '1px solid #f3f4f6',
            zIndex: 100,
            padding: '8px',
            backgroundColor: '#ffffff',
          }),
          option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isFocused ? '#fff7ed' : 'transparent',
            color: state.isFocused ? '#f97316' : '#374151',
            fontSize: '13px',
            fontWeight: '600',
            borderRadius: '8px',
            cursor: 'pointer',
            padding: '12px 16px',
            transition: 'all 0.2s ease',
            '&:active': {
              backgroundColor: '#ffedd5',
            }
          }),
          noOptionsMessage: (provided) => ({
            ...provided,
            fontSize: '12px',
            color: '#9ca3af',
            fontWeight: '500',
          }),
          loadingIndicator: () => ({ display: 'none' }),
          dropdownIndicator: () => ({ display: 'none' }),
          indicatorSeparator: () => ({ display: 'none' }),
        }}
      />
    </div>
  );
}
