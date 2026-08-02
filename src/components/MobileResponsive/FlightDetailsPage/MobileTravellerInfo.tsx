import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';

interface TravelerFormData {
  type: 'ADULT' | 'CHILD' | 'INFANT';
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  passportNumber?: string;
  passportNationality?: string;
  passportIssueDate?: string;
  passportExpiryDate?: string;
}

interface GSTInfo {
  gstNumber: string;
  registeredName: string;
  email: string;
  mobile: string;
  address: string;
}

interface EmergencyContact {
  name: string;
  email: string;
  phone: string;
}

interface MobileTravellerInfoProps {
  travelers?: TravelerFormData[];
  onTravelerUpdate?: (index: number, field: keyof TravelerFormData, value: string) => void;
  passengerKeys?: string[];
  activePassenger?: number;
  setActivePassenger?: (index: number) => void;
  isPassengerComplete?: (index: number) => boolean;

  email?: string;
  onEmailChange?: (value: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (value: string) => void;
  mobileNumber?: string;
  onMobileNumberChange?: (value: string) => void;

  showGST?: boolean;
  onShowGSTChange?: (show: boolean) => void;
  gstInfo?: GSTInfo;
  onGSTInfoChange?: (info: GSTInfo) => void;

  emergencyContact?: EmergencyContact;
  onEmergencyContactChange?: (contact: EmergencyContact) => void;

  nameErrors?: { [key: string]: string };
  onNameErrorsChange?: (errors: { [key: string]: string }) => void;
}

const MobileTravellerInfo: React.FC<MobileTravellerInfoProps> = ({
  travelers = [],
  onTravelerUpdate,
  passengerKeys = [],
  activePassenger = 0,
  setActivePassenger,
  isPassengerComplete,

  email = '',
  onEmailChange,
  countryCode = '+91',
  onCountryCodeChange,
  mobileNumber = '',
  onMobileNumberChange,

  showGST = false,
  onShowGSTChange,
  gstInfo = { gstNumber: '', registeredName: '', email: '', mobile: '', address: '' },
  onGSTInfoChange,

  emergencyContact = { name: '', email: '', phone: '' },
  onEmergencyContactChange,

  nameErrors = {},
  onNameErrorsChange,
}) => {
  const currentPassenger = passengerKeys[activePassenger] || 'P1';
  const currentTraveler = travelers[activePassenger] || null;
  const [showPassport, setShowPassport] = useState<{ [key: string]: boolean }>({});

  const titleOptions = {
    ADULT: ['Mr', 'Mrs', 'Ms', 'Dr', 'Capt'],
    CHILD: ['Master', 'Miss'],
    INFANT: ['Master', 'Miss'],
  };

  const getTitleForType = (type: string): string => {
    if (type === 'ADULT') return 'Mr';
    if (type === 'CHILD') return 'Master';
    if (type === 'INFANT') return 'Master';
    return 'Mr';
  };

  const getTravelerTypeLabel = (type: string, passengerKey: string) => {
    const index = parseInt(passengerKey.replace('P', ''));
    if (type === 'ADULT') return `Adult ${index}`;
    if (type === 'CHILD') return `Child ${index}`;
    return `Infant ${index}`;
  };

  const getDateRangeForType = (type: 'ADULT' | 'CHILD' | 'INFANT') => {
    const today = new Date();
    const formatDate = (date: Date): string => date.toISOString().split('T')[0] as string;

    switch (type) {
      case 'ADULT':
        const maxDate = new Date(today);
        maxDate.setFullYear(today.getFullYear() - 12);
        return { max: formatDate(maxDate), min: '1900-01-01' };
      case 'CHILD':
        const childMaxDate = new Date(today);
        childMaxDate.setFullYear(today.getFullYear() - 2);
        childMaxDate.setDate(childMaxDate.getDate() + 1);
        const childMinDate = new Date(today);
        childMinDate.setFullYear(today.getFullYear() - 12);
        return { max: formatDate(childMaxDate), min: formatDate(childMinDate) };
      case 'INFANT':
        const infantMinDate = new Date(today);
        infantMinDate.setFullYear(today.getFullYear() - 2);
        return { max: formatDate(today), min: formatDate(infantMinDate) };
      default:
        return { max: formatDate(today), min: '1900-01-01' };
    }
  };

  const isDateValidForType = (dateStr: string, type: 'ADULT' | 'CHILD' | 'INFANT'): boolean => {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    const today = new Date();
    date.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    let age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    const dayDiff = today.getDate() - date.getDate();
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) age--;

    switch (type) {
      case 'ADULT':
        return age >= 12;
      case 'CHILD':
        return age >= 2 && age < 12;
      case 'INFANT':
        return age >= 0 && age < 2;
      default:
        return false;
    }
  };

  const validateNameInput = (value: string, field: string): string => {
    let cleaned = value.replace(/[^a-zA-Z.\s]/g, '');
    cleaned = cleaned.replace(/\s+/g, ' ');
    cleaned = cleaned.replace(/^\s+/, '');
    if (field === 'lastName') cleaned = cleaned.replace(/\s/g, '');
    return cleaned.toUpperCase();
  };

  const handleTravelerFieldChange = (
    index: number,
    field: keyof TravelerFormData,
    value: string,
  ) => {
    onTravelerUpdate?.(index, field, value);
    if (onNameErrorsChange) {
      const newErrors = { ...nameErrors };
      delete newErrors[`${field}_${index}`];
      onNameErrorsChange(newErrors);
    }
  };

  const updateEmergencyField = (field: keyof EmergencyContact, value: string) => {
    onEmergencyContactChange?.({ ...emergencyContact, [field]: value });
    if (onNameErrorsChange) {
      const newErrors = { ...nameErrors };
      delete newErrors[`emergency_${field}`];
      onNameErrorsChange(newErrors);
    }
  };

  const updateGSTField = (field: keyof GSTInfo, value: string) => {
    onGSTInfoChange?.({ ...gstInfo, [field]: value });
    if (onNameErrorsChange) {
      const newErrors = { ...nameErrors };
      delete newErrors[`gst_${field}`];
      onNameErrorsChange(newErrors);
    }
  };

  if (travelers.length === 0) {
    return (
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">Traveller Information</h3>
        <p className="text-sm text-gray-500 text-center py-4">No travellers added</p>
      </div>
    );
  }

  const completedCount = travelers.filter((t) => t.firstName && t.lastName && t.dateOfBirth).length;

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">Traveller Information</h3>
        <span className="text-sm text-gray-500">
          {completedCount}/{travelers.length} completed
        </span>
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {passengerKeys.map((key, index) => {
          const isActive = activePassenger === index;
          const isComplete = isPassengerComplete?.(index) || false;

          return (
            <button
              key={key}
              onClick={() => setActivePassenger?.(index)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-2 ${isActive
                ? 'bg-[#001B85] text-white shadow-md'
                : isComplete
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {key}
              {isComplete && <CheckCircle className="w-3 h-3" />}
            </button>
          );
        })}
      </div>

      {currentTraveler && (
        <div className="mb-3">
          <p className="text-sm font-medium text-gray-700">
            Selecting for: <span className="text-[#001B85] font-bold">{currentPassenger}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {getTravelerTypeLabel(currentTraveler.type, currentPassenger)}
          </p>
        </div>
      )}

      {currentTraveler && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-[#C5C5D7] p-4">
            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-500 mb-1">TITLE<span className="text-red-500">*</span></label>
              <select
                value={currentTraveler.title}
                onChange={(e) =>
                  handleTravelerFieldChange(activePassenger, 'title', e.target.value)
                }
                className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 bg-white"
              >
                {titleOptions[currentTraveler.type as keyof typeof titleOptions]?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-500 mb-1">FIRST NAME<span className="text-red-500">*</span></label>
              <input
                type="text"
                value={currentTraveler.firstName}
                onChange={(e) => {
                  const cleaned = validateNameInput(e.target.value, 'firstName');
                  handleTravelerFieldChange(activePassenger, 'firstName', cleaned.toUpperCase());
                  if (onNameErrorsChange && nameErrors[`firstName_${activePassenger}`]) {
                    const newErrors = { ...nameErrors };
                    delete newErrors[`firstName_${activePassenger}`];
                    onNameErrorsChange(newErrors);
                  }
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim() && onNameErrorsChange) {
                    const newErrors = {
                      ...nameErrors,
                      [`firstName_${activePassenger}`]: 'First name is required',
                    };
                    onNameErrorsChange(newErrors);
                  } else if (
                    e.target.value.length < 2 &&
                    e.target.value.length > 0 &&
                    onNameErrorsChange
                  ) {
                    const newErrors = {
                      ...nameErrors,
                      [`firstName_${activePassenger}`]: 'Name must be at least 2 characters',
                    };
                    onNameErrorsChange(newErrors);
                  }
                }}
                placeholder="Enter first name"
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors[`firstName_${activePassenger}`] ? 'border-red-500' : 'border-[#C5C5D7]'
                  }`}
              />
              {nameErrors[`firstName_${activePassenger}`] && (
                <p className="text-xs text-red-500 mt-1">
                  {nameErrors[`firstName_${activePassenger}`]}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-500 mb-1">LAST NAME<span className="text-red-500">*</span></label>
              <input
                type="text"
                value={currentTraveler.lastName}
                onChange={(e) => {
                  const cleaned = validateNameInput(e.target.value, 'lastName');
                  handleTravelerFieldChange(activePassenger, 'lastName', cleaned.toUpperCase());
                  // Clear error when user types
                  if (onNameErrorsChange && nameErrors[`lastName_${activePassenger}`]) {
                    const newErrors = { ...nameErrors };
                    delete newErrors[`lastName_${activePassenger}`];
                    onNameErrorsChange(newErrors);
                  }
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim() && onNameErrorsChange) {
                    const newErrors = {
                      ...nameErrors,
                      [`lastName_${activePassenger}`]: 'Last name is required',
                    };
                    onNameErrorsChange(newErrors);
                  } else if (
                    e.target.value.length < 2 &&
                    e.target.value.length > 0 &&
                    onNameErrorsChange
                  ) {
                    const newErrors = {
                      ...nameErrors,
                      [`lastName_${activePassenger}`]: 'Name must be at least 2 characters',
                    };
                    onNameErrorsChange(newErrors);
                  } else if (/\s/.test(e.target.value) && onNameErrorsChange) {
                    const newErrors = {
                      ...nameErrors,
                      [`lastName_${activePassenger}`]: 'Last name cannot contain spaces',
                    };
                    onNameErrorsChange(newErrors);
                  }
                }}
                placeholder="Enter last name"
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors[`lastName_${activePassenger}`] ? 'border-red-500' : 'border-[#C5C5D7]'
                  }`}
              />
              {nameErrors[`lastName_${activePassenger}`] && (
                <p className="text-xs text-red-500 mt-1">
                  {nameErrors[`lastName_${activePassenger}`]}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-500 mb-1">
                DATE OF BIRTH<span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={currentTraveler.dateOfBirth}
                min={getDateRangeForType(currentTraveler.type).min}
                max={getDateRangeForType(currentTraveler.type).max}
                onChange={(e) => {
                  handleTravelerFieldChange(activePassenger, 'dateOfBirth', e.target.value);
                  // Clear error when user types
                  if (onNameErrorsChange && nameErrors[`dob_${activePassenger}`]) {
                    const newErrors = { ...nameErrors };
                    delete newErrors[`dob_${activePassenger}`];
                    onNameErrorsChange(newErrors);
                  }
                }}
                onBlur={(e) => {
                  if (!e.target.value && onNameErrorsChange) {
                    const newErrors = {
                      ...nameErrors,
                      [`dob_${activePassenger}`]: 'Date of birth is required',
                    };
                    onNameErrorsChange(newErrors);
                  } else if (
                    e.target.value &&
                    !isDateValidForType(e.target.value, currentTraveler.type) &&
                    onNameErrorsChange
                  ) {
                    const newErrors = {
                      ...nameErrors,
                      [`dob_${activePassenger}`]: `Invalid date of birth for ${currentTraveler.type.toLowerCase()}`,
                    };
                    onNameErrorsChange(newErrors);
                  }
                }}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 ${nameErrors[`dob_${activePassenger}`] ? 'border-red-500' : 'border-[#C5C5D7]'
                  }`}
              />
              {nameErrors[`dob_${activePassenger}`] && (
                <p className="text-xs text-red-500 mt-1">{nameErrors[`dob_${activePassenger}`]}</p>
              )}
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="checkbox"
                  id={`passport_${activePassenger}`}
                  checked={showPassport[currentPassenger] || false}
                  onChange={(e) =>
                    setShowPassport((prev) => ({ ...prev, [currentPassenger]: e.target.checked }))
                  }
                  className="w-4 h-4 text-[#001B85] rounded border-gray-300 focus:ring-[#001B85]"
                />
                <label
                  htmlFor={`passport_${activePassenger}`}
                  className="text-sm font-medium text-gray-700"
                >
                  Add Passport Details
                </label>
              </div>

              {showPassport[currentPassenger] && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">
                      PASSPORT NUMBER
                    </label>
                    <input
                      type="text"
                      value={currentTraveler.passportNumber || ''}
                      onChange={(e) => {
                        const value = e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, '')
                          .slice(0, 9);
                        handleTravelerFieldChange(activePassenger, 'passportNumber', value);
                      }}
                      placeholder="Enter passport number"
                      className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
                      maxLength={9}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">
                      NATIONALITY
                    </label>
                    <input
                      type="text"
                      value={currentTraveler.passportNationality || ''}
                      onChange={(e) =>
                        handleTravelerFieldChange(
                          activePassenger,
                          'passportNationality',
                          e.target.value.toUpperCase(),
                        )
                      }
                      placeholder="IN"
                      className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
                      maxLength={2}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">
                      ISSUE DATE
                    </label>
                    <input
                      type="date"
                      value={currentTraveler.passportIssueDate || ''}
                      onChange={(e) =>
                        handleTravelerFieldChange(
                          activePassenger,
                          'passportIssueDate',
                          e.target.value,
                        )
                      }
                      className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">
                      EXPIRY DATE
                    </label>
                    <input
                      type="date"
                      value={currentTraveler.passportExpiryDate || ''}
                      onChange={(e) =>
                        handleTravelerFieldChange(
                          activePassenger,
                          'passportExpiryDate',
                          e.target.value,
                        )
                      }
                      className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6">
        <div className="bg-white rounded-lg border border-[#C5C5D7] p-4">
          <h4 className="text-sm font-bold text-gray-800 mb-4">Contact Details</h4>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-500 mb-1">E-MAIL<span className="text-red-500">*</span></label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                onEmailChange?.(e.target.value.toLowerCase());
                // Clear error when user types
                if (onNameErrorsChange && nameErrors['email']) {
                  const newErrors = { ...nameErrors };
                  delete newErrors['email'];
                  onNameErrorsChange(newErrors);
                }
              }}
              onBlur={(e) => {
                if (!e.target.value && onNameErrorsChange) {
                  const newErrors = { ...nameErrors, email: 'Email is required' };
                  onNameErrorsChange(newErrors);
                } else if (
                  e.target.value &&
                  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value) &&
                  onNameErrorsChange
                ) {
                  const newErrors = { ...nameErrors, email: 'Please enter a valid email address' };
                  onNameErrorsChange(newErrors);
                }
              }}
              placeholder="Enter email address"
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['email'] ? 'border-red-500' : 'border-[#C5C5D7]'
                }`}
            />
            {nameErrors['email'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['email']}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">MOBILE NUMBER<span className="text-red-500">*</span></label>
            <div className="flex gap-2">
              <input
                type="text"
                value={countryCode}
                onChange={(e) => onCountryCodeChange?.(e.target.value.replace(/[^0-9+]/g, ''))}
                className="w-24 px-3 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800"
                placeholder="+91"
              />
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => {
                  onMobileNumberChange?.(e.target.value.replace(/\D/g, '').slice(0, 10));
                  // Clear error when user types
                  if (onNameErrorsChange && nameErrors['mobileNumber']) {
                    const newErrors = { ...nameErrors };
                    delete newErrors['mobileNumber'];
                    onNameErrorsChange(newErrors);
                  }
                }}
                onBlur={(e) => {
                  if (!e.target.value && onNameErrorsChange) {
                    const newErrors = { ...nameErrors, mobileNumber: 'Mobile number is required' };
                    onNameErrorsChange(newErrors);
                  } else if (
                    e.target.value &&
                    !/^\d{10}$/.test(e.target.value) &&
                    onNameErrorsChange
                  ) {
                    const newErrors = {
                      ...nameErrors,
                      mobileNumber: 'Please enter a valid 10-digit mobile number',
                    };
                    onNameErrorsChange(newErrors);
                  }
                }}
                placeholder="Enter mobile number"
                className={`w-48 px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['mobileNumber'] ? 'border-red-500' : 'border-[#C5C5D7]'
                  }`}
                maxLength={10}
              />
            </div>
            {nameErrors['mobileNumber'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['mobileNumber']}</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="bg-white rounded-lg border border-[#C5C5D7] p-4">
          <div className="flex items-center gap-2 mb-4">
            <input
              type="checkbox"
              id="showGST"
              checked={showGST}
              onChange={(e) => onShowGSTChange?.(e.target.checked)}
              className="w-4 h-4 text-[#001B85] rounded border-gray-300 focus:ring-[#001B85]"
            />
            <label htmlFor="showGST" className="text-sm font-medium text-gray-700">
              I have a GST number
            </label>
          </div>

          {showGST && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">GST NUMBER<span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={gstInfo.gstNumber}
                  onChange={(e) => {
                    updateGSTField('gstNumber', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                    // Clear error when user types
                    if (onNameErrorsChange && nameErrors['gst_number']) {
                      const newErrors = { ...nameErrors };
                      delete newErrors['gst_number'];
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  onBlur={(e) => {
                    const value = e.target.value;
                    if (
                      value &&
                      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value) &&
                      onNameErrorsChange
                    ) {
                      const newErrors = {
                        ...nameErrors,
                        gst_number: 'Please enter a valid GST number',
                      };
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  placeholder="Enter GST number"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['gst_number'] ? 'border-red-500' : 'border-[#C5C5D7]'
                    }`}
                />
                {nameErrors['gst_number'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['gst_number']}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  REGISTERED NAME<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={gstInfo.registeredName}
                  onChange={(e) => {
                    updateGSTField('registeredName', e.target.value.toUpperCase());
                    // Clear error when user types
                    if (onNameErrorsChange && nameErrors['gst_name']) {
                      const newErrors = { ...nameErrors };
                      delete newErrors['gst_name'];
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  placeholder="Enter registered business name"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['gst_name'] ? 'border-red-500' : 'border-[#C5C5D7]'
                    }`}
                />
                {nameErrors['gst_name'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['gst_name']}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  EMAIL <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={gstInfo.email}
                  onChange={(e) => updateGSTField('email', e.target.value.toLowerCase())}
                  placeholder="GST email address"
                  className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  MOBILE<span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={gstInfo.mobile}
                  onChange={(e) =>
                    updateGSTField('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder="GST mobile number"
                  className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
                  maxLength={10}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  ADDRESS<span className="text-red-500">*</span>
                </label>
                <textarea
                  value={gstInfo.address}
                  onChange={(e) => updateGSTField('address', e.target.value)}
                  rows={2}
                  placeholder="Enter registered business address"
                  className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 resize-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <div className="mt-4">
          <div className="bg-white rounded-lg border border-[#C5C5D7] p-4">
            <h4 className="text-sm font-bold text-gray-800 mb-4">Emergency Contact <span className="text-red-500">*</span></h4>

            <div className="space-y-4">
              {/* CONTACT NAME */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">CONTACT NAME <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={emergencyContact.name}
                  onChange={(e) => {
                    updateEmergencyField('name', e.target.value.toUpperCase());
                    if (onNameErrorsChange && nameErrors['emergency_name']) {
                      const newErrors = { ...nameErrors };
                      delete newErrors['emergency_name'];
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim() && onNameErrorsChange) {
                      const newErrors = {
                        ...nameErrors,
                        emergency_name: 'Emergency contact name is required',
                      };
                      onNameErrorsChange(newErrors);
                    } else if (e.target.value.trim().length < 2 && e.target.value.trim().length > 0 && onNameErrorsChange) {
                      const newErrors = {
                        ...nameErrors,
                        emergency_name: 'Name must be at least 2 characters',
                      };
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  placeholder="Emergency contact name"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['emergency_name'] ? 'border-red-500' : 'border-[#C5C5D7]'
                    }`}
                />
                {nameErrors['emergency_name'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_name']}</p>
                )}
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">EMAIL <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  value={emergencyContact.email}
                  onChange={(e) => {
                    updateEmergencyField('email', e.target.value.toLowerCase());
                    if (onNameErrorsChange && nameErrors['emergency_email']) {
                      const newErrors = { ...nameErrors };
                      delete newErrors['emergency_email'];
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  onBlur={(e) => {
                    const value = e.target.value;
                    if (!value && onNameErrorsChange) {
                      const newErrors = {
                        ...nameErrors,
                        emergency_email: 'Emergency contact email is required',
                      };
                      onNameErrorsChange(newErrors);
                    } else if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && onNameErrorsChange) {
                      const newErrors = {
                        ...nameErrors,
                        emergency_email: 'Please enter a valid email address',
                      };
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  placeholder="Emergency contact email"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['emergency_email'] ? 'border-red-500' : 'border-[#C5C5D7]'
                    }`}
                />
                {nameErrors['emergency_email'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_email']}</p>
                )}
              </div>

              {/* PHONE NUMBER */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">PHONE NUMBER <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  value={emergencyContact.phone}
                  onChange={(e) => {
                    updateEmergencyField('phone', e.target.value.replace(/\D/g, '').slice(0, 10));
                    if (onNameErrorsChange && nameErrors['emergency_phone']) {
                      const newErrors = { ...nameErrors };
                      delete newErrors['emergency_phone'];
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  onBlur={(e) => {
                    const value = e.target.value;
                    if (!value && onNameErrorsChange) {
                      const newErrors = {
                        ...nameErrors,
                        emergency_phone: 'Emergency contact phone number is required',
                      };
                      onNameErrorsChange(newErrors);
                    } else if (value && !/^\d{10}$/.test(value) && onNameErrorsChange) {
                      const newErrors = {
                        ...nameErrors,
                        emergency_phone: 'Please enter a valid 10-digit number',
                      };
                      onNameErrorsChange(newErrors);
                    }
                  }}
                  placeholder="Emergency contact number"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400 ${nameErrors['emergency_phone'] ? 'border-red-500' : 'border-[#C5C5D7]'
                    }`}
                  maxLength={10}
                />
                {nameErrors['emergency_phone'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['emergency_phone']}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add this function before the export default
export const validateEmergencyContact = (emergencyContact: EmergencyContact): { isValid: boolean; errors: { [key: string]: string } } => {
  const errors: { [key: string]: string } = {};

  if (!emergencyContact.name || emergencyContact.name.trim() === '') {
    errors['emergency_name'] = 'Emergency contact name is required';
  } else if (emergencyContact.name.trim().length < 2) {
    errors['emergency_name'] = 'Name must be at least 2 characters';
  }

  if (!emergencyContact.email) {
    errors['emergency_email'] = 'Emergency contact email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emergencyContact.email)) {
    errors['emergency_email'] = 'Please enter a valid email address';
  }

  if (!emergencyContact.phone) {
    errors['emergency_phone'] = 'Emergency contact phone number is required';
  } else if (!/^\d{10}$/.test(emergencyContact.phone)) {
    errors['emergency_phone'] = 'Please enter a valid 10-digit phone number';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export default MobileTravellerInfo;
