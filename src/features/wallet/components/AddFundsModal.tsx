import React, { useState } from 'react';
import { X, Landmark } from 'lucide-react';

interface AddFundsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onProceed?: (amount: number) => void;
}

const AddFundsModal: React.FC<AddFundsModalProps> = ({ isOpen, onClose, onProceed }) => {
    const [amount, setAmount] = useState<string>('');
    const [step, setStep] = useState(1);
    const [selectedBank, setSelectedBank] = useState<string | null>(null);

    if (!isOpen) return null;

    const quickAmounts = [2000, 5000, 10000, 25000];
    const bankAccounts = [
        { id: 'hdfc', name: 'HDFC Bank', number: '**** **** **** 8821', type: 'Savings' },
        { id: 'icici', name: 'ICICI Bank', number: '**** **** **** 5643', type: 'Current' },
        { id: 'axis', name: 'Axis Bank', number: '**** **** **** 9012', type: 'Savings' }
    ];

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/[^0-9]/g, '');
        setAmount(val);
    };

    const handleQuickSelect = (val: number) => {
        setAmount(val.toString());
    };

    const handleProceed = () => {
        if (onProceed && amount) {
            onProceed(parseInt(amount));
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-300 p-4">
            <div
                className={`bg-white w-full rounded-[2.5rem] p-10 shadow-2xl relative animate-in zoom-in-95 duration-300 transition-all ${step === 1 ? 'max-w-md' : 'max-w-lg'
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-[#111827]">Add Funds</h2>
                        {step === 2 && <p className="text-gray-400 font-bold mt-1">Step 2 of 4</p>}
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-900"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Progress Bar (Visible in Step 2 for consistency) */}
                {step === 2 && (
                    <div className="flex gap-3 mb-10">
                        {[1, 2, 3, 4].map((s) => (
                            <div
                                key={s}
                                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${s === step ? 'bg-[#FF5A5F]' : 'bg-gray-100'
                                    }`}
                            />
                        ))}
                    </div>
                )}

                {step === 1 ? (
                    <>
                        {/* Amount Input Section */}
                        <div className="flex flex-col items-center mb-10">
                            <div className="flex items-center gap-4 border-b-2 border-gray-100 w-full pb-4 px-2 hover:border-red-100 transition-colors group">
                                <span className="text-4xl font-black text-gray-300 group-focus-within:text-gray-900 transition-colors">₹</span>
                                <input
                                    type="text"
                                    value={amount}
                                    onChange={handleAmountChange}
                                    placeholder="0"
                                    className="text-6xl font-black text-gray-900 bg-transparent border-none outline-none w-full placeholder:text-gray-100"
                                    autoFocus
                                />
                            </div>
                        </div>

                        {/* Quick Select Buttons */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
                            {quickAmounts.map((val) => (
                                <button
                                    key={val}
                                    onClick={() => handleQuickSelect(val)}
                                    className="flex flex-col items-center justify-center py-4 border border-gray-100 rounded-3xl hover:border-red-200 hover:bg-red-50/30 transition-all active:scale-95 group"
                                >
                                    <span className="text-xs font-black text-gray-400 group-hover:text-red-500 mb-0.5">+</span>
                                    <span className="text-sm font-black text-gray-900 group-hover:text-red-500">₹{val.toLocaleString()}</span>
                                </button>
                            ))}
                        </div>

                        {/* Proceed Button */}
                        <button
                            onClick={() => setStep(2)}
                            disabled={!amount || parseInt(amount) <= 0}
                            className="w-full h-20 bg-gradient-to-r from-red-300 to-red-400 text-white rounded-[2rem] text-xl font-black shadow-lg shadow-red-200 transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:shadow-none"
                        >
                            Proceed
                        </button>
                    </>
                ) : (
                    <div className="space-y-6">
                        <h3 className="text-lg font-black text-gray-900 mb-2">Select Payment Source</h3>

                        <div className="space-y-4">
                            {bankAccounts.map((bank) => (
                                <button
                                    key={bank.id}
                                    onClick={() => setSelectedBank(bank.id)}
                                    className={`w-full flex items-center justify-between p-6 border-2 rounded-3xl transition-all ${selectedBank === bank.id
                                        ? 'border-[#FF5A5F] bg-red-50/10 shadow-lg shadow-red-500/5'
                                        : 'border-gray-50 hover:border-gray-100 bg-white'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${selectedBank === bank.id ? 'bg-red-100/50' : 'bg-blue-50'
                                            }`}>
                                            <Landmark className={selectedBank === bank.id ? 'text-[#FF5A5F]' : 'text-[#3B82F6]'} size={24} />
                                        </div>
                                        <div className="text-left">
                                            <h4 className="text-base font-black text-gray-900">{bank.name}</h4>
                                            <p className="text-xs font-bold text-gray-400 mt-1">
                                                {bank.number} • {bank.type}
                                            </p>
                                        </div>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedBank === bank.id
                                        ? 'border-[#FF5A5F]'
                                        : 'border-gray-200'
                                        }`}>
                                        {selectedBank === bank.id && (
                                            <div className="w-3 h-3 bg-[#FF5A5F] rounded-full" />
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Buttons Footer */}
                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={() => setStep(1)}
                                className="flex-1 h-20 bg-gray-100 text-gray-900 rounded-[2rem] text-xl font-black transition-all hover:bg-gray-200 active:scale-[0.98]"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleProceed}
                                disabled={!selectedBank}
                                className="flex-1 h-20 bg-[#FF5A5F] text-white rounded-[2rem] text-xl font-black shadow-lg shadow-red-200 transition-all hover:bg-[#FF4046] hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:shadow-none"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddFundsModal;
