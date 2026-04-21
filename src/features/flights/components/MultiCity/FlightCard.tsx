import { Plane, ChevronDown, Loader2 } from 'lucide-react';
import { FlightOption } from '../../types/types.multiCityFlight';
import { getFlightDetailsBySegmentId } from '@/api/flights.api';
import { useState } from 'react';
import MultiFlightDetailsModal from './MultiFlightDetailsModalProps';
import MultiFareDetailsCard from './MultiFareDetailsCard';


interface FlightCardProps {
  flight: FlightOption;
  isSelected: boolean;
  onSelect: () => void;
  onViewDetails: (fareRuleData?: any) => void;
  getFlightPrice: (flight: FlightOption) => number;
}

export default function FlightCard({
  flight,
  isSelected,
  onSelect,
  onViewDetails,
  getFlightPrice,
}: FlightCardProps) {

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [selectedFlightDetails, setSelectedFlightDetails] = useState<any>(null);
  const [showFareDetailsModal, setShowFareDetailsModal] = useState(false);
  const [selectedFareDetails, setSelectedFareDetails] = useState<any>(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('');
  const [isSelecting, setIsSelecting] = useState(false);
  const [isViewingDetails, setIsViewingDetails] = useState(false);

  const handleViewDetails = (fareRuleData: any) => {
    console.log('Flight details data:', fareRuleData);
    setSelectedFlightDetails(fareRuleData);
    setShowFlightDetailsModal(true);
  };

  return (
    <div
      className={`bg-white rounded-xl p-5 transition-all ${isSelected
        ? 'border-2 border-red-500 shadow-md'
        : 'border border-gray-200 hover:border-gray-300 hover:shadow-sm'
        }`}
    >
      <div className="flex items-center justify-between gap-6">
        {/* Airline Info */}
        <div className="flex items-center gap-3 min-w-[140px]">
          <div className="w-10 h-10 bg-white rounded flex items-center justify-center border border-gray-200">
            <Plane className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="font-bold text-gray-900 text-sm">
              {flight.airline?.name || 'Unknown'}
            </div>
            <div className="text-xs text-gray-500">{flight.flightNumber}</div>
            <div className="text-xs text-gray-600 mt-0.5">Economy</div>
          </div>
        </div>

        {/* Departure Info */}
        <div className="flex flex-col items-start min-w-[100px]">
          <div className="text-xs font-semibold text-gray-500 uppercase mb-1">
            {flight.departure?.airportCode}
          </div>
          <div className="text-lg font-bold text-gray-900">{flight.departure?.time}</div>
          <div className="text-xs text-gray-500">
            {flight.departure?.date &&
              (() => {
                const dateParts = flight.departure.date.split('-');
                if (dateParts.length === 3) {
                  // If date is in DD-MMM-YY format (e.g., "21-Apr-26")
                  return `${dateParts[0]}-${dateParts[1]}-${dateParts[2]}`;
                }
                // For other date formats
                const date = new Date(flight.departure.date);
                if (!isNaN(date.getTime())) {
                  return date.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  });
                }
                return flight.departure.date;
              })()}
          </div>
        </div>

        {/* Duration & Stops */}
        <div className="flex flex-col items-center min-w-[120px]">
          <div className="text-xs font-medium text-gray-500 mb-2">
            {Math.floor(flight.duration / 60)}h {flight.duration % 60}m
          </div>
          <div className="w-full relative flex items-center justify-center mb-2">
            <div className="w-full h-[1px] bg-gray-300"></div>
            {flight.stops > 0 && (
              <div className="absolute w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
            )}
          </div>
          <div
            className={`text-xs font-semibold ${flight.stops === 0 ? 'text-green-600' : 'text-orange-600'
              }`}
          >
            {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
          </div>
        </div>

        {/* Arrival Info */}
        <div className="flex flex-col items-start min-w-[100px]">
          <div className="text-xs font-semibold text-gray-500 uppercase mb-1">
            {flight.arrival?.airportCode}
          </div>
          <div className="text-lg font-bold text-gray-900">{flight.arrival?.time}</div>
          <div className="text-xs text-gray-500">
            {flight.arrival?.date &&
              (() => {
                const dateParts = flight.arrival.date.split('-');
                if (dateParts.length === 3) {
                  // If date is in DD-MMM-YY format (e.g., "21-Apr-26")
                  return `${dateParts[0]}-${dateParts[1]}-${dateParts[2]}`;
                }
                // For other date formats
                const date = new Date(flight.arrival.date);
                if (!isNaN(date.getTime())) {
                  return date.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  });
                }
                return flight.arrival.date;
              })()}
          </div>
        </div>

        {/* Price & Select Button */}
        <div className="flex flex-col items-end gap-3 min-w-[140px]">
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              ₹ {getFlightPrice(flight).toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-gray-500">per adult</div>
          </div>
          <button
            disabled={isSelecting}
            onClick={async () => {
              const segmentId = flight.segmentId;
              if (!segmentId) {
                console.error("No segment ID available for this flight");
                return;
              }

              try {
                setIsSelecting(true);
                setSelectedSegmentId(segmentId);
                const filterSegmentId = flight.segmentId?.split(',')[0] ?? '';

                if (!filterSegmentId) {
                  console.error("Segment ID not found");
                  return;
                }
                const specificFlightData = await getFlightDetailsBySegmentId(filterSegmentId);
                console.log("Flight details for fare selection:", specificFlightData);
                setSelectedFareDetails(specificFlightData);
                setShowFareDetailsModal(true);
              } catch (error) {
                console.error('Failed to fetch flight details:', error);
              } finally {
                setIsSelecting(false);
              }
            }}
            className={`px-8 py-2.5 rounded-md font-semibold text-sm transition-all flex items-center justify-center gap-2 ${isSelected ? 'bg-gray-800 text-white' : 'bg-red-500 hover:bg-red-600 text-white'
              } disabled:opacity-75 disabled:cursor-not-allowed`}
          >
            {isSelecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isSelected ? 'Selecting...' : 'Loading...'}
              </>
            ) : isSelected ? 'Selected' : 'Select'}
          </button>
        </div>
      </div>

      {/* Bottom Row - Baggage & Flight Details */}
      {/* <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-6 text-xs">
          <div className="flex items-center gap-1.5">
            <svg
              className="w-4 h-4 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-green-600 font-medium">REFUNDABLE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <svg
              className="w-4 h-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <span className="text-gray-600 font-medium">15 KG / 7 KG</span>
          </div>
        </div>
        <button
          disabled={isViewingDetails}
          onClick={async (e) => {
            e.stopPropagation();

            const segmentId = flight.segmentId;

            if (!segmentId) {
              console.error("No segment ID available for this flight");
              return;
            }

            try {
              setIsViewingDetails(true);
              const filteredSegmentId = flight.segmentId?.split(',')[0] ?? '';


              if (!filteredSegmentId) {
                console.error("Segment ID not found");
                return;
              }

              const specificFlightData = await getFlightDetailsBySegmentId(filteredSegmentId);
              console.log("The specific flight details we get", specificFlightData);
              handleViewDetails(specificFlightData);
            } catch (error) {
              console.error('Failed to fetch fare rules:', error);
            } finally {
              setIsViewingDetails(false);
            }
          }}
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
        >
          {isViewingDetails ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              Flight Details
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div> */}
      {showFlightDetailsModal && selectedFlightDetails && (
        <MultiFlightDetailsModal
          isOpen={showFlightDetailsModal}
          onClose={() => setShowFlightDetailsModal(false)}
          flightDetails={selectedFlightDetails}
        />
      )}

      {showFareDetailsModal && selectedFareDetails && (
        <MultiFareDetailsCard
          isOpen={showFareDetailsModal}
          onClose={() => {
            setShowFareDetailsModal(false);
            setSelectedFareDetails(null);
          }}
          flightDetails={selectedFareDetails}
          segmentId={selectedSegmentId}
          // onConfirm={(selectedFareId, fareDetails) => {
          //   console.log('Selected fare:', selectedFareId, fareDetails);

          //   onSelect();
          //   setShowFareDetailsModal(false);
          // }}
          fromLocation={{
            code: flight.departure?.airportCode,
            city: flight.departure?.city || flight.departure?.airportCode
          }}
          toLocation={{
            code: flight.arrival?.airportCode,
            city: flight.arrival?.city || flight.arrival?.airportCode
          }}
          travelDate={flight.departure?.date}
        />
      )}
    </div>
  );
}
