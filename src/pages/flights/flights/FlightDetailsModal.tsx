import React, { useState } from 'react';
import { X, Plane, Coffee, Armchair } from 'lucide-react';
import { type Flight } from '../../data/mockFlights';

interface FlightDetailsModalProps {
    flight: Flight;
    onClose: () => void;
}

const FlightDetailsModal: React.FC<FlightDetailsModalProps> = ({ flight, onClose }) => {
    const [activeTab, setActiveTab] = useState('FLIGHT DETAILS');
    const tabs = ['FLIGHT DETAILS', 'FARE SUMMARY', 'CANCELLATION', 'DATE CHANGE'];

    if (!flight) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden relative animate-in fade-in zoom-in duration-200">
                {/* Close */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors z-10 p-1 hover:bg-gray-100 rounded-full"
                >
                    <X size={24} />
                </button>

                {/* Header Tabs */}
                <div className="flex border-b border-gray-200 bg-gray-50 flex-wrap">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            className={`px-6 py-4 text-xs md:text-sm font-bold tracking-wide transition-colors ${activeTab === tab
                                ? 'bg-blue-600 text-white shadow-inner'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                                }`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 bg-white max-h-[70vh] overflow-y-auto">
                    {activeTab === 'FLIGHT DETAILS' && (
                        <div>
                            <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-6">
                                {flight.origin.split('(')[0]} to {flight.destination.split('(')[0]}
                            </h2>

                            {/* Flight Segment Card */}
                            <div className="border border-gray-200 rounded-lg p-6 shadow-sm mb-6 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

                                    {/* Airline */}
                                    <div className="flex items-center gap-4 min-w-[180px]">
                                        <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-700">
                                            <Plane size={28} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-800 text-lg">{flight.airline}</div>
                                            <div className="text-xs text-gray-500">{flight.flightNumber} • {flight.classType}</div>
                                            <div className="text-[10px] px-2 py-0.5 bg-gray-100 rounded text-gray-600 inline-block mt-1">{flight.aircraft}</div>
                                        </div>
                                    </div>

                                    {/* Timeline */}
                                    <div className="flex-1 flex items-center justify-between w-full md:w-auto text-center gap-4 px-4 border-l border-r border-gray-100">
                                        <div className="text-left">
                                            <div className="text-2xl font-bold text-gray-900">{flight.departureTime}</div>
                                            <div className="text-sm font-medium text-gray-600">{flight.origin.split(' ')[0]}</div>
                                            <div className="text-xs text-gray-400">{flight.departureDate}</div>
                                        </div>

                                        <div className="flex flex-col items-center w-24">
                                            <div className="text-xs text-gray-400 mb-1">{flight.duration}</div>
                                            <div className="w-full h-1 bg-green-500 rounded-full relative opacity-50"></div>
                                        </div>

                                        <div className="text-left">
                                            <div className="text-2xl font-bold text-gray-900">{flight.arrivalTime}</div>
                                            <div className="text-sm font-medium text-gray-600">{flight.destination.split(' ')[0]}</div>
                                            <div className="text-xs text-gray-400">{flight.arrivalDate}</div>
                                        </div>
                                    </div>

                                    {/* Amenities */}
                                    <div className="flex flex-col gap-3 text-sm min-w-[150px]">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Armchair size={16} />
                                            <span>{flight.amenities.layout}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Coffee size={16} />
                                            <span>{flight.amenities.beverage ? 'Meal Included' : 'Buy on board'}</span>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'FARE SUMMARY' && (
                        <div>
                            <div className="border border-gray-200 rounded-lg p-6 shadow-sm">
                                <h3 className="text-base font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Fare breakup</h3>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-lg">
                                        <span className="font-bold text-gray-900">TOTAL</span>
                                        <span className="font-bold text-gray-900">₹ {flight.price.toLocaleString()}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-sm text-gray-500">
                                        <span>Base Fare</span>
                                        <span>₹ {(flight.price - 828).toLocaleString()}</span>
                                    </div>

                                    <div className="flex justify-between items-center text-sm text-gray-500">
                                        <span>Surcharges</span>
                                        <span>₹ 828</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'CANCELLATION' && (
                        <div>
                            <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase">
                                {flight.origin.split('(')[0]} - {flight.destination.split('(')[0]}
                            </h3>

                            <div className="border border-gray-200 rounded-lg overflow-hidden mb-4">
                                <div className="grid grid-cols-2 bg-gray-50 border-b border-gray-200">
                                    <div className="p-4 border-r border-gray-200 text-sm font-bold text-gray-900">
                                        Time frame <span className="block text-xs font-normal text-gray-500">(From Scheduled Flight departure)</span>
                                    </div>
                                    <div className="p-4 text-sm font-bold text-gray-900">
                                        Airline Fee + MMT Fee <span className="block text-xs font-normal text-gray-500">(Per passenger)</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 border-b border-gray-200 last:border-0">
                                    <div className="p-4 border-r border-gray-200 text-sm text-gray-600">
                                        0 hours to 3 hours*
                                    </div>
                                    <div className="p-4 text-sm text-gray-600">
                                        ADULT : Non Refundable
                                    </div>
                                </div>

                                <div className="grid grid-cols-2">
                                    <div className="p-4 border-r border-gray-200 text-sm text-gray-600">
                                        3 hours to 24 hours*
                                    </div>
                                    <div className="p-4 text-sm text-gray-600">
                                        ADULT : ₹ 4,999 + ₹ 350
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 mb-6">*From the Time of Departure</p>

                            <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
                                <h4 className="text-xs font-bold text-gray-900 mb-1">*Important:</h4>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                    The Airline fee is indicative. MakeMyTrip does not guarantee the accuracy of this information. All fees mentioned are per passenger. All refunds are subject to Airline approval.
                                </p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'DATE CHANGE' && (
                        <div>
                            <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase">
                                {flight.origin.split('(')[0]} - {flight.destination.split('(')[0]}
                            </h3>

                            <div className="border border-gray-200 rounded-lg overflow-hidden mb-4">
                                <div className="grid grid-cols-2 bg-gray-50 border-b border-gray-200">
                                    <div className="p-4 border-r border-gray-200 text-sm font-bold text-gray-900">
                                        Time frame <span className="block text-xs font-normal text-gray-500">(From Scheduled Flight departure)</span>
                                    </div>
                                    <div className="p-4 text-sm font-bold text-gray-900">
                                        Airline Fee + MMT Fee + Fare difference <span className="block text-xs font-normal text-gray-500">(Per passenger)</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2">
                                    <div className="p-4 border-r border-gray-200 text-sm text-gray-600">
                                        0 hours to 3 hours*
                                    </div>
                                    <div className="p-4 text-sm text-gray-600">
                                        ADULT : Non Changeable
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 mb-6">*From the Time of Departure</p>

                            <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
                                <h4 className="text-xs font-bold text-gray-900 mb-1">*Important:</h4>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                    The Airline fee is indicative. MakeMyTrip does not guarantee the accuracy of this information. All fees mentioned are per passenger. Date change charges are applicable only on selecting the same Airline on a new date. The difference in fares between the old and the new booking will also be payable by the user.
                                </p>
                                <p className="text-xs text-gray-600 leading-relaxed mt-2">
                                    Please refer to the Date Change Charges section above for details on the number of allowed free date changes, if applicable
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FlightDetailsModal;
