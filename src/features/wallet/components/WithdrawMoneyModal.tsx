import React, { useState, useEffect } from 'react';
import { X, Info, Landmark, Loader2 } from 'lucide-react';

interface WithdrawMoneyModalProps {
    isOpen: boolean;
    onClose: () => void;
    availableBalance: number;
    onContinue?: (amount: number) => void;
}

const WithdrawMoneyModal: React.FC<WithdrawMoneyModalProps> = ({
    isOpen,
    onClose,
    availableBalance,
    onContinue
}) => {
    const [amount, setAmount] = useState<string>('');
    const [selectedBank, setSelectedBank] = useState<string | null>(null);
    const [step, setStep] = useState(1);

    useEffect(() => {
        if (step === 4) {
            const timer = setTimeout(() => {
                setStep(5);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [step]);

    if (!isOpen) return null;

    const quickAmounts = [1000, 5000, 10000];
    const bankAccounts = [
        { id: 'hdfc', name: 'HDFC Bank', number: '**** **** **** 8821', type: 'Savings' },
        { id: 'icici', name: 'ICICI Bank', number: '**** **** **** 5643', type: 'Current' },
        { id: 'axis', name: 'Axis Bank', number: '**** **** **** 9012', type: 'Savings' },
        { id: 'sbi', name: 'SBI Bank', number: '**** **** **** 3456', type: 'Savings' }
    ];

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/[^0-9.]/g, '');
        // Prevent multiple decimal points
        if ((val.match(/\./g) || []).length > 1) return;
        setAmount(val);
    };

    const handleQuickSelect = (val: number) => {
        setAmount(val.toString());
    };

    const handleContinue = () => {
        if (onContinue && amount) {
            onContinue(parseFloat(amount));
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-300 p-4">
            <div
                className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-[#111827]">Withdraw Money</h2>
                        {step <= 4 && (
                            <p className="text-gray-400 font-bold mt-1">Step {step} of 4</p>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-900"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Progress Bar */}
                {step <= 4 && (
                    <div className="flex gap-3 mb-10">
                        {[1, 2, 3, 4].map((s) => (
                            <div
                                key={s}
                                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${s <= step ? 'bg-[#FF5A5F]' : 'bg-gray-100'
                                    }`}
                            />
                        ))}
                    </div>
                )}

                {/* Step Content */}
                {step === 1 ? (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-black text-gray-900 mb-3">
                                Withdrawal Amount
                            </label>
                            <div className="relative group">
                                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400 group-focus-within:text-gray-900">
                                    ₹
                                </div>
                                <input
                                    type="text"
                                    value={amount}
                                    onChange={handleAmountChange}
                                    placeholder="0.00"
                                    className="w-full h-20 pl-12 pr-6 bg-white border-2 border-gray-100 rounded-3xl outline-none text-2xl font-black text-gray-900 focus:border-red-100 focus:ring-4 focus:ring-red-50 transition-all placeholder:text-gray-200"
                                />
                            </div>
                            <p className="text-sm font-bold text-gray-400 mt-3">
                                Available balance: ₹{availableBalance.toLocaleString()}
                            </p>
                        </div>

                        {/* Quick Amounts */}
                        <div>
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Quick amounts:</p>
                            <div className="grid grid-cols-3 gap-3">
                                {quickAmounts.map((val) => (
                                    <button
                                        key={val}
                                        onClick={() => handleQuickSelect(val)}
                                        className="h-16 flex items-center justify-center border-2 border-gray-50 rounded-2xl hover:border-red-100 hover:bg-red-50/30 transition-all active:scale-95 group"
                                    >
                                        <span className="text-lg font-black text-gray-900 group-hover:text-red-500">
                                            ₹{val.toLocaleString()}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className="bg-[#EEF6FF] border border-[#D0E7FF] rounded-3xl p-6 flex gap-4">
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                                <Info className="text-[#3B82F6] w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-[#1D4ED8]">Withdrawal Information</h4>
                                <p className="text-xs font-bold text-[#3B82F6] mt-1 opacity-80">
                                    Minimum withdrawal: ₹100 • Processing fee: 1%
                                </p>
                            </div>
                        </div>

                        {/* Action Button */}
                        <button
                            onClick={() => setStep(2)}
                            disabled={!amount || parseFloat(amount) < 100 || parseFloat(amount) > availableBalance}
                            className="w-full h-20 bg-[#FF5A5F] text-white rounded-[2rem] text-xl font-black shadow-lg shadow-red-200 transition-all hover:bg-[#FF4046] hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:shadow-none mt-4"
                        >
                            Continue
                        </button>
                    </div>
                ) : step === 2 ? (
                    <div className="space-y-6">
                        <h3 className="text-lg font-black text-gray-900 mb-2">Select Bank Account</h3>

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
                                onClick={() => setStep(3)}
                                disabled={!selectedBank}
                                className="flex-1 h-20 bg-[#FF5A5F] text-white rounded-[2rem] text-xl font-black shadow-lg shadow-red-200 transition-all hover:bg-[#FF4046] hover:shadow-xl active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:shadow-none"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                ) : step === 3 ? (
                    <div className="space-y-6">
                        <h3 className="text-lg font-black text-gray-900 mb-2">Review Details</h3>

                        <div className="space-y-3">
                            {/* Bank Info Card */}
                            <div className="bg-gray-50/50 rounded-3xl p-6 flex justify-between items-center border border-gray-100">
                                <div>
                                    <p className="text-sm font-bold text-gray-400 mb-2">Bank Account</p>
                                    <p className="text-xs font-bold text-gray-400">{bankAccounts.find(b => b.id === selectedBank)?.number}</p>
                                </div>
                                <p className="text-sm font-black text-gray-900">
                                    {bankAccounts.find(b => b.id === selectedBank)?.name}
                                </p>
                            </div>

                            {/* Amount Card */}
                            <div className="bg-gray-50/50 rounded-3xl p-6 flex justify-between items-center border border-gray-100">
                                <p className="text-sm font-bold text-gray-400">Withdrawal Amount</p>
                                <p className="text-sm font-black text-gray-900">₹{parseFloat(amount).toLocaleString()}</p>
                            </div>

                            {/* Fee Card */}
                            <div className="bg-gray-50/50 rounded-3xl p-6 flex justify-between items-center border border-gray-100">
                                <p className="text-sm font-bold text-gray-400">Processing Fee (1%)</p>
                                <p className="text-sm font-black text-gray-900">₹{(parseFloat(amount) * 0.01).toFixed(2).toLocaleString()}</p>
                            </div>

                            {/* Total Deduction Card */}
                            <div className="bg-red-50/50 rounded-3xl p-6 flex justify-between items-center border border-red-100 shadow-sm">
                                <p className="text-sm font-black text-gray-900">Total Deduction</p>
                                <p className="text-lg font-black text-[#FF5A5F]">₹{(parseFloat(amount) * 1.01).toFixed(2).toLocaleString()}</p>
                            </div>
                        </div>

                        {/* Important Alert */}
                        <div className="bg-orange-50/50 border border-orange-100 rounded-3xl p-6 flex gap-4">
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                                <Info className="text-orange-500 w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-orange-700">Important</h4>
                                <p className="text-xs font-bold text-orange-600 mt-1 opacity-80">
                                    Withdrawal will be processed within 1-3 business days
                                </p>
                            </div>
                        </div>

                        {/* Buttons Footer */}
                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={() => setStep(2)}
                                className="flex-1 h-20 bg-gray-100 text-gray-900 rounded-[2rem] text-xl font-black transition-all hover:bg-gray-200 active:scale-[0.98]"
                            >
                                Back
                            </button>
                            <button
                                onClick={() => {
                                    handleContinue();
                                    setStep(4);
                                }}
                                className="flex-1 h-20 bg-[#FF5A5F] text-white rounded-[2rem] text-xl font-black shadow-lg shadow-red-200 transition-all hover:bg-[#FF4046] hover:shadow-xl active:scale-[0.98]"
                            >
                                Confirm Withdrawal
                            </button>
                        </div>
                    </div>
                ) : step === 4 ? (
                    <div className="py-12 flex flex-col items-center text-center space-y-8">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <div className="absolute inset-0 bg-red-50 rounded-full animate-pulse opacity-50" />
                            <Loader2 className="w-16 h-16 text-[#FF5A5F] animate-spin-slow stroke-[3px]" />
                        </div>
                        <div className="space-y-3">
                            <h2 className="text-3xl font-black text-[#111827]">Processing Withdrawal</h2>
                            <p className="text-gray-500 font-bold text-lg">
                                Please wait while we process your request...
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="py-12 flex flex-col items-center text-center space-y-6">
                        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-4">
                            <Landmark className="text-green-500 w-12 h-12" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-900">Request Received</h2>
                            <p className="text-gray-400 font-bold mt-2">
                                Your withdrawal request for ₹{parseFloat(amount).toLocaleString()} is being processed.
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-full h-20 bg-[#111827] text-white rounded-[2rem] text-xl font-black transition-all hover:bg-black active:scale-[0.98] mt-8"
                        >
                            Done
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WithdrawMoneyModal;
