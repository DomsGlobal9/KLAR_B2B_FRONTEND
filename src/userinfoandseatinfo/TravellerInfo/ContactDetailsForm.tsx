interface ContactDetailsFormProps {
  email: string;
  setEmail: (email: string) => void;
  countryCode: string;
  setCountryCode: (code: string) => void;
  mobileNumber: string;
  setMobileNumber: (number: string) => void;
  nameErrors: { [key: string]: string };
  setNameErrors: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
  disabled?: boolean;
}

export default function ContactDetailsForm({
  email,
  setEmail,
  countryCode,
  setCountryCode,
  mobileNumber,
  setMobileNumber,
  nameErrors,
  setNameErrors,
  disabled = false,
}: ContactDetailsFormProps) {
  const handleMobileChange = (value: string) => {
    // Remove non-numeric characters
    const numericValue = value.replace(/\D/g, '');
    setMobileNumber(numericValue);
    if (nameErrors['mobileNumber']) {
      setNameErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors['mobileNumber'];
        return newErrors;
      });
    }
  };

  const handleMobileBlur = () => {
    if (mobileNumber) {
      const digits = mobileNumber.replace(/\D/g, '');
      if (digits.length !== 10) {
        setNameErrors((prev) => ({
          ...prev,
          mobileNumber: 'Please enter a valid 10-digit mobile number',
        }));
      } else {
        setNameErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors['mobileNumber'];
          return newErrors;
        });
      }
    } else {
      setNameErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors['mobileNumber'];
        return newErrors;
      });
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="bg-gray-100 text-gray-700 px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
        Contact Details
      </div>
      <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Email Field */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              E-mail <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value.toLowerCase());
                if (nameErrors['email']) {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors['email'];
                    return newErrors;
                  });
                }
              }}
              onBlur={(e) => {
                if (!e.target.value) {
                  setNameErrors((prev) => ({ ...prev, email: 'Email is required' }));
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)) {
                  setNameErrors((prev) => ({ ...prev, email: 'Please enter a valid email address' }));
                } else {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors['email'];
                    return newErrors;
                  });
                }
              }}
              disabled={disabled}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['email'] ? 'border-red-500' : 'border-gray-300'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              placeholder="Enter email address"
            />
            {nameErrors['email'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['email']}</p>
            )}
          </div>

          {/* Phone Field */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <div className="flex">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                disabled={disabled}
                className="w-20 px-2 py-1.5 sm:py-2 text-xs sm:text-sm border border-r-0 rounded-l-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
              >
                <option value="+91">+91</option>
                <option value="+1">+1</option>
                <option value="+44">+44</option>
                <option value="+61">+61</option>
                <option value="+971">+971</option>
              </select>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => handleMobileChange(e.target.value)}
                onBlur={handleMobileBlur}
                disabled={disabled}
                className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-r-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['mobileNumber'] ? 'border-red-500' : 'border-gray-300'
                  } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                placeholder="Enter 10-digit mobile number"
                maxLength={10}
              />
            </div>
            {nameErrors['mobileNumber'] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors['mobileNumber']}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}