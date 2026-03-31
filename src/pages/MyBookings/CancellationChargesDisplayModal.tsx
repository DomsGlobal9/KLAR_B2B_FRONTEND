import React from 'react';

interface CancellationCharge {
  type?: string;
  amount?: number;
  description?: string;
  passengerName?: string;
  passengerType?: string;
  segmentInfo?: string;
}

interface CancellationBreakdown {
  totalAmount: number;
  cancellationFee: number;
  refundAmount: number;
  charges?: CancellationCharge[];
  breakdown?: {
    perPassenger?: CancellationCharge[];
    perSegment?: CancellationCharge[];
    taxes?: CancellationCharge[];
    penalties?: CancellationCharge[];
  };
}

interface CancellationChargesDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  cancellationData: any; // The response from the API
  bookingDetails?: any; // Optional booking details for context
  onConfirmCancel?: () => void; // Optional confirm cancel handler
  isLoading?: boolean;
  error?: string | null;
}

const CancellationChargesDisplayModal: React.FC<CancellationChargesDisplayModalProps> = ({
  isOpen,
  onClose,
  cancellationData,
  bookingDetails,
  onConfirmCancel,
  isLoading = false,
  error = null,
}) => {
  if (!isOpen) return null;

  const formatCurrency = (amount: number) => {
    if (!amount && amount !== 0) return '₹ 0.00';
    return `₹ ${amount?.toLocaleString('en-IN', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  // Extract data from API response
  const totalAmount = cancellationData?.totalAmount || cancellationData?.data?.totalAmount || 0;
  const cancellationFee = cancellationData?.cancellationFee || cancellationData?.data?.cancellationFee || 0;
  const refundAmount = cancellationData?.refundAmount || cancellationData?.data?.refundAmount || 0;
  const currency = cancellationData?.currency || cancellationData?.data?.currency || 'INR';
  const bookingId = cancellationData?.bookingId || cancellationData?.data?.bookingId || bookingDetails?.order?.bookingId || bookingDetails?.bookingId;
  const remarks = cancellationData?.remarks || cancellationData?.data?.remarks || '';
  
  // Extract detailed breakdown if available
  const chargesBreakdown = cancellationData?.charges || cancellationData?.data?.charges || [];
  const breakdown = cancellationData?.breakdown || cancellationData?.data?.breakdown || null;
  const perPassengerCharges = breakdown?.perPassenger || chargesBreakdown?.filter((c: any) => c.type === 'passenger') || [];
  const perSegmentCharges = breakdown?.perSegment || chargesBreakdown?.filter((c: any) => c.type === 'segment') || [];
  const taxesCharges = breakdown?.taxes || chargesBreakdown?.filter((c: any) => c.type === 'tax') || [];
  const penaltiesCharges = breakdown?.penalties || chargesBreakdown?.filter((c: any) => c.type === 'penalty') || [];

  // Get passenger names for context
  const getPassengerNames = () => {
    if (!bookingDetails) return [];
    const itemInfos = bookingDetails?.itemInfos?.AIR || bookingDetails?.itemInfos;
    const travellerInfos = itemInfos?.travellerInfos || bookingDetails?.travellerInfo || [];
    return travellerInfos.map((t: any) => `${t.ti || ''} ${t.fN || ''} ${t.lN || ''}`.trim());
  };

  const passengerNames = getPassengerNames();

  // Check if booking is eligible for cancellation
  const isEligibleForCancellation = cancellationFee !== undefined && cancellationData !== null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Cancellation Charges Preview</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mb-4"></div>
            <p className="text-gray-600">Fetching cancellation charges...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Fetch Charges</h4>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              Close
            </button>
          </div>
        ) : !isEligibleForCancellation ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Cancellation Not Available</h4>
            <p className="text-gray-600 mb-4">
              This booking may not be eligible for cancellation or the cancellation period has passed.
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="p-6 space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                  <p className="text-sm text-blue-700 font-medium mb-1">Total Booking Amount</p>
                  <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalAmount)}</p>
                  {currency !== 'INR' && <p className="text-xs text-blue-600 mt-1">in {currency}</p>}
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                  <p className="text-sm text-red-700 font-medium mb-1">Cancellation Fee</p>
                  <p className="text-2xl font-bold text-red-900">- {formatCurrency(cancellationFee)}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                  <p className="text-sm text-green-700 font-medium mb-1">Refund Amount</p>
                  <p className="text-2xl font-bold text-green-900">{formatCurrency(refundAmount)}</p>
                </div>
              </div>

              {/* Booking Reference */}
              {bookingId && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Booking ID</p>
                  <p className="text-sm font-mono font-semibold text-gray-800">{bookingId}</p>
                </div>
              )}

              {/* Passenger Names */}
              {passengerNames.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Passengers
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {passengerNames.map((name: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined, idx: React.Key | null | undefined) => (
                      <span key={idx} className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Detailed Breakdown */}
              {(chargesBreakdown.length > 0 || perPassengerCharges.length > 0 || perSegmentCharges.length > 0) && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Fee Breakdown
                  </h4>
                  <div className="space-y-3">
                    {/* Per Passenger Charges */}
                    {perPassengerCharges.length > 0 && (
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-700">Per Passenger Charges</p>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {perPassengerCharges.map((charge: any, idx: number) => (
                            <div key={idx} className="px-4 py-3 flex justify-between items-start">
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {charge.passengerName || charge.description || `Passenger ${idx + 1}`}
                                </p>
                                {charge.passengerType && (
                                  <p className="text-xs text-gray-500">{charge.passengerType}</p>
                                )}
                                {charge.segmentInfo && (
                                  <p className="text-xs text-gray-400 mt-1">{charge.segmentInfo}</p>
                                )}
                              </div>
                              <p className="text-sm font-semibold text-red-600">
                                {formatCurrency(charge.amount || 0)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Per Segment Charges */}
                    {perSegmentCharges.length > 0 && (
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-700">Per Segment Charges</p>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {perSegmentCharges.map((charge: any, idx: number) => (
                            <div key={idx} className="px-4 py-3 flex justify-between items-start">
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {charge.segmentInfo || charge.description || `Segment ${idx + 1}`}
                                </p>
                                {charge.passengerName && (
                                  <p className="text-xs text-gray-500">Passenger: {charge.passengerName}</p>
                                )}
                              </div>
                              <p className="text-sm font-semibold text-red-600">
                                {formatCurrency(charge.amount || 0)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Taxes */}
                    {taxesCharges.length > 0 && (
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-700">Taxes & Surcharges</p>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {taxesCharges.map((charge: any, idx: number) => (
                            <div key={idx} className="px-4 py-3 flex justify-between">
                              <p className="text-sm text-gray-600">{charge.description || `Tax ${idx + 1}`}</p>
                              <p className="text-sm font-semibold text-red-600">
                                {formatCurrency(charge.amount || 0)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Penalties */}
                    {penaltiesCharges.length > 0 && (
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-700">Penalties</p>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {penaltiesCharges.map((charge: any, idx: number) => (
                            <div key={idx} className="px-4 py-3 flex justify-between">
                              <p className="text-sm text-gray-600">{charge.description || `Penalty ${idx + 1}`}</p>
                              <p className="text-sm font-semibold text-red-600">
                                {formatCurrency(charge.amount || 0)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Remarks */}
              {remarks && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Remarks</p>
                  <p className="text-sm text-gray-700">{remarks}</p>
                </div>
              )}

              {/* Warning Message */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-amber-800 mb-1">Important Notes:</p>
                    <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                      <li>This cancellation is subject to airline/partner policies</li>
                      <li>Refund may take 7-10 business days to reflect in your account</li>
                      <li>Cancellation charges are non-refundable</li>
                      <li>Once confirmed, this action cannot be undone</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
              >
                Back to Booking
              </button>
              {onConfirmCancel && (
                <button
                  onClick={onConfirmCancel}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-semibold text-sm"
                >
                  Confirm Cancellation
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CancellationChargesDisplayModal;