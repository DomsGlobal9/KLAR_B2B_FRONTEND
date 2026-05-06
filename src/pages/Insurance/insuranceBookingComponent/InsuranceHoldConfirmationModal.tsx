// InsuranceHoldConfirmationModal.jsx
import React, { useState } from 'react';
import { confirmInsuranceBooking } from '../../api/insuranceService.api';

const InsuranceHoldConfirmationModal = ({ data, onClose, onConfirm }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirmAndPay = async () => {
    setIsProcessing(true);

    try {
      const premiumAmount = data.booking?.amount || data.price || 0;

      if (!premiumAmount || premiumAmount === 0) {
        alert("Unable to find policy amount. Please contact support.");
        setIsProcessing(false);
        return;
      }

      const confirmPayload = {
        bookingId: data.bookingId,
        amount: premiumAmount
      };

      console.log("Confirm Insurance Booking Payload:", confirmPayload);
      const confirmResponse = await confirmInsuranceBooking(confirmPayload);
      console.log("Confirm Insurance Booking Response:", confirmResponse);

      const isConfirmSuccess = confirmResponse?.status?.success === true ||
        confirmResponse?.success === true ||
        confirmResponse?.data?.status?.success === true;

      if (isConfirmSuccess) {
        const updatedBookingData = {
          ...data,
          booking: {
            ...data.booking,
            status: "CONFIRMED",
            isHold: false
          },
          status: "CONFIRMED"
        };

        await onConfirm(updatedBookingData);
        alert("Insurance policy confirmed successfully!");
        onClose();
      } else {
        const errorMsg = confirmResponse?.message || confirmResponse?.errors?.[0]?.message || "Failed to confirm policy";
        alert(errorMsg);
      }
    } catch (error) {
      console.error("Error confirming insurance policy:", error);

      if (error?.response?.data?.status?.success === true) {
        console.log("API call succeeded despite error object");
        const updatedBookingData = {
          ...data,
          booking: {
            ...data.booking,
            status: "CONFIRMED",
            isHold: false
          },
          status: "CONFIRMED"
        };
        await onConfirm(updatedBookingData);
        alert("Insurance policy confirmed successfully!");
        onClose();
      } else {
        const errorMessage = error?.response?.data?.message ||
          error?.response?.data?.errors?.[0]?.message ||
          error?.message ||
          "Failed to confirm policy. Please try again.";
        alert(errorMessage);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Extract policy benefits for display
  const policyBenefits = data?.booking?.tjBookingDetailsResponse?.itemInfos?.INSURANCE?.iinfo?.pli?.[0]?.pi?.[0]?.pbft || [];
  const keyBenefits = policyBenefits.filter(b => b.type === 'INSURANCE_BENEFIT').slice(0, 5);
  const travellers = data?.passengers || data?.booking?.travellers || [];
  const premiumAmount = data.price || data.booking?.amount || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Confirm Insurance Policy</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
              disabled={isProcessing}
            >
              ✕
            </button>
          </div>

          {/* Policy Overview */}
          <div className="mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">🛡️</span>
                <h3 className="text-lg font-semibold text-blue-900">Travel Insurance Policy</h3>
              </div>
              <p className="text-sm text-blue-700">
                Policy ID: {data.bookingId}
              </p>
            </div>
          </div>

          {/* Key Benefits */}
          {keyBenefits.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Key Coverage Benefits</h3>
              <div className="grid grid-cols-2 gap-2">
                {keyBenefits.map((benefit, idx) => (
                  <div key={idx} className="bg-green-50 p-2 rounded-lg">
                    <p className="text-xs font-medium text-green-800">{benefit.name}</p>
                    {benefit.sumins && (
                      <p className="text-xs text-green-600 mt-1">{benefit.sumins}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Insured Details */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Insured Person(s)</h3>
            <div className="space-y-2">
              {travellers.length > 0 ? (
                travellers.map((passenger, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                    <p className="font-medium">
                      {passenger.title || passenger.ti} {passenger.firstName || passenger.fn} {passenger.lastName || passenger.ln}
                    </p>
                    {passenger.age && <p className="text-sm text-gray-600">Age: {passenger.age}</p>}
                  </div>
                ))
              ) : (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p>No passenger details available</p>
                </div>
              )}
            </div>
          </div>

          {/* Premium Details */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Premium Details</h3>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span>Base Premium</span>
                <span>₹ {premiumAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>₹ {(premiumAmount * 0.18).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-bold border-t pt-2 mt-2">
                <span>Total Payable</span>
                <span className="text-green-600 text-xl">
                  ₹ {premiumAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Booking ID */}
          <div className="mb-6 bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Booking ID</p>
            <p className="font-mono font-semibold">{data.bookingId}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmAndPay}
              disabled={isProcessing}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                'Confirm & Pay'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceHoldConfirmationModal;