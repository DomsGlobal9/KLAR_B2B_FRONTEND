import React from 'react';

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
  documentId?: string;
  pan?: string;
}

interface DateRange {
  min: string;
  max: string;
}

/**
 * Only the flags this card needs, so it does not have to import the whole
 * requirements type. Supplied by TravellerInfo from the Review conditions.
 */
interface CardRequirements {
  documentId: { applicable: boolean; mandatory: boolean };
  pan: { applicable: boolean };
}

interface TravellerFormCardProps {
  traveler: TravelerFormData;
  index: number;
  travelers: TravelerFormData[];
  updateTraveler: (index: number, field: keyof TravelerFormData, value: string) => void;
  getDateRangeForType: (type: 'ADULT' | 'CHILD' | 'INFANT') => DateRange;
  isDateValidForType: (dateStr: string, type: 'ADULT' | 'CHILD' | 'INFANT') => boolean;
  validateNameInput: (value: string, field: string) => string;
  nameErrors: { [key: string]: string };
  setNameErrors: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
  requirements?: CardRequirements;
  fareType?: string;
}

export default function TravellerFormCard({
  traveler,
  index,
  travelers,
  updateTraveler,
  getDateRangeForType,
  isDateValidForType,
  validateNameInput,
  nameErrors,
  setNameErrors,
  requirements,
  fareType,
}: TravellerFormCardProps) {

  const getTravelerTypeLabel = (type: string, idx: number) => {
    if (type === 'ADULT') return `Adult ${idx + 1} (12yrs+)`;
    if (type === 'CHILD') return `Child ${idx + 1} (2-11yrs)`;
    return `Infant ${idx + 1} (0-23 months)`;
  };

  const dateRange = getDateRangeForType(traveler.type);
  const travelerIndex = travelers.slice(0, index).filter((t) => t.type === traveler.type).length;

  const hasPassportData =
    traveler.passportNumber ||
    traveler.passportNationality ||
    traveler.passportIssueDate ||
    traveler.passportExpiryDate;

  const validatePassportFields = () => {
    if (traveler.passportNumber || traveler.passportIssueDate || traveler.passportExpiryDate) {
      if (!traveler.passportNumber) {
        setNameErrors((prev) => ({
          ...prev,
          [`passport_${index}`]: 'Passport number is required when filling passport details',
        }));
        return false;
      }
      if (traveler.passportNumber.length < 6 || traveler.passportNumber.length > 9) {
        setNameErrors((prev) => ({
          ...prev,
          [`passport_${index}`]: 'Passport number must be between 6-9 characters',
        }));
        return false;
      }
      if (!traveler.passportIssueDate) {
        setNameErrors((prev) => ({
          ...prev,
          [`passport_issue_${index}`]: 'Passport issue date is required',
        }));
        return false;
      }
      if (!traveler.passportExpiryDate) {
        setNameErrors((prev) => ({
          ...prev,
          [`passport_expiry_${index}`]: 'Passport expiry date is required',
        }));
        return false;
      }
      const issueDate = new Date(traveler.passportIssueDate);
      const expiryDate = new Date(traveler.passportExpiryDate);
      if (expiryDate <= issueDate) {
        setNameErrors((prev) => ({
          ...prev,
          [`passport_dates_${index}`]: 'Expiry date must be after issue date',
        }));
        return false;
      }
    }
    return true;
  };

  const handlePassportBlur = () => {
    validatePassportFields();
  };

  const getTitleOptions = (type: string): string[] => {
    if (type === 'ADULT') return ['Mr', 'Mrs', 'Ms'];
    if (type === 'CHILD' || type === 'INFANT') return ['Master', 'Miss'];
    return ['Mr', 'Mrs', 'Ms', 'Master', 'Miss'];
  };

  const availableTitles = getTitleOptions(traveler.type);

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="bg-[#234977] text-white px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
        {getTravelerTypeLabel(traveler.type, travelerIndex)}
      </div>

      <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <select
              value={traveler.title || availableTitles[0] || 'Mr'}
              onChange={(e) => updateTraveler(index, 'title', e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50"
            >
              {availableTitles.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={traveler.firstName || ''}
              onChange={(e) => {
                const cleaned = validateNameInput(e.target.value.toUpperCase(), 'firstName');
                updateTraveler(index, 'firstName', cleaned);
                if (cleaned.length > 0 && nameErrors[`firstName_${index}`]) {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors[`firstName_${index}`];
                    return newErrors;
                  });
                }
              }}
              onBlur={(e) => {
                if (!e.target.value.trim()) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`firstName_${index}`]: 'First name is required',
                  }));
                } else if (e.target.value.length < 2) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`firstName_${index}`]: 'Name must be at least 2 characters',
                  }));
                } else {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors[`firstName_${index}`];
                    return newErrors;
                  });
                }
              }}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`firstName_${index}`] ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Enter first name"
              maxLength={50}
            />
            {nameErrors[`firstName_${index}`] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors[`firstName_${index}`]}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={traveler.lastName || ''}
              onChange={(e) => {
                const cleaned = validateNameInput(e.target.value.toUpperCase(), 'lastName');
                updateTraveler(index, 'lastName', cleaned);
                if (cleaned.length > 0 && nameErrors[`lastName_${index}`]) {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors[`lastName_${index}`];
                    return newErrors;
                  });
                }
              }}
              onBlur={(e) => {
                if (!e.target.value.trim()) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`lastName_${index}`]: 'Last name is required',
                  }));
                } else if (e.target.value.length < 2) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`lastName_${index}`]: 'Name must be at least 2 characters',
                  }));
                } else if (/\s/.test(e.target.value)) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`lastName_${index}`]: 'Last name cannot contain spaces',
                  }));
                } else {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors[`lastName_${index}`];
                    return newErrors;
                  });
                }
              }}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`lastName_${index}`] ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Enter last name"
              maxLength={30}
            />
            {nameErrors[`lastName_${index}`] && (
              <p className="text-xs text-red-500 mt-1">{nameErrors[`lastName_${index}`]}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="date"
              value={traveler.dateOfBirth || ''}
              min={dateRange.min}
              max={dateRange.max}
              onChange={(e) => {
                updateTraveler(index, 'dateOfBirth', e.target.value);
                if (nameErrors[`dob_${index}`]) {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors[`dob_${index}`];
                    return newErrors;
                  });
                }
              }}
              onBlur={(e) => {
                if (!e.target.value) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`dob_${index}`]: 'Date of birth is required',
                  }));
                } else if (!isDateValidForType(e.target.value, traveler.type)) {
                  setNameErrors((prev) => ({
                    ...prev,
                    [`dob_${index}`]: `Invalid date of birth for ${traveler.type.toLowerCase()}`,
                  }));
                } else {
                  setNameErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors[`dob_${index}`];
                    return newErrors;
                  });
                }
              }}
              className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`dob_${index}`] ? 'border-red-500' : 'border-gray-300'
                }`}
            />
          </div>
          {nameErrors[`dob_${index}`] && (
            <p className="text-xs text-red-500 mt-1">{nameErrors[`dob_${index}`]}</p>
          )}
        </div>

        {(() => {
          const upperFare = fareType?.toUpperCase();
          const isDocIdApplicable =
            requirements?.documentId?.applicable ||
            requirements?.documentId?.mandatory ||
            upperFare === 'STUDENT' ||
            upperFare === 'SENIOR_CITIZEN';

          const isDocIdMandatory =
            requirements?.documentId?.mandatory ||
            upperFare === 'STUDENT' ||
            upperFare === 'SENIOR_CITIZEN';

          const docIdLabel =
            upperFare === 'STUDENT'
              ? 'Student ID / Document ID'
              : upperFare === 'SENIOR_CITIZEN'
              ? 'Senior Citizen ID / Document ID'
              : 'Document ID';

          if (!isDocIdApplicable) return null;

          return (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {docIdLabel} {isDocIdMandatory && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                value={traveler.documentId || ''}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  updateTraveler(index, 'documentId', val);
                  if (nameErrors[`documentId_${index}`]) {
                    setNameErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors[`documentId_${index}`];
                      return newErrors;
                    });
                  }
                }}
                onBlur={(e) => {
                  if (isDocIdMandatory && !e.target.value.trim()) {
                    setNameErrors((prev) => ({
                      ...prev,
                      [`documentId_${index}`]: `${docIdLabel} is required`,
                    }));
                  } else {
                    setNameErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors[`documentId_${index}`];
                      return newErrors;
                    });
                  }
                }}
                className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${
                  nameErrors[`documentId_${index}`] ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={`Enter ${docIdLabel.toLowerCase()}`}
                maxLength={30}
              />
              {nameErrors[`documentId_${index}`] && (
                <p className="text-xs text-red-500 mt-1">{nameErrors[`documentId_${index}`]}</p>
              )}
            </div>
          );
        })()}

        <div className="border-t border-gray-200 pt-4 mt-2">
          <h4 className="text-base font-medium text-gray-900 mb-3">
            Passport Details <span className="text-red-500 text-sm font-normal ml-1">(Required for International Trip)</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Passport Number
              </label>
              <input
                type="text"
                value={traveler.passportNumber || ''}
                onChange={(e) => {
                  const value = e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, '')
                    .slice(0, 9);
                  updateTraveler(index, 'passportNumber', value);
                  if (nameErrors[`passport_${index}`]) {
                    setNameErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors[`passport_${index}`];
                      return newErrors;
                    });
                  }
                }}
                onBlur={handlePassportBlur}
                className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`passport_${index}`] ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="Enter passport number"
                maxLength={9}
              />
              {nameErrors[`passport_${index}`] && (
                <p className="text-xs text-red-500 mt-1">{nameErrors[`passport_${index}`]}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nationality</label>
              <input
                type="text"
                value={traveler.passportNationality || ''}
                onChange={(e) =>
                  updateTraveler(index, 'passportNationality', e.target.value.toUpperCase())
                }
                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50"
                maxLength={2}
                placeholder="IN"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Issue Date</label>
              <input
                type="date"
                value={traveler.passportIssueDate || ''}
                onChange={(e) => {
                  updateTraveler(index, 'passportIssueDate', e.target.value);
                  if (
                    nameErrors[`passport_issue_${index}`] ||
                    nameErrors[`passport_dates_${index}`]
                  ) {
                    setNameErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors[`passport_issue_${index}`];
                      delete newErrors[`passport_dates_${index}`];
                      return newErrors;
                    });
                  }
                }}
                onBlur={handlePassportBlur}
                className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`passport_issue_${index}`] ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {nameErrors[`passport_issue_${index}`] && (
                <p className="text-xs text-red-500 mt-1">{nameErrors[`passport_issue_${index}`]}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Expiry Date</label>
              <input
                type="date"
                value={traveler.passportExpiryDate || ''}
                onChange={(e) => {
                  updateTraveler(index, 'passportExpiryDate', e.target.value);
                  if (
                    nameErrors[`passport_expiry_${index}`] ||
                    nameErrors[`passport_dates_${index}`]
                  ) {
                    setNameErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors[`passport_expiry_${index}`];
                      delete newErrors[`passport_dates_${index}`];
                      return newErrors;
                    });
                  }
                }}
                onBlur={handlePassportBlur}
                className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`passport_expiry_${index}`] ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {nameErrors[`passport_expiry_${index}`] && (
                <p className="text-xs text-red-500 mt-1">
                  {nameErrors[`passport_expiry_${index}`]}
                </p>
              )}
            </div>
          </div>
          {nameErrors[`passport_dates_${index}`] && (
            <p className="text-xs text-red-500 mt-2">{nameErrors[`passport_dates_${index}`]}</p>
          )}
          {hasPassportData && (
            <p className="text-xs text-blue-600 mt-2">
              ℹ️ Please fill all passport fields or clear them if not needed
            </p>
          )}
        </div>

        {/*
          Document ID and PAN are shown only when the TripJack Review marks
          them applicable (dc.ida / ipa) — H-7, H-8. Both were previously
          absent from the app entirely, so student and senior-citizen fares
          failed at booking whenever TripJack required them.
        */}
        {(requirements?.documentId.applicable || requirements?.pan.applicable) && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {requirements?.documentId.applicable && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Document ID
                    {requirements.documentId.mandatory && (
                      <span className="text-red-500"> *</span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={traveler.documentId || ''}
                    onChange={(e) => {
                      updateTraveler(index, 'documentId', e.target.value.toUpperCase());
                      if (nameErrors[`documentId_${index}`]) {
                        setNameErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors[`documentId_${index}`];
                          return newErrors;
                        });
                      }
                    }}
                    placeholder="Student / senior citizen ID"
                    className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`documentId_${index}`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {nameErrors[`documentId_${index}`] && (
                    <p className="text-xs text-red-500 mt-1">
                      {nameErrors[`documentId_${index}`]}
                    </p>
                  )}
                </div>
              )}

              {requirements?.pan.applicable && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">PAN</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={traveler.pan || ''}
                    onChange={(e) => {
                      updateTraveler(index, 'pan', e.target.value.toUpperCase());
                      if (nameErrors[`pan_${index}`]) {
                        setNameErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors[`pan_${index}`];
                          return newErrors;
                        });
                      }
                    }}
                    placeholder="ABCDE1234F"
                    className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors[`pan_${index}`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {nameErrors[`pan_${index}`] && (
                    <p className="text-xs text-red-500 mt-1">{nameErrors[`pan_${index}`]}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}