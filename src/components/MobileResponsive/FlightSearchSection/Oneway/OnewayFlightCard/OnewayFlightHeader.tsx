import React from 'react';
import { useNavigate } from 'react-router-dom';

interface OnewayFlightHeaderProps {
    from?: string;
    to?: string;
    isEditing: boolean;
    onEditToggle: () => void;
    onCancel: () => void;
    onSave: () => void;
    tripDetails: {
        date: string;
        travellers: Array<{ type: 'adult' | 'child' | 'infant'; count: number }>;
        class: string;
    };
    onDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onTravellerChange: (type: 'adult' | 'child' | 'infant', value: number) => void;
    onClassChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    formatDate: (dateStr: string) => string;
    getTravellerDisplay: () => string;
}

const OnewayFlightHeader: React.FC<OnewayFlightHeaderProps> = ({
    from = 'DEL',
    to = 'DXB',
    isEditing,
    onEditToggle,
    onCancel,
    onSave,
    tripDetails,
    onDateChange,
    onTravellerChange,
    onClassChange,
    formatDate,
    getTravellerDisplay,
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="sticky top-0 z-50 bg-gray-100 px-4 sm:px-6 pt-4 sm:pt-6 pb-4 sm:pb-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 sm:space-x-3">
                    {/* Back Button */}
                    <button
                        className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors shadow-md"
                        onClick={handleBack}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.5}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            />
                        </svg>
                    </button>

                    {/* Route Display */}
                    <span
                        className="font-bold tracking-normal text-xl sm:text-3xl"
                        style={{
                            fontFamily: 'Playfair Display, serif',
                            fontWeight: 700,
                            color: '#060E49',
                            verticalAlign: 'middle',
                        }}
                    >
                        {from}
                    </span>
                    <span
                        className="font-bold text-xl sm:text-3xl"
                        style={{
                            fontFamily: 'Playfair Display, serif',
                            fontWeight: 700,
                            color: '#060E49',
                            verticalAlign: 'middle',
                        }}
                    >
                        →
                    </span>
                    <span
                        className="font-bold tracking-normal text-xl sm:text-3xl"
                        style={{
                            fontFamily: 'Playfair Display, serif',
                            fontWeight: 700,
                            color: '#060E49',
                            verticalAlign: 'middle',
                        }}
                    >
                        {to}
                    </span>
                </div>

                {/* Edit/Save/Cancel Buttons */}
                {isEditing ? (
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <button
                            onClick={onCancel}
                            className="text-gray-500 hover:text-gray-700 font-medium text-xs sm:text-sm transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onSave}
                            className="text-blue-600 hover:text-blue-800 font-medium text-xs sm:text-sm transition-colors"
                        >
                            Save
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={onEditToggle}
                        className="text-gray-700 hover:text-gray-900 transition-colors"
                        title="Edit trip details"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 sm:h-6 sm:w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                            />
                        </svg>
                    </button>
                )}
            </div>

            {/* Trip Details Display */}
            <div className="text-xs sm:text-sm text-gray-500 mt-3">
                {isEditing ? (
                    <div className="flex flex-col space-y-2">
                        <div className="flex items-center space-x-2 flex-wrap">
                            <input
                                type="date"
                                value={tripDetails.date}
                                onChange={onDateChange}
                                className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 w-32 sm:w-40 focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="flex items-center space-x-2 sm:space-x-3 flex-wrap">
                            {tripDetails.travellers.map((traveller) => (
                                <div key={traveller.type} className="flex items-center space-x-1">
                                    <label className="text-[10px] sm:text-xs text-gray-600 capitalize">
                                        {traveller.type}s:
                                    </label>
                                    <select
                                        value={traveller.count}
                                        onChange={(e) =>
                                            onTravellerChange(traveller.type, Number(e.target.value))
                                        }
                                        className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1 sm:px-2 py-0.5 sm:py-1 w-12 sm:w-16 focus:outline-none focus:border-blue-500"
                                    >
                                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                            <option key={num} value={num}>
                                                {num}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                            <span className="text-gray-400">•</span>
                            <select
                                value={tripDetails.class}
                                onChange={onClassChange}
                                className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1 sm:px-2 py-0.5 sm:py-1 w-24 sm:w-32 focus:outline-none focus:border-blue-500"
                            >
                                <option value="Economy">Economy</option>
                                <option value="Premium Economy">Premium Economy</option>
                                <option value="Business">Business</option>
                                <option value="First Class">First Class</option>
                            </select>
                        </div>
                    </div>
                ) : (
                    <span className="text-xs sm:text-sm">
                        {formatDate(tripDetails.date)} • {getTravellerDisplay()} • {tripDetails.class}
                    </span>
                )}
            </div>
        </div>
    );
};

export default OnewayFlightHeader;