import React from 'react';

interface GSTInfo {
  gstNumber: string;
  registeredName: string;
  email: string;
  mobile: string;
  address: string;
}

interface GSTInfoFormProps {
  showGST: boolean;
  setShowGST: (show: boolean) => void;
  gstInfo: GSTInfo;
  setGstInfo: (info: GSTInfo) => void;
  nameErrors: { [key: string]: string };
  setNameErrors: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
  isGSTMandatory?: boolean; // New prop
}

export default function GSTInfoForm({
  showGST,
  setShowGST,
  gstInfo,
  setGstInfo,
  nameErrors,
  setNameErrors,
  isGSTMandatory = false,
}: GSTInfoFormProps) {
  const updateGSTField = (field: keyof GSTInfo, value: string) => {
    setGstInfo({ ...gstInfo, [field]: value });
    if (nameErrors[`gst_${field}`]) {
      setNameErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`gst_${field}`];
        return newErrors;
      });
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showGST"
              checked={showGST}
              onChange={(e) => setShowGST(e.target.checked)}
              disabled={isGSTMandatory}
              className={`w-4 h-4 rounded border-gray-300 focus:ring-[#234977] ${
                isGSTMandatory 
                  ? 'cursor-not-allowed opacity-60' 
                  : 'text-[#234977]'
              }`}
            />
            <label 
              htmlFor="showGST" 
              className={`text-sm font-medium ${
                isGSTMandatory ? 'text-gray-900' : 'text-gray-700'
              }`}
            >
              {isGSTMandatory 
                ? 'GST Information (Mandatory for Corporate/SME Booking)' 
                : 'I have a GST number'
              }
            </label>
          </div>
          {isGSTMandatory && (
            <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded">
              Required
            </span>
          )}
        </div>

        {showGST && (
          <div className="space-y-3 sm:space-y-4 mt-4 pt-4 border-t border-gray-200">
            {isGSTMandatory && (
              <div className="bg-orange-50 border-l-4 border-orange-500 p-3 rounded-md">
                <p className="text-sm text-orange-800">
                  ⚠️ GST details are mandatory for this corporate/SME booking. Please fill in all required fields.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  GST Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={gstInfo.gstNumber}
                  onChange={(e) => updateGSTField('gstNumber', e.target.value.toUpperCase())}
                  onBlur={(e) => {
                    const value = e.target.value;
                    if (
                      value &&
                      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value)
                    ) {
                      setNameErrors((prev) => ({
                        ...prev,
                        gst_number: 'Please enter a valid GST number',
                      }));
                    } else {
                      setNameErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors['gst_number'];
                        return newErrors;
                      });
                    }
                  }}
                  className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${
                    nameErrors['gst_number'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter GST number"
                  required={isGSTMandatory}
                />
                {nameErrors['gst_number'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['gst_number']}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Registered Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={gstInfo.registeredName}
                  onChange={(e) => updateGSTField('registeredName', e.target.value.toUpperCase())}
                  className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${
                    nameErrors['gst_name'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter registered business name"
                  required={isGSTMandatory}
                />
                {nameErrors['gst_name'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['gst_name']}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={gstInfo.email}
                  onChange={(e) => updateGSTField('email', e.target.value.toLowerCase())}
                  className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${
                    nameErrors['gst_email'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="GST email address"
                  required={isGSTMandatory}
                />
                {nameErrors['gst_email'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['gst_email']}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Mobile <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-gray-500 text-sm font-medium pointer-events-none z-10">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={gstInfo.mobile}
                    onChange={(e) =>
                      updateGSTField('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    className={`w-full pl-14 pr-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${
                      nameErrors['gst_mobile'] ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                    inputMode="numeric"
                    required={isGSTMandatory}
                  />
                </div>
                {nameErrors['gst_mobile'] && (
                  <p className="text-xs text-red-500 mt-1">{nameErrors['gst_mobile']}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Address <span className="text-red-500">*</span>
              </label>
              <textarea
                value={gstInfo.address}
                onChange={(e) => updateGSTField('address', e.target.value)}
                rows={2}
                className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${
                  nameErrors['gst_address'] ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter registered business address"
                required={isGSTMandatory}
              />
              {nameErrors['gst_address'] && (
                <p className="text-xs text-red-500 mt-1">{nameErrors['gst_address']}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}