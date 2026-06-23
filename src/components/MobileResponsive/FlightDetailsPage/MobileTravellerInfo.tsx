// components/MobileTravellerInfo.tsx
import React from 'react';

interface TravellerInfoProps {
  title?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  email?: string;
  countryCode?: string;
  mobileNumber?: string;
  aadharNumber?: string;
  onTitleChange?: (value: string) => void;
  onFirstNameChange?: (value: string) => void;
  onLastNameChange?: (value: string) => void;
  onDateOfBirthChange?: (value: string) => void;
  onEmailChange?: (value: string) => void;
  onCountryCodeChange?: (value: string) => void;
  onMobileNumberChange?: (value: string) => void;
  onAadharNumberChange?: (value: string) => void;
}

const MobileTravellerInfo: React.FC<TravellerInfoProps> = ({
  title = 'Mr.',
  firstName = '',
  lastName = '',
  dateOfBirth = '',
  email = '',
  countryCode = '+91',
  mobileNumber = '',
  aadharNumber = '',
  onTitleChange,
  onFirstNameChange,
  onLastNameChange,
  onDateOfBirthChange,
  onEmailChange,
  onCountryCodeChange,
  onMobileNumberChange,
  onAadharNumberChange
}) => {
  const titles = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Capt.'];
  const countryCodes = ['+91', '+1', '+44', '+61', '+81', '+86', '+33', '+49'];

  return (
    <div>
      <h3 className="text-lg font-bold text-gray-800 mb-4">Traveller Information</h3>
      
      {/* Title Dropdown */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 mb-1">TITLE</label>
        <select
          value={title}
          onChange={(e) => onTitleChange?.(e.target.value)}
          className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 bg-white"
        >
          {titles.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* First & Middle Name */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 mb-1">FIRST & MIDDLE NAME</label>
        <input
          type="text"
          value={firstName}
          onChange={(e) => onFirstNameChange?.(e.target.value)}
          placeholder="Enter first and middle name"
          className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
        />
      </div>

      {/* Last Name */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 mb-1">LAST NAME</label>
        <input
          type="text"
          value={lastName}
          onChange={(e) => onLastNameChange?.(e.target.value)}
          placeholder="Enter last name"
          className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
        />
      </div>

      {/* Date of Birth */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 mb-1">DATE OF BIRTH</label>
        <input
          type="text"
          value={dateOfBirth}
          onChange={(e) => onDateOfBirthChange?.(e.target.value)}
          placeholder="DD/MM/YY"
          className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
        />
      </div>

      {/* Email */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 mb-1">E-MAIL</label>
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange?.(e.target.value)}
          placeholder="Enter email address"
          className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
        />
      </div>

      {/* Country Code & Mobile Number */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 mb-1">CODE</label>
        <div className="flex gap-2">
          <select
            value={countryCode}
            onChange={(e) => onCountryCodeChange?.(e.target.value)}
            className="w-24 px-3 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 bg-white"
          >
            {countryCodes.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
          <input
            type="tel"
            value={mobileNumber}
            onChange={(e) => onMobileNumberChange?.(e.target.value)}
            placeholder="MOBILE NUMBER"
            className="flex-1 px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Aadhar Number */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">AADHAR NUMBER</label>
        <input
          type="text"
          value={aadharNumber}
          onChange={(e) => onAadharNumberChange?.(e.target.value)}
          placeholder="Enter Aadhar number"
          className="w-full px-4 py-2.5 border border-[#C5C5D7] rounded-lg focus:outline-none focus:border-[#001B85] text-gray-800 placeholder:text-gray-400"
        />
      </div>
    </div>
  );
};

export default MobileTravellerInfo;