import React, { useState, ChangeEvent } from 'react';
import { FaCreditCard, FaLock } from 'react-icons/fa';
import { CreditCardInfo } from '../types/booking.types';

interface CreditCardFormProps {
    onCardDetailsChange: (cardDetails: CreditCardInfo) => void;
    isValid: (valid: boolean) => void;
}

const CreditCardForm: React.FC<CreditCardFormProps> = ({ onCardDetailsChange, isValid }) => {
    const [cardNumber, setCardNumber] = useState('');
    const [cardName, setCardName] = useState('');
    const [expiryMonth, setExpiryMonth] = useState('');
    const [expiryYear, setExpiryYear] = useState('');
    const [cvv, setCvv] = useState('');
    const [cardType, setCardType] = useState<'VISA' | 'MASTERCARD' | 'AMEX' | 'DISCOVER'>('VISA');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const detectCardType = (number: string): 'VISA' | 'MASTERCARD' | 'AMEX' | 'DISCOVER' => {
        const cleaned = number.replace(/\s/g, '');
        if (cleaned.startsWith('4')) return 'VISA';
        if (cleaned.startsWith('5')) return 'MASTERCARD';
        if (cleaned.startsWith('3')) return 'AMEX';
        return 'VISA';
    };

    const formatCardNumber = (value: string): string => {
        const cleaned = value.replace(/\D/g, '');
        const match = cleaned.match(/.{1,4}/g);
        return match ? match.join(' ') : '';
    };

    const handleCardNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 16) {
            setCardNumber(formatCardNumber(value));
            const type = detectCardType(value);
            setCardType(type);
            validateAndUpdate(value, cardName, expiryMonth, expiryYear, cvv, type);
        }
    };

    const handleExpiryMonthChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 2) {
            const month = parseInt(value, 10);
            if (value === '' || (month >= 1 && month <= 12)) {
                setExpiryMonth(value);
                validateAndUpdate(cardNumber.replace(/\s/g, ''), cardName, value, expiryYear, cvv, cardType);
            }
        }
    };

    const handleExpiryYearChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 2) {
            setExpiryYear(value);
            validateAndUpdate(cardNumber.replace(/\s/g, ''), cardName, expiryMonth, value, cvv, cardType);
        }
    };

    const handleCvvChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        const maxLength = cardType === 'AMEX' ? 4 : 3;
        if (value.length <= maxLength) {
            setCvv(value);
            validateAndUpdate(cardNumber.replace(/\s/g, ''), cardName, expiryMonth, expiryYear, value, cardType);
        }
    };

    const handleCardNameChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setCardName(value);
        validateAndUpdate(cardNumber.replace(/\s/g, ''), value, expiryMonth, expiryYear, cvv, cardType);
    };

    const validateAndUpdate = (
        number: string,
        name: string,
        month: string,
        year: string,
        cvvValue: string,
        type: 'VISA' | 'MASTERCARD' | 'AMEX' | 'DISCOVER'
    ) => {
        const newErrors: Record<string, string> = {};

        // Validate card number
        if (number && number.length !== 16) {
            newErrors.cardNumber = 'Card number must be 16 digits';
        }

        // Validate expiry
        if (month && year) {
            const currentYear = new Date().getFullYear() % 100;
            const currentMonth = new Date().getMonth() + 1;
            const expYear = parseInt(year, 10);
            const expMonth = parseInt(month, 10);

            if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
                newErrors.expiry = 'Card has expired';
            }
        }

        // Validate CVV
        const expectedCvvLength = type === 'AMEX' ? 4 : 3;
        if (cvvValue && cvvValue.length !== expectedCvvLength) {
            newErrors.cvv = `CVV must be ${expectedCvvLength} digits`;
        }

        // Validate cardholder name
        if (name && name.trim().length < 3) {
            newErrors.cardName = 'Please enter full name';
        }

        setErrors(newErrors);

        // Check if form is complete and valid
        const isComplete = number.length === 16 && name.trim().length >= 3 && month.length === 2 && year.length === 2 && cvvValue.length >= 3;
        const isFormValid = isComplete && Object.keys(newErrors).length === 0;

        isValid(isFormValid);

        // Update parent component with card details if valid
        if (isFormValid) {
            const expirationDate = `20${year}-${month.padStart(2, '0')}`;
            onCardDetailsChange({
                Number: number,
                IssuedName: name,
                ExpirationDate: expirationDate,
                TypeIdentifier: type,
            });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                <FaLock className="text-green-600" />
                <span>Secure Payment</span>
            </div>

            {/* Card Number */}
            <div>
                <label className="text-xs uppercase font-bold text-gray-600 block mb-1">
                    Card Number
                </label>
                <div className="relative">
                    <input
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="1234 5678 9012 3456"
                        className={`w-full px-3 py-2 pr-10 text-sm border rounded focus:ring-2 focus:ring-blue-400 outline-none ${errors.cardNumber ? 'border-red-300' : 'border-gray-300'
                            }`}
                    />
                    <FaCreditCard className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                {errors.cardNumber && <p className="text-xs text-red-600 mt-1">{errors.cardNumber}</p>}
            </div>

            {/* Cardholder Name */}
            <div>
                <label className="text-xs uppercase font-bold text-gray-600 block mb-1">
                    Cardholder Name
                </label>
                <input
                    type="text"
                    value={cardName}
                    onChange={handleCardNameChange}
                    placeholder="As shown on card"
                    className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-blue-400 outline-none ${errors.cardName ? 'border-red-300' : 'border-gray-300'
                        }`}
                />
                {errors.cardName && <p className="text-xs text-red-600 mt-1">{errors.cardName}</p>}
            </div>

            {/* Expiry and CVV */}
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-xs uppercase font-bold text-gray-600 block mb-1">
                        Expiry Date
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={expiryMonth}
                            onChange={handleExpiryMonthChange}
                            placeholder="MM"
                            maxLength={2}
                            className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-blue-400 outline-none ${errors.expiry ? 'border-red-300' : 'border-gray-300'
                                }`}
                        />
                        <span className="text-gray-400 self-center">/</span>
                        <input
                            type="text"
                            value={expiryYear}
                            onChange={handleExpiryYearChange}
                            placeholder="YY"
                            maxLength={2}
                            className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-blue-400 outline-none ${errors.expiry ? 'border-red-300' : 'border-gray-300'
                                }`}
                        />
                    </div>
                    {errors.expiry && <p className="text-xs text-red-600 mt-1">{errors.expiry}</p>}
                </div>
                <div>
                    <label className="text-xs uppercase font-bold text-gray-600 block mb-1">
                        CVV
                    </label>
                    <input
                        type="password"
                        value={cvv}
                        onChange={handleCvvChange}
                        placeholder="123"
                        maxLength={cardType === 'AMEX' ? 4 : 3}
                        className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-blue-400 outline-none ${errors.cvv ? 'border-red-300' : 'border-gray-300'
                            }`}
                    />
                    {errors.cvv && <p className="text-xs text-red-600 mt-1">{errors.cvv}</p>}
                </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 bg-green-50 p-2 rounded border border-green-200">
                <FaLock className="text-green-600" />
                <span>Your payment information is encrypted and secure</span>
            </div>
        </div>
    );
};

export default CreditCardForm;
