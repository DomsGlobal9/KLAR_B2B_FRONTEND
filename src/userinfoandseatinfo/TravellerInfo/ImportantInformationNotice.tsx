import React from 'react';
import { ShieldAlert, FileCheck } from 'lucide-react';

interface ImportantInformationNoticeProps {
  fareType?: string;
  isInternational?: boolean;
}

export default function ImportantInformationNotice({
  fareType = '',
  isInternational = false,
}: ImportantInformationNoticeProps) {
  const normalizedFareType = String(fareType || '').toUpperCase().trim();

  // Only display notice for SENIOR_CITIZEN and STUDENT fare types
  const isSenior = normalizedFareType === 'SENIOR_CITIZEN' || normalizedFareType === 'SENIOR';
  const isStudent = normalizedFareType === 'STUDENT';

  if (!isSenior && !isStudent) {
    return null;
  }

  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50/60 p-5 shadow-xs transition-all">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex-shrink-0 text-amber-600">
          <ShieldAlert size={22} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-amber-900">
              Important Information — {isSenior ? 'Senior Citizen Special Fare' : 'Student Special Fare'}
            </h3>
          </div>

          {/* Guidelines Section */}
          <div className="mt-2 text-sm text-amber-900/90 space-y-2">
            {isSenior && (
              <p className="leading-relaxed">
                <strong className="font-semibold text-amber-950">AGE / ID PROOF:</strong> Only senior citizens above the age of 60 years can avail this special fare. It is mandatory to produce proof of Date of Birth at the airport, without which prevailing fares will be charged.
              </p>
            )}

            {isStudent && (
              <p className="leading-relaxed">
                <strong className="font-semibold text-amber-950">AGE / ID PROOF:</strong> Only students above 12 years of age are eligible for special fares and/or additional baggage allowances.
              </p>
            )}

            {/* Mandatory Documentation Proof List */}
            <div className="mt-3 pt-3 border-t border-amber-200/60 space-y-3">
              <div className="flex items-center gap-1.5 font-semibold text-amber-950 text-xs uppercase tracking-wide">
                <FileCheck size={15} className="text-amber-700" />
                Mandatory Documents to Carry at Airport:
              </div>

              {/* Domestic Guidelines */}
              <div>
                <span className="text-xs font-semibold text-amber-950 uppercase tracking-wide block mb-1">
                  Domestic Flights:
                </span>
                {isSenior && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-amber-900 font-medium pl-1">
                    <li>Aadhaar Card (or valid Govt Photo ID with Date of Birth proof)</li>
                  </ul>
                )}
                {isStudent && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-amber-900 font-medium pl-1">
                    <li>Valid Student ID Card issued by an official educational institution</li>
                  </ul>
                )}
              </div>

              {/* International Guidelines */}
              <div>
                <span className="text-xs font-semibold text-amber-950 uppercase tracking-wide block mb-1">
                  International Flights:
                </span>
                {isSenior && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-amber-900 font-medium pl-1">
                    <li>Aadhaar Card</li>
                    <li>Original Passport (minimum 6 months validity)</li>
                    <li>Valid Destination Visa</li>
                  </ul>
                )}
                {isStudent && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-amber-900 font-medium pl-1">
                    <li>Valid Student ID Card</li>
                    <li>Student Visa</li>
                    <li>Original Passport (minimum 6 months validity)</li>
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
