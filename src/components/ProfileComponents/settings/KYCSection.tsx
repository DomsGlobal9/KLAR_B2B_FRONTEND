import React, { useState } from 'react';
import { useKYCStatus } from '../ProfileSections/useKYCStatus';
import KYCDocumentsForm from './KYCDocumentsForm';
import KYCSummarySubmit from './kyc/KYCSummarySubmit';
import KYCSubmissionSuccess from './kyc/KYCSubmissionSuccess';
import KYCProcessing from './kyc/KYCProcessing';

const KYCSection: React.FC = () => {
  const {
    status,
    isLoading,
    documents,
    referenceId,
    uploadDocument,
    submitKYC,
  } = useKYCStatus();

  const [showSummary, setShowSummary] = useState(false);

  const handleOpenSummary = () => setShowSummary(true);
  const handleCloseSummary = () => setShowSummary(false);

  const handleConfirmSubmit = () => {
    setShowSummary(false);
    submitKYC();
  };

  const renderContent = () => {
    // If we are explicitly in the submitting state or pending_review + loading
    if (status === 'submitting' || (status === 'pending_review' && isLoading)) {
      return <KYCProcessing />;
    }

    // If submission is successful and we have a reference ID
    if (status === 'pending_review') {
      return (
        <KYCSubmissionSuccess
          referenceId={referenceId || '#KYC-2026-23T308'}
          onDone={() => window.location.reload()}
          onTrackStatus={() => console.log('Track Status')}
        />
      );
    }

    // If KYC is already approved
    if (status === 'approved') {
      return (
        <div className="p-8 text-center bg-green-50 text-green-700 rounded-3xl border border-green-200 font-bold animate-in fade-in duration-500">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-black mb-1">KYC Approved!</h3>
          <p className="text-sm font-medium opacity-80">Your identity has been successfully verified.</p>
        </div>
      );
    }

    // Default: Show the document upload form
    return (
      <KYCDocumentsForm
        uploadDocument={uploadDocument}
        onOpenSummary={handleOpenSummary}
      />
    );
  };

  return (
    <div className="relative min-h-[400px]">
      {renderContent()}

      {showSummary && (
        <KYCSummarySubmit
          documents={documents}
          onConfirm={handleConfirmSubmit}
          onClose={handleCloseSummary}
        />
      )}
    </div>
  );
};

export default KYCSection;
