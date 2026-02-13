import React, { useState } from 'react';
import { Shield, AlertCircle, Send, CheckCircle2 } from 'lucide-react';
import type { KYCDocument } from '../../../hooks/useKYCStatus';

interface KYCSummarySubmitProps {
  submitKYC: () => Promise<void>;
  goBack: () => void;
  documents: KYCDocument[];
}

export default function KYCSummarySubmit({ submitKYC, goBack, documents }: KYCSummarySubmitProps) {
  const [confirmed, setConfirmed] = useState(false);

  const handleSubmit = async () => {
    if (confirmed) {
      await submitKYC();
    }
  };

  const getDocTitle = (type: string) => {
    switch (type) {
      case 'pan': return 'PAN Card';
      case 'aadhaar': return 'Aadhaar Card (Front & Back)';
      case 'gst': return 'GST Certificate';
      default: return 'Document';
    }
  };

  // Use props documents if available, otherwise fallback (for design review)
  const displayDocs = documents.length > 0 ? documents : [
    { type: "pan", fileName: "sangeeth.jpg", fileSize: "1.54 MB" },
    { type: "aadhaar", fileName: "sangeeth.jpg", fileSize: "1.54 MB" },
    { type: "gst", fileName: "sangeeth.jpg", fileSize: "1.54 MB" },
  ] as KYCDocument[];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">

        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Shield className="text-amber-500" size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Submit for Verification?</h2>
            <p className="text-sm text-gray-500 mt-1">Please review your documents before submitting</p>
          </div>
        </div>

        <div className="p-6">
          {/* Documents List */}
          <h3 className="text-sm font-bold text-gray-900 mb-4">Documents to be submitted:</h3>

          <div className="space-y-3 mb-6">
            {displayDocs.map((doc, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="text-green-600" size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{getDocTitle(doc.type)}</p>
                    <p className="text-xs text-gray-500 truncate">{doc.fileName}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-400 whitespace-nowrap pl-2">
                  {doc.fileSize}
                </span>
              </div>
            ))}
          </div>

          {/* Important Alert */}
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-amber-600 mt-0.5 flex-shrink-0" size={20} />
              <div>
                <h4 className="font-bold text-amber-800 text-sm">Important</h4>
                <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                  Once submitted, documents cannot be modified until the review is complete. Verification typically takes 24-48 hours.
                </p>
              </div>
            </div>
          </div>

          {/* User Confirmation */}
          <label className="flex items-start gap-3 mb-8 cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-gray-300 transition-all checked:border-[#FF5A5F] checked:bg-[#FF5A5F]"
              />
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <span className="text-sm text-gray-600 leading-snug">
              I confirm that all documents are valid and accurate. I accept the{' '}
              <a href="#" className="font-medium text-gray-900 underline decoration-gray-400 underline-offset-2 hover:text-[#FF5A5F]">
                terms and conditions
              </a>{' '}
              for KYC verification.
            </span>
          </label>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={goBack}
              className="flex-1 py-3 px-4 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              Go Back
            </button>
            <button
              disabled={!confirmed}
              onClick={handleSubmit}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 shadow-sm
                ${confirmed
                  ? 'bg-[#FF5A5F] hover:bg-[#ff4046] shadow-md shadow-red-200'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
            >
              <Send size={18} className={confirmed ? 'animate-pulse' : ''} />
              Confirm & Submit
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}