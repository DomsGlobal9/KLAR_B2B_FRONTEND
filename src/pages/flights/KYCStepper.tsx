// src/components/kyc/KYCStepper.tsx
import React, { useState } from 'react';
import KYCStep1SummarySubmit from './KycVerificiton/KYCSummarySubmit';
import KYCStep2Processing from './KycVerificiton/KYCProcessing';
import KYCStep3Success from './KycVerificiton/KYCSubmissionSuccess';
import KYCStep4Approved from './KycVerificiton/KYCApproved';
import KYCStep5VerifiedSettings from './KycVerificiton/';

// You can also store this in localStorage / zustand / context / redux later
type KYCStatus = 'idle' | 'submitting' | 'submitted' | 'approved' | 'rejected';

const KYC_FLOW_STEPS = [
  'review-and-submit',
  'processing',
  'submission-success',
  'approved',
  'verified-settings',
] as const;

type Step = typeof KYC_FLOW_STEPS[number];

export default function KYCStepper() {
  // In real app → load from API / localStorage / context
  const [currentStep, setCurrentStep] = useState<Step>('review-and-submit');
  const [status, setStatus] = useState<KYCStatus>('idle');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  // Simulate API delay & random approval (in real app → real backend calls)
  const handleSubmit = () => {
    setCurrentStep('processing');
    setStatus('submitting');

    setTimeout(() => {
      const isApproved = Math.random() > 0.3; // ~70% chance approved (demo)
      const fakeRef = `#KYC-2026-${Math.random().toString(36).slice(2, 9).toUpperCase()}`;

      setReferenceId(fakeRef);

      if (isApproved) {
        setStatus('approved');
        setCurrentStep('approved');
      } else {
        setStatus('submitted');
        setCurrentStep('submission-success');
      }
    }, 2200); // fake network delay
  };

  const goToNext = () => {
    const currentIdx = KYC_FLOW_STEPS.indexOf(currentStep);
    if (currentIdx < KYC_FLOW_STEPS.length - 1) {
      setCurrentStep(KYC_FLOW_STEPS[currentIdx + 1]);
    }
  };

  const resetFlow = () => {
    setCurrentStep('review-and-submit');
    setStatus('idle');
    setReferenceId(null);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'review-and-submit':
        return <KYCStep1SummarySubmit onConfirm={handleSubmit} />;

      case 'processing':
        return <KYCStep2Processing />;

      case 'submission-success':
        return (
          <KYCStep3Success
            referenceId={referenceId!}
            onContinue={() => goToNext()} // or go to dashboard
          />
        );

      case 'approved':
        return (
          <KYCStep4Approved
            referenceId={referenceId!}
            onContinue={() => setCurrentStep('verified-settings')}
          />
        );

      case 'verified-settings':
        return <KYCStep5VerifiedSettings onReset={resetFlow} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Optional: nice progress bar */}
        <div className="mb-10">
          <div className="flex justify-between text-sm font-medium text-gray-500 mb-2">
            {KYC_FLOW_STEPS.map((step, i) => (
              <div
                key={step}
                className={`flex-1 text-center ${
                  KYC_FLOW_STEPS.indexOf(currentStep) >= i ? 'text-green-600' : ''
                }`}
              >
                Step {i + 1}
              </div>
            ))}
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all duration-500"
              style={{
                width: `${
                  ((KYC_FLOW_STEPS.indexOf(currentStep) + 1) /
                    KYC_FLOW_STEPS.length) *
                  100
                }%`,
              }}
            />
          </div>
        </div>

        {renderStep()}
      </div>
    </div>
  );
}