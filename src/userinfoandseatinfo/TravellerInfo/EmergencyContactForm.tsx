import React from 'react';
import { countries, Country, getCountryByCode } from '../../services/countries';

interface EmergencyContact {
  name: string;
  email: string;
  phone: string;
}

interface EmergencyContactFormProps {
  emergencyContact: EmergencyContact;
  setEmergencyContact: (contact: EmergencyContact) => void;
  nameErrors: { [key: string]: string };
  setNameErrors: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
  /**
   * Whether TripJack requires emergency contact details for this fare
   * (Review condition `iecr`). Defaults to false so the fields read as
   * optional unless the Review says otherwise.
   */
  isRequired?: boolean;
}

export default function EmergencyContactForm({
  emergencyContact,
  setEmergencyContact,
  nameErrors,
  setNameErrors,
  isRequired = false,
}: EmergencyContactFormProps) {
  const updateEmergencyField = (field: keyof EmergencyContact, value: string) => {
    setEmergencyContact({ ...emergencyContact, [field]: value });
    if (nameErrors[`emergency_${field}`]) {
      setNameErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`emergency_${field}`];
        return newErrors;
      });
    }
  };


  const defaultCountry = countries.find(c => c.code === 'IN') || countries[0];
  const [selectedCountry, setSelectedCountry] = React.useState<Country>(defaultCountry);


  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="bg-gray-100 text-gray-700 px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
        Emergency Contact
        {!isRequired && (
          <span className="ml-2 font-normal text-gray-500">(optional for this fare)</span>
        )}
      </div>
      <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Contact Name {isRequired && <span className="text-red-500">*</span>}</label>
            <input
              type="text"
              value={emergencyContact.name}
              onChange={(e) => updateEmergencyField('name', e.target.value.toUpperCase())}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['emergency_name'] ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Emergency contact name"
            />
            {nameErrors['emergency_name'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_name']}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email {isRequired && <span className="text-red-500">*</span>}</label>
            <input
              type="email"
              value={emergencyContact.email}
              onChange={(e) => updateEmergencyField('email', e.target.value.toLowerCase())}
              onBlur={(e) => {
                const value = e.target.value;
                if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                  setNameErrors((prev) => ({
                    ...prev,
                    emergency_email: 'Please enter a valid email address',
                  }));
                } else {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors['emergency_email'];
                    return newErrors;
                  });
                }
              }}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['emergency_email'] ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Emergency contact email"
            />
            {nameErrors['emergency_email'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_email']}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Phone Number {isRequired && <span className="text-red-500">*</span>}</label>
            <div className="flex gap-2">
              {/* Country Code Dropdown */}
              <select
                value={selectedCountry.code}
                onChange={(e) => {
                  const country = getCountryByCode(e.target.value);
                  if (country) setSelectedCountry(country);
                }}
                className="w-20 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 border-gray-300"
              >
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.dialCode}
                  </option>
                ))}
              </select>

              {/* Phone Number Input */}
              <input
                type="tel"
                value={emergencyContact.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  updateEmergencyField('phone', value);
                }}
                onBlur={(e) => {
                  const value = e.target.value;
                  if (value && value.length !== 10) {
                    setNameErrors((prev) => ({
                      ...prev,
                      emergency_phone: `Please enter a valid 10-digit phone number`,
                    }));
                  } else {
                    setNameErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors['emergency_phone'];
                      return newErrors;
                    });
                  }
                }}
                className={`flex-1 w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['emergency_phone'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="Enter 10-digit phone number"
                maxLength={10}
              />
            </div>
            {nameErrors['emergency_phone'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_phone']}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
