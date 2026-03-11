import { Minus, Plus } from 'lucide-react';

interface TravelerDropdownProps {
    adults: number;
    children: number;
    infants: number;
    travelClass: string;
    onAddAdult: () => void;
    onRemoveAdult: () => void;
    onAddChild: () => void;
    onRemoveChild: () => void;
    onAddInfant: () => void;
    onRemoveInfant: () => void;
    onClassChange: (cls: string) => void;
    fareType: string;
    onFareTypeChange: (fare: string) => void;
    onClose: () => void;
    validateTravelerCounts: () => { isValid: boolean; error: string | null };
    maxTravelers: number;
    minAdults: number;
}

export default function TravelerDropdown({
    adults,
    children,
    infants,
    travelClass,
    onAddAdult,
    onRemoveAdult,
    onAddChild,
    onRemoveChild,
    onAddInfant,
    onRemoveInfant,
    onClassChange,
    fareType,
    onFareTypeChange,
    onClose,
    validateTravelerCounts,
    maxTravelers,
    minAdults,
}: TravelerDropdownProps) {
    return (
        <div className="absolute z-50 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-xl p-4 ">
            <div className="space-y-3">
                {/* Adults */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="font-medium text-gray-900">Adults</div>
                        <div className="text-sm text-gray-500">12+ years</div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={onRemoveAdult}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults > minAdults
                                ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                }`}
                            disabled={adults <= minAdults}
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{adults}</span>
                        <button
                            onClick={onAddAdult}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < maxTravelers
                                ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                }`}
                            disabled={adults + children + infants >= maxTravelers}
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="font-medium text-gray-900">Children</div>
                        <div className="text-sm text-gray-500">2-12 years</div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onRemoveChild}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${children > 0
                                ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                }`}
                            disabled={children <= 0}
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{children}</span>
                        <button
                            onClick={onAddChild}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < maxTravelers && children < adults
                                ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                }`}
                            disabled={adults + children + infants >= maxTravelers || children >= adults}
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Infants */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="font-medium text-gray-900">Infants</div>
                        <div className="text-sm text-gray-500">Under 2 years</div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onRemoveInfant}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${infants > 0
                                ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                }`}
                            disabled={infants <= 0}
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{infants}</span>
                        <button
                            onClick={onAddInfant}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${adults + children + infants < maxTravelers && infants < adults
                                ? 'border-gray-300 hover:bg-gray-100 text-gray-700'
                                : 'border-gray-200 text-gray-300 cursor-not-allowed'
                                }`}
                            disabled={adults + children + infants >= maxTravelers || infants >= adults}
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Error message if any */}
                {adults + children + infants >= maxTravelers && (
                    <p className="text-sm text-red-600">
                        Maximum {maxTravelers} travelers allowed
                    </p>
                )}
                {(children > adults || infants > adults) && (
                    <p className="text-sm text-red-600">
                        Children and infants cannot exceed number of adults
                    </p>
                )}

                {/* Travel Class */}
                <div className=" border-t border-gray-100 ">
                    <p className="font-medium text-gray-900 mb-2">Travel Class</p>
                    <div className="overflow-x-auto pb-1 thin-scrollbar">
                        <div className="flex gap-1 min-w-min">
                            <button
                                onClick={() => onClassChange('Economy')}
                                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${travelClass === 'Economy'
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                Economy
                            </button>
                            <button
                                onClick={() => onClassChange('Premium Economy')}
                                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${travelClass === 'Premium Economy'
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                Premium Economy
                            </button>
                            <button
                                onClick={() => onClassChange('Business')}
                                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${travelClass === 'Business'
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                Business
                            </button>
                            <button
                                onClick={() => onClassChange('First Class')}
                                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${travelClass === 'First Class'
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                                    }`}
                            >
                                First Class
                            </button>
                        </div>
                    </div>
                </div>

                {/* Special Fares */}
                {/* <div className="pt-4 border-t border-gray-100">
                    <p className="font-medium text-gray-900 mb-1">Special Fare <span className="text-gray-400 font-normal">(optional)</span></p>
                    <div className="grid grid-cols-2 gap-2">
                        {[
                            { id: 'Regular', label: 'Regular' },
                            { id: 'Student', label: 'Student', extra: 'Extra savings' },
                            { id: 'Senior Citizen', label: 'Senior Citizen', extra: 'Extra savings' },
                            { id: 'Armed Forces', label: 'Armed Forces', extra: 'Extra savings' }
                        ].map((fare) => (
                            <button
                                key={fare.id}
                                onClick={() => onFareTypeChange(fare.id)}
                                className={`flex flex-col items-start p-3 rounded-xl border transition-all text-left ${fareType === fare.id
                                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                                    : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                            >
                                <span className={`text-sm font-medium ${fareType === fare.id ? 'text-blue-700' : 'text-gray-900'}`}>
                                    {fare.label}
                                </span>
                                {fare.extra && (
                                    <span className="text-[10px] text-green-600 font-medium">
                                        {fare.extra}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div> */}

                <button
                    onClick={() => {
                        const validation = validateTravelerCounts();
                        if (validation.isValid) {
                            onClose();
                        }
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
                >
                    Done
                </button>
            </div>
        </div>
    );
}
