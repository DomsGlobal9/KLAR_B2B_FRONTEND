import React from 'react';
import { Plane } from 'lucide-react';
import { Flight } from '../../types/types.returnFlight';

interface FlightDetailsModalProps {
  modalFlight: Flight;
  activeModalTab: string;
  setActiveModalTab: (tab: string) => void;
  setShowFlightDetailsModal: (show: boolean) => void;
}

export default function FlightDetailsModal({
  modalFlight,
  activeModalTab,
  setActiveModalTab,
  setShowFlightDetailsModal,
}: FlightDetailsModalProps) {
  const tabs = [
    { id: 'flight-details', label: 'FLIGHT DETAILS' },
    { id: 'fare-summary', label: 'FARE SUMMARY' },
    { id: 'cancellation', label: 'CANCELLATION' },
    { id: 'date-change', label: 'DATE CHANGE' },
  ];

  const renderFlightDetails = () => (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {modalFlight.departure.airport} → {modalFlight.arrival.airport}
        {modalFlight.stops > 0 &&
          ` via ${modalFlight.segments?.[0]?.arrivalAirport || 'connecting city'}`}
      </h3>

      <div className="flex items-center gap-4 mb-6 pb-6 border-b">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <Plane className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <div className="font-semibold text-gray-900">{modalFlight.airline}</div>
          <div className="text-sm text-gray-600">
            {modalFlight.flightNumber} • {modalFlight.segments?.[0]?.aircraft || 'Aircraft'}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-start justify-between mb-8">
          <div className="flex-1">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {modalFlight.departure.time}
            </div>
            <div className="text-sm text-gray-600 mb-1">{modalFlight.departure.date}</div>
            <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
            <div className="text-sm text-gray-600">{modalFlight.departure.airport}, India</div>
          </div>

          <div className="flex-1 flex flex-col items-center px-8">
            <div className="text-sm text-gray-600 mb-2">{modalFlight.duration}</div>
            <div className="w-full relative">
              <div className="h-1 bg-green-500 rounded-full"></div>
              <div className="absolute top-1/2 left-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
              <div className="absolute top-1/2 right-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
            </div>
            <div className="text-xs text-gray-500 mt-2">{modalFlight.stops}</div>
          </div>

          <div className="flex-1 text-right">
            <div className="text-3xl font-bold text-gray-900 mb-1">{modalFlight.arrival.time}</div>
            <div className="text-sm text-gray-600 mb-1">{modalFlight.arrival.date}</div>
            <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
            <div className="text-sm text-gray-600">{modalFlight.arrival.airport}, India</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-6 border-t">
          <div>
            <div className="text-xs text-gray-500 mb-1">BAGGAGE :</div>
            <div className="text-sm font-medium text-gray-900">ADULT</div>
            <div className="text-sm text-gray-600">15 Kgs (1 piece only)</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">CHECK-IN</div>
            <div className="text-sm text-gray-600">7 Kgs (1 piece only)</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">CABIN</div>
            <div className="text-sm text-gray-600">{modalFlight.class}</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFareSummary = () => (
    <div>
      <h3 className="text-lg font-semibold mb-6">Fare Breakdown</h3>
      <div className="space-y-4 border rounded-lg p-6 bg-gray-50">
        <div className="flex justify-between py-3 border-b">
          <span className="text-gray-700">Base Fare (1 Adult)</span>
          <span className="font-semibold">
            ₹ {modalFlight.pricePerAdult?.toLocaleString('en-IN') || '6,709'}
          </span>
        </div>
        <div className="flex justify-between py-3 border-b">
          <span className="text-gray-700">Surcharges / Taxes</span>
          <span className="font-semibold">
            ₹ {modalFlight.pricePerChild?.toLocaleString('en-IN') || '828'}
          </span>
        </div>
        <div className="flex justify-between py-4 font-bold text-lg border-t">
          <span>Total Amount</span>
          <span className="text-blue-600">
            ₹ {modalFlight.price.toLocaleString('en-IN') || '7,537'}
          </span>
        </div>
      </div>
      <p className="text-xs text-gray-500 mt-4">
        Prices include all applicable taxes and airline fees. Convenience fees (if any) may be
        extra.
      </p>
    </div>
  );

  const renderCancellation = () => (
    <div>
      <h3 className="text-lg font-semibold mb-4">Cancellation Charges</h3>
      {modalFlight.refundable ? (
        // Flexi fare logic
        <p className="text-gray-600">Lower charges apply for refundable fares...</p>
      ) : (
        <div className="space-y-6">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Time frame (From departure)</th>
                <th className="p-3 text-left">Airline Fee + MMT Fee (Per adult)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3">0 hours to 3 hours*</td>
                <td className="p-3 font-semibold text-red-600">Non Refundable</td>
              </tr>
              <tr className="border-b">
                <td className="p-3">3 hours to 24 hours*</td>
                <td className="p-3">₹4,999 + ₹350</td>
              </tr>
              {/* Add more rows if needed */}
            </tbody>
          </table>
          <p className="text-xs text-gray-500 italic">
            *From the Time of Departure. The Airline fee is indicative. MakeMyTrip does not
            guarantee the accuracy of this information. All fees mentioned are per passenger.
          </p>
        </div>
      )}
    </div>
  );

  const renderDateChange = () => (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Date Change Policy</h3>
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-700">
            Date changes are subject to availability and fare difference. Additional charges may
            apply.
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between py-2">
            <span className="text-gray-700">0-2 hours before departure</span>
            <span className="font-semibold text-red-600">Not allowed</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-700">2-24 hours before departure</span>
            <span className="font-semibold">₹ 3,500 + fare difference</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-700">More than 24 hours before departure</span>
            <span className="font-semibold">₹ 2,500 + fare difference</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeModalTab) {
      case 'flight-details':
        return renderFlightDetails();
      case 'fare-summary':
        return renderFareSummary();
      case 'cancellation':
        return renderCancellation();
      case 'date-change':
        return renderDateChange();
      default:
        return renderFlightDetails();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveModalTab(tab.id)}
                className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${
                  activeModalTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">{renderTabContent()}</div>

        <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
          <button
            onClick={() => setShowFlightDetailsModal(false)}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
