import React, { useState, useRef, useEffect } from 'react';
import { countries, searchCountries, Country } from '@/services/countries';

interface PhoneInputProps {
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    disabled?: boolean;
    placeholder?: string;
    className?: string;
    inputClassName?: string;
    defaultCountry?: string;
    error?: boolean;
}

export default function PhoneInput({
    value,
    onChange,
    onBlur,
    disabled = false,
    placeholder = 'Enter phone number',
    className = '',
    inputClassName = '',
    defaultCountry = 'IN',
    error = false,
}: PhoneInputProps) {
    const [selectedCountry, setSelectedCountry] = useState<Country | undefined>(
        countries.find(c => c.code === defaultCountry)
    );
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredCountries, setFilteredCountries] = useState(countries);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const getPhoneNumberWithoutDialCode = (phoneValue: string) => {
        if (!selectedCountry || !phoneValue) return phoneValue || '';
        return phoneValue.replace(selectedCountry.dialCode, '');
    };

    const [phoneNumber, setPhoneNumber] = useState(
        getPhoneNumberWithoutDialCode(value)
    );

    useEffect(() => {
        const numberWithoutDial = getPhoneNumberWithoutDialCode(value);
        setPhoneNumber(numberWithoutDial);
    }, [value, selectedCountry]);

    useEffect(() => {
        if (value) {
            const foundCountry = countries.find(country =>
                value.startsWith(country.dialCode)
            );
            if (foundCountry && foundCountry.code !== selectedCountry?.code) {
                setSelectedCountry(foundCountry);
            }
        }
    }, [value]);

    useEffect(() => {
        if (searchQuery) {
            setFilteredCountries(searchCountries(searchQuery));
        } else {
            setFilteredCountries(countries);
        }
    }, [searchQuery]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleCountrySelect = (country: Country) => {
        setSelectedCountry(country);
        setIsOpen(false);
        setSearchQuery('');
        const newFullNumber = country.dialCode + phoneNumber;
        onChange(newFullNumber);
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digits = e.target.value.replace(/\D/g, '');
        setPhoneNumber(digits);
        if (selectedCountry) {
            const fullNumber = selectedCountry.dialCode + digits;
            onChange(fullNumber);
        }
    };

    const handleBlur = () => {
        if (onBlur) onBlur();
    };

    // Get the display text - only the dial code
    const displayDialCode = selectedCountry?.dialCode || '+91';

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <div className="flex rounded-md shadow-sm">
                <button
                    type="button"
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                    disabled={disabled}
                    className={`
                        flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 
                        bg-blue-50 border border-r-0 rounded-l-md
                        text-xs sm:text-sm font-medium text-gray-700
                        hover:bg-blue-100 transition-colors
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                        ${error ? 'border-red-500' : 'border-gray-300'}
                    `}
                >
                    <span className="text-base sm:text-lg leading-none flex items-center">
                        {selectedCountry?.flag || '🌍'}
                    </span>
                    <span className="hidden sm:inline leading-none flex items-center font-semibold">
                        {displayDialCode}
                    </span>
                    <span className="text-xs leading-none flex items-center ml-0.5">▼</span>
                </button>

                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                    placeholder={placeholder}
                    className={`
                        flex-1 px-2 sm:px-3 py-1.5 sm:py-2 
                        text-xs sm:text-sm 
                        border rounded-r-md
                        focus:ring-1 focus:ring-blue-500 focus:border-blue-500 
                        outline-none bg-blue-50
                        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                        ${error ? 'border-red-500' : 'border-gray-300'}
                        ${inputClassName}
                    `}
                    maxLength={15}
                />
            </div>

            {isOpen && !disabled && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    <div className="sticky top-0 bg-white p-2 border-b border-gray-200">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search countries..."
                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            autoFocus
                        />
                    </div>
                    {filteredCountries.length === 0 ? (
                        <div className="px-4 py-2 text-sm text-gray-500">No countries found</div>
                    ) : (
                        filteredCountries.map((country) => (
                            <button
                                key={country.code}
                                onClick={() => handleCountrySelect(country)}
                                className={`
                                    w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-blue-50 transition-colors
                                    ${selectedCountry?.code === country.code ? 'bg-blue-100' : ''}
                                `}
                            >
                                <span className="text-base">{country.flag}</span>
                                <span className="flex-1 text-left">{country.name}</span>
                                <span className="text-gray-500 text-xs font-medium">{country.dialCode}</span>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}