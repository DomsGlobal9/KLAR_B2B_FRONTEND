
import { useKYCStatus } from '../../hooks/useKYCStatus';
import KYCDocumentsForm from './KYCDocumentsForm';
import KYCSummarySubmit from '../flights/KycVerificiton/KYCSummarySubmit';
import KYCSubmissionSuccess from '../flights/KycVerificiton/KYCSubmissionSuccess';
import KYCApproved from '../flights/KycVerificiton/KYCApproved';
import KYCProcessing from '../flights/KycVerificiton/KYCProcessing';

export default function KYCSection() {
  const {
    status,
    isLoading,
    uploadDocument,
    setStatusToReadyToSubmit,
    submitKYC,
    goBack,
    documents
  } = useKYCStatus();

  if (isLoading) {
    return <KYCProcessing />;
  }

  // ──────────────────────────────────────────────
  //  Main decision tree
  // ──────────────────────────────────────────────

  // If KYC is approved, show the approved congratulations screen
  if (status === 'approved') {
    return <KYCApproved />;
  }

  // If documents are submitted and pending review
  if (status === 'pending_review') {
    return <KYCSubmissionSuccess />;
  }

  // Default: show upload form (not_started or uploading)
  // If ready_to_submit, we still show the form but with the modal on top
  return (
    <div className="relative">
      <KYCDocumentsForm
        uploadDocument={uploadDocument}
        setStatusToReadyToSubmit={setStatusToReadyToSubmit}
      />
      {status === 'ready_to_submit' && (
        <KYCSummarySubmit
          submitKYC={submitKYC}
          goBack={goBack}
          documents={documents}
        />
      )}
    </div>
  );
}
