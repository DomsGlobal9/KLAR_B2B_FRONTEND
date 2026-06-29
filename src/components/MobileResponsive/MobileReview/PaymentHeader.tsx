import React, { useEffect } from 'react';

interface PaymentHeaderProps {
  fromCity?: string;
  toCity?: string;
  date?: string;
  departureTime?: string;
  departureDate?: string;
  arrivalTime?: string;
  arrivalDate?: string;
  baggage?: string;
  checkIn?: string;
  airline?: string;
  flightNumber?: string;
  cabin?: string;
  isRefundable?: boolean;
}

const PaymentHeader: React.FC<PaymentHeaderProps> = ({
  fromCity = 'Bengaluru',
  toCity = 'Goa',
  date = '8th May 2026',
  departureTime = '02:45 PM',
  departureDate = 'Fri, 05-12-2025',
  arrivalTime = '04:45 PM',
  arrivalDate = 'Fri, 05-12-2025',
  baggage = 'Adult 20 Kg',
  checkIn = '20 Kg',
  airline = 'Indigo',
  flightNumber = '6E-6045',
  cabin = 'Economy',
  isRefundable = true,
}) => {
  useEffect(() => {
    console.log('✈️ PaymentHeader component mounted with props:', {
      fromCity,
      toCity,
      date,
      departureTime,
      departureDate,
      arrivalTime,
      arrivalDate,
      baggage,
      checkIn,
      airline,
      flightNumber,
      cabin,
      isRefundable,
    });
  }, []);

  return (
    <div className="block md:hidden lg:hidden bg-white rounded-xl border border-[#E7E2D9] p-4 sm:p-5 mb-4">
      {/* Flight departs from... with Gradient Background */}
      <div
        className="flex justify-between items-center -mx-4 sm:-mx-5 -mt-4 sm:-mt-5 p-3 sm:p-4 rounded-t-xl mb-4"
        style={{
          background:
            'linear-gradient(90deg, rgba(219, 122, 123, 0.5) 0%, rgba(213, 127, 129, 0.5) 100%)',
          borderBottom: '1px solid #E7E2D9',
        }}
      >
        <div className="text-xs sm:text-sm text-gray-700 font-medium">
          Flight departs from {fromCity || 'N/A'}
        </div>
        {isRefundable ? (
          <span className="text-[10px] sm:text-xs bg-green-100 text-green-700 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
            REFUNDABLE
          </span>
        ) : (
          <span className="text-[10px] sm:text-xs bg-red-100 text-red-700 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
            NON-REFUNDABLE
          </span>
        )}
      </div>

      {/* Route */}
      <div className="flex justify-between items-start mb-1">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800">
          {fromCity} To {toCity}
        </h2>
        <div className="text-right">
          <div className="text-xs sm:text-sm font-semibold text-gray-800">{airline}</div>
          <div className="flex items-center justify-end space-x-1 sm:space-x-2 text-[10px] sm:text-xs text-gray-500">
            <span>{flightNumber}</span>
            <span className="text-gray-400">•</span>
            <span>{cabin}</span>
          </div>
        </div>
      </div>

      {/* Date */}
      <p className="text-xs sm:text-sm text-gray-500 mb-4">{date}</p>

      {/* Flight Times */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-lg sm:text-xl font-bold text-gray-800">{departureTime}</div>
          <div className="text-[10px] sm:text-xs text-gray-400">{departureDate}</div>
        </div>
        <div className="text-gray-400 text-sm sm:text-base">→</div>
        <div className="text-right">
          <div className="text-lg sm:text-xl font-bold text-gray-800">{arrivalTime}</div>
          <div className="text-[10px] sm:text-xs text-gray-400">{arrivalDate}</div>
        </div>
      </div>

      {/* Baggage & Check-in */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div>
          <div className="text-[10px] sm:text-xs text-gray-400 font-medium">BAGGAGE</div>
          <div className="text-xs sm:text-sm font-semibold text-gray-700">{baggage}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] sm:text-xs text-gray-400 font-medium">CHECK-IN</div>
          <div className="text-xs sm:text-sm font-semibold text-gray-700">{checkIn}</div>
        </div>
      </div>
    </div>
  );
};

export default PaymentHeader;
