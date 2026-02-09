import { useState, useEffect } from 'react';
import { CreditCardInfo } from '../types/booking.types';

interface CreditCardFormProps {
    onCardDetailsChange: (details: CreditCardInfo | null) => void;
    isValid: (valid: boolean) => void;
}

const CreditCardForm = ({ onCardDetailsChange, isValid }: CreditCardFormProps) => {
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvc, setCvc] = useState('');

    useEffect(() => {
        const valid = validateCard();
        isValid(valid);
        if (valid) {
            onCardDetailsChange({
                Number: cardNumber.replace(/\s/g, ''),
                Holder: cardHolder,
                CVC: cvc,
                ExpiryDate: formatExpiryForAPI(expiry)
            });
        } else {
            onCardDetailsChange(null);
        }
    }, [cardNumber, cardHolder, expiry, cvc]);

    const formatExpiryDisplay = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 2) {
            return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
        }
        return v;
    };

    const formatExpiryForAPI = (value: string) => {
        const [month, year] = value.split('/');
        if (!month || !year) return '';
        return `20${year}-${month}`; // API likely expects YYYY-MM
    };

    const validateCard = () => {
        const numberClean = cardNumber.replace(/\s/g, '');
        if (numberClean.length < 13 || numberClean.length > 19) return false;
        if (!cardHolder.trim()) return false;
        if (expiry.length !== 5) return false;
        if (cvc.length < 3 || cvc.length > 4) return false;
        return true;
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, '').substring(0, 19);
        const parts = [];
        for (let i = 0; i < val.length; i += 4) {
            parts.push(val.substring(i, i + 4));
        }
        setCardNumber(parts.join(' '));
    };

    const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, '').substring(0, 4);
        setExpiry(formatExpiryDisplay(val));
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Card Number</label>
                <input
                    type="text"
                    value={cardNumber}
                    onChange={handleNumberChange}
                    placeholder="0000 0000 0000 0000"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Card Holder Name</label>
                <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="NAME ON CARD"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Expiry Date</label>
                    <input
                        type="text"
                        value={expiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">CVC / CVV</label>
                    <input
                        type="text"
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').substring(0, 4))}
                        placeholder="123"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
            </div>
        </div>
    );
};

export default CreditCardForm;
