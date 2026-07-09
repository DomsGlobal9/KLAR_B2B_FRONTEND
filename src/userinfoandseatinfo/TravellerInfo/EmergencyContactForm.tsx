import React from 'react';
import PhoneInput from './PhoneInput';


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
  disabled?: boolean;
}

export default function EmergencyContactForm({
  emergencyContact,
  setEmergencyContact,
  nameErrors,
  setNameErrors,
  disabled = false,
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

  const handlePhoneChange = (value: string) => {
    setEmergencyContact({ ...emergencyContact, phone: value });
    if (nameErrors['emergency_phone']) {
      setNameErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors['emergency_phone'];
        return newErrors;
      });
    }
  };

  const handlePhoneBlur = () => {
    if (emergencyContact.phone) {
      // Remove the dial code to check only the phone number digits
      const phoneWithoutDial = emergencyContact.phone.replace(/^\+\d{1,3}/, '');
      const phoneDigits = phoneWithoutDial.replace(/\D/g, '');

      // Validate based on country-specific requirements
      // For India (+91), minimum 10 digits
      // For US/Canada (+1), minimum 10 digits
      // For most countries, minimum 7-10 digits
      if (phoneDigits.length < 7) {
        setNameErrors((prev) => ({
          ...prev,
          emergency_phone: 'Please enter a valid phone number',
        }));
      } else {
        setNameErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors['emergency_phone'];
          return newErrors;
        });
      }
    } else {
      // Clear error if phone is empty (validation will happen on submit)
      setNameErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors['emergency_phone'];
        return newErrors;
      });
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="bg-gray-100 text-gray-700 px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
        Emergency Contact
      </div>
      <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Contact Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={emergencyContact.name}
              onChange={(e) => updateEmergencyField('name', e.target.value.toUpperCase())}
              disabled={disabled}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['emergency_name'] ? 'border-red-500' : 'border-gray-300'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              placeholder="Emergency contact name"
            />
            {nameErrors['emergency_name'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_name']}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={emergencyContact.email}
              onChange={(e) => updateEmergencyField('email', e.target.value.toLowerCase())}
              disabled={disabled}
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
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              placeholder="Emergency contact email"
            />
            {nameErrors['emergency_email'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_email']}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <PhoneInput
              value={emergencyContact.phone}
              onChange={handlePhoneChange}
              onBlur={handlePhoneBlur}
              disabled={disabled}
              error={!!nameErrors['emergency_phone']}
              defaultCountry="IN"
              placeholder="Enter phone number"
            />
            {nameErrors['emergency_phone'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_phone']}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}