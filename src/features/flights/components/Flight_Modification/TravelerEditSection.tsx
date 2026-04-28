// TravelerEditSection.tsx
import React, { useState } from 'react';
import TravelerFormData from '../../../../userinfoandseatinfo/TravellerInfo';

interface TravelerEditSectionProps {
    travelers: TravelerFormData[];
    onUpdateTravelers: (travelers: TravelerFormData[]) => void;
}

interface DateRange {
    min: string;
    max: string;
}

const TravelerEditSection: React.FC<TravelerEditSectionProps> = ({ travelers, onUpdateTravelers }) => {
    const [showAddTraveler, setShowAddTraveler] = useState(false);
    const [newTravelerType, setNewTravelerType] = useState<'ADULT' | 'CHILD' | 'INFANT'>('ADULT');
    const [expandedPassports, setExpandedPassports] = useState<{ [key: number]: boolean }>({});
    const [nameErrors, setNameErrors] = useState<{ [key: string]: string }>({});

    const getDateRangeForType = (type: 'ADULT' | 'CHILD' | 'INFANT'): DateRange => {
        const today = new Date();
        const formatDate = (date: Date): string => date.toISOString().split('T')[0];

        switch (type) {
            case 'ADULT':
                const maxDate = new Date(today);
                maxDate.setFullYear(today.getFullYear() - 12);
                return { max: formatDate(maxDate), min: '1900-01-01' };
            case 'CHILD':
                const childMaxDate = new Date(today);
                childMaxDate.setFullYear(today.getFullYear() - 2);
                childMaxDate.setDate(childMaxDate.getDate() + 1);
                const childMinDate = new Date(today);
                childMinDate.setFullYear(today.getFullYear() - 12);
                return { max: formatDate(childMaxDate), min: formatDate(childMinDate) };
            case 'INFANT':
                const infantMinDate = new Date(today);
                infantMinDate.setFullYear(today.getFullYear() - 2);
                return { max: formatDate(today), min: formatDate(infantMinDate) };
            default:
                return { max: formatDate(today), min: '1900-01-01' };
        }
    };

    const isDateValidForType = (dateStr: string, type: 'ADULT' | 'CHILD' | 'INFANT'): boolean => {
        if (!dateStr) return false;
        const date = new Date(dateStr);
        const today = new Date();
        date.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        let age = today.getFullYear() - date.getFullYear();
        const monthDiff = today.getMonth() - date.getMonth();
        const dayDiff = today.getDate() - date.getDate();
        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) age--;

        switch (type) {
            case 'ADULT': return age >= 12;
            case 'CHILD': return age >= 2 && age < 12;
            case 'INFANT': return age >= 0 && age < 2;
            default: return false;
        }
    };

    const validateNameInput = (value: string, field: string): string => {
        let cleaned = value.replace(/[^a-zA-Z.\s]/g, '');
        cleaned = cleaned.replace(/\s+/g, ' ');
        cleaned = cleaned.trim();
        if (field === 'lastName') cleaned = cleaned.replace(/\s/g, '');
        return cleaned;
    };

    const validatePassportDates = (issueDate: string, expiryDate: string): boolean => {
        if (!issueDate || !expiryDate) return true;
        const issue = new Date(issueDate);
        const expiry = new Date(expiryDate);
        return expiry > issue;
    };

    const updateTraveler = (index: number, field: keyof TravelerFormData, value: string) => {
        const updatedTravelers = [...travelers];
        updatedTravelers[index] = { ...updatedTravelers[index], [field]: value };
        onUpdateTravelers(updatedTravelers);
        
        // Clear error for this field if it exists
        if (nameErrors[`${field}_${index}`]) {
            const newErrors = { ...nameErrors };
            delete newErrors[`${field}_${index}`];
            setNameErrors(newErrors);
        }
    };

    const addTraveler = () => {
        const newTraveler: TravelerFormData = {
            type: newTravelerType,
            title: newTravelerType === 'CHILD' || newTravelerType === 'INFANT' ? 'Master' : 'Mr',
            firstName: '',
            lastName: '',
            dateOfBirth: '',
            passportNumber: '',
            passportNationality: 'IN',
            passportIssueDate: '',
            passportExpiryDate: ''
        };
        onUpdateTravelers([...travelers, newTraveler]);
        setShowAddTraveler(false);
        setNewTravelerType('ADULT');
    };

    const removeTraveler = (index: number) => {
        if (travelers.length > 1) {
            const updatedTravelers = travelers.filter((_, i) => i !== index);
            onUpdateTravelers(updatedTravelers);
        }
    };

    const togglePassportExpand = (index: number) => {
        setExpandedPassports({
            ...expandedPassports,
            [index]: !expandedPassports[index]
        });
    };

    const TravelerFormCard = ({ traveler, index }: { traveler: TravelerFormData; index: number }) => {
        const dateRange = getDateRangeForType(traveler.type);
        const isPassportExpanded = expandedPassports[index] || false;
        
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-gray-900">
                        {traveler.type} {index + 1}
                    </h4>
                    {travelers.length > 1 && (
                        <button
                            onClick={() => removeTraveler(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                        >
                            Remove
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <select
                            value={traveler.title}
                            onChange={(e) => updateTraveler(index, 'title', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="Mr">Mr</option>
                            <option value="Ms">Ms</option>
                            <option value="Mrs">Mrs</option>
                            <option value="Master">Master</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                        <input
                            type="text"
                            value={traveler.firstName}
                            onChange={(e) => updateTraveler(index, 'firstName', validateNameInput(e.target.value, 'firstName'))}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                nameErrors[`firstName_${index}`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="Enter first name"
                        />
                        {nameErrors[`firstName_${index}`] && (
                            <p className="text-red-500 text-xs mt-1">{nameErrors[`firstName_${index}`]}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                        <input
                            type="text"
                            value={traveler.lastName}
                            onChange={(e) => updateTraveler(index, 'lastName', validateNameInput(e.target.value, 'lastName'))}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                nameErrors[`lastName_${index}`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="Enter last name"
                        />
                        {nameErrors[`lastName_${index}`] && (
                            <p className="text-red-500 text-xs mt-1">{nameErrors[`lastName_${index}`]}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                        <input
                            type="date"
                            value={traveler.dateOfBirth}
                            min={dateRange.min}
                            max={dateRange.max}
                            onChange={(e) => updateTraveler(index, 'dateOfBirth', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                nameErrors[`dob_${index}`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {nameErrors[`dob_${index}`] && (
                            <p className="text-red-500 text-xs mt-1">{nameErrors[`dob_${index}`]}</p>
                        )}
                    </div>

                    {/* Passport Details Section */}
                    <div className="md:col-span-2">
                        <button
                            onClick={() => togglePassportExpand(index)}
                            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        >
                            {isPassportExpanded ? '▼' : '▶'} Passport Details (Optional)
                        </button>
                        
                        {isPassportExpanded && (
                            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Passport Number</label>
                                    <input
                                        type="text"
                                        value={traveler.passportNumber}
                                        onChange={(e) => updateTraveler(index, 'passportNumber', e.target.value.toUpperCase())}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter passport number"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nationality</label>
                                    <input
                                        type="text"
                                        value={traveler.passportNationality}
                                        onChange={(e) => updateTraveler(index, 'passportNationality', e.target.value.toUpperCase())}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        placeholder="IN"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Passport Issue Date</label>
                                    <input
                                        type="date"
                                        value={traveler.passportIssueDate}
                                        onChange={(e) => updateTraveler(index, 'passportIssueDate', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Passport Expiry Date</label>
                                    <input
                                        type="date"
                                        value={traveler.passportExpiryDate}
                                        onChange={(e) => updateTraveler(index, 'passportExpiryDate', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Traveler Information</h3>
                <button
                    onClick={() => setShowAddTraveler(!showAddTraveler)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                >
                    + Add Traveler
                </button>
            </div>

            {/* Add Traveler Form */}
            {showAddTraveler && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-4">
                        <select
                            value={newTravelerType}
                            onChange={(e) => setNewTravelerType(e.target.value as any)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                        >
                            <option value="ADULT">Adult</option>
                            <option value="CHILD">Child (2-11 years)</option>
                            <option value="INFANT">Infant (0-2 years)</option>
                        </select>
                        <button
                            onClick={addTraveler}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            Add
                        </button>
                        <button
                            onClick={() => setShowAddTraveler(false)}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Traveler Forms */}
            {travelers.map((traveler, index) => (
                <TravelerFormCard key={index} traveler={traveler} index={index} />
            ))}

            {/* Summary */}
            <div className="bg-blue-50 rounded-lg p-4 mt-4">
                <h4 className="font-semibold text-gray-900 mb-2">Passenger Summary</h4>
                <div className="flex gap-4 text-sm">
                    <span>Adults: {travelers.filter(t => t.type === 'ADULT').length}</span>
                    <span>Children: {travelers.filter(t => t.type === 'CHILD').length}</span>
                    <span>Infants: {travelers.filter(t => t.type === 'INFANT').length}</span>
                    <span>Total: {travelers.length}</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    Note: At least one adult traveler is required
                </p>
            </div>
        </div>
    );
};

export default TravelerEditSection;