import React from 'react';

interface HoldConfirmationDetailsModalProps {
    data: {
        booking: any;
        validationResponse: any;
        price: any;
        bookingId: string;
        flightDetails: any;
        passengers: any[];
    };
    onClose: () => void;
    onConfirm: (data: any) => void;
}

const HoldConfirmationDetailsModal: React.FC<HoldConfirmationDetailsModalProps> = ({ 
    data, 
    onClose, 
    onConfirm 
}) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">Booking Confirmation</h2>
                        <button 
                            onClick={onClose} 
                            className="text-gray-500 hover:text-gray-700 text-2xl"
                        >
                            ✕
                        </button>
                    </div>
                    
                    {/* Flight Details */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-3">Flight Details</h3>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm text-gray-600">From</p>
                                    <p className="text-xl font-bold">
                                        {data.booking?.departureAirport || data.booking?.origin || data.booking?.from}
                                    </p>
                                </div>
                                <div className="text-2xl">→</div>
                                <div>
                                    <p className="text-sm text-gray-600">To</p>
                                    <p className="text-xl font-bold">
                                        {data.booking?.arrivalAirport || data.booking?.destination || data.booking?.to}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-600">Date</p>
                                    <p className="font-semibold">
                                        {data.booking?.departureDate 
                                            ? new Date(data.booking.departureDate).toLocaleDateString() 
                                            : 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Time</p>
                                    <p className="font-semibold">
                                        {data.booking?.departureTime || 'N/A'}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2">
                                <p className="text-sm text-gray-600">Flight Number</p>
                                <p className="font-semibold">
                                    {data.booking?.flightNumber || data.booking?.flightNo || 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Passenger Details */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-3">Passenger Details</h3>
                        <div className="space-y-2">
                            {data.passengers && data.passengers.length > 0 ? (
                                data.passengers.map((passenger: any, idx: number) => (
                                    <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                                        <p className="font-medium">
                                            {passenger.title || passenger.ti} {passenger.firstName || passenger.fN} {passenger.lastName || passenger.lN}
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
                    
                    {/* Price Breakdown */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-3">Price Details</h3>
                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                            <div className="flex justify-between">
                                <span>Base Fare</span>
                                <span>₹ {typeof data.price === 'object' ? (data.price?.baseFare || data.price?.amount || 0) : data.price}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Taxes & Surcharges</span>
                                <span>₹ {typeof data.price === 'object' ? (data.price?.taxes || data.price?.tax || 0) : 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Convenience Fee</span>
                                <span>₹ {typeof data.price === 'object' ? (data.price?.convenienceFee || 0) : 0}</span>
                            </div>
                            <div className="flex justify-between font-bold border-t pt-2 mt-2">
                                <span>Total Amount</span>
                                <span className="text-green-600 text-xl">
                                    ₹ {typeof data.price === 'object' ? (data.price?.totalAmount || data.price?.total || data.price?.baseFare) : data.price}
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
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => onConfirm(data)}
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                        >
                            Confirm & Pay
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HoldConfirmationDetailsModal;